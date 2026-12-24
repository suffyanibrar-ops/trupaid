import assert from "node:assert/strict";
import { createClient } from "@libsql/client";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

async function main() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-migration-preserve-"));
  const client = createClient({ url: `file:${path.join(dir, "migration.sqlite")}` });

  try {
    await client.execute("PRAGMA foreign_keys=ON");
    await client.execute(`CREATE TABLE appointment_types (
      id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      name text NOT NULL,
      duration_minutes integer DEFAULT 30 NOT NULL,
      active integer DEFAULT true NOT NULL,
      created_at integer DEFAULT (unixepoch() * 1000) NOT NULL
    )`);
    await client.execute("CREATE UNIQUE INDEX appointment_types_name_unique ON appointment_types(name)");
    await client.execute(`CREATE TABLE appointments (
      id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      appointment_type_id integer NOT NULL REFERENCES appointment_types(id)
    )`);
    await client.execute(`INSERT INTO appointment_types(id,name,duration_minutes,active,created_at)
      VALUES (17,'Preserve this type',45,1,1700000000000), (18,'Keep inactive type',60,0,1700000001000)`);
    await client.execute("INSERT INTO appointments(id,appointment_type_id) VALUES (23,17)");

    const migration = await fs.readFile(
      path.join(process.cwd(), "drizzle-sqlite/0004_appointment_duration_required.sql"),
      "utf8",
    );
    const statements = migration
      .split("--> statement-breakpoint")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((sql) => ({ sql }));

    // Match the libsql transaction semantics used by Drizzle's SQLite migrator:
    // foreign keys are disabled before the migration transaction and restored afterward.
    await client.migrate(statements);

    const typeRows = await client.execute(
      "SELECT id,name,duration_minutes,active,created_at FROM appointment_types ORDER BY id",
    );
    assert.deepEqual(
      typeRows.rows.map((row) => ({
        id: Number(row.id),
        name: row.name,
        duration: Number(row.duration_minutes),
        active: Number(row.active),
        createdAt: Number(row.created_at),
      })),
      [
        { id: 17, name: "Preserve this type", duration: 45, active: 1, createdAt: 1700000000000 },
        { id: 18, name: "Keep inactive type", duration: 60, active: 0, createdAt: 1700000001000 },
      ],
      "all appointment type columns and identifiers must survive the table rebuild",
    );

    const appointmentRows = await client.execute("SELECT id,appointment_type_id FROM appointments WHERE id=23");
    assert.equal(Number(appointmentRows.rows[0]?.id), 23);
    assert.equal(Number(appointmentRows.rows[0]?.appointment_type_id), 17);

    const foreignKeys = await client.execute("PRAGMA foreign_key_check");
    assert.equal(foreignKeys.rows.length, 0, "rebuild must preserve appointment foreign-key references");
    const fkSetting = await client.execute("PRAGMA foreign_keys");
    assert.equal(Number(fkSetting.rows[0]?.foreign_keys), 1, "migration client must restore FK enforcement");
    const integrity = await client.execute("PRAGMA integrity_check");
    assert.equal(String(integrity.rows[0]?.integrity_check), "ok");

    const columns = await client.execute("PRAGMA table_info(appointment_types)");
    const durationColumn = columns.rows.find((column) => column.name === "duration_minutes");
    assert.equal(Number(durationColumn?.notnull), 1);
    assert.equal(durationColumn?.dflt_value, null, "duration must no longer have a default");
    await assert.rejects(
      client.execute("INSERT INTO appointment_types(name) VALUES ('Missing duration')"),
      "a duration is required after migration",
    );

    console.log(
      "Appointment type migration passed under libsql migrator transaction semantics: every seeded column/ID, inactive row and appointment reference survived; integrity/FK enforcement and required duration verified.",
    );
  } finally {
    await client.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
