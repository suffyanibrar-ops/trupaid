import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createClient } from "@libsql/client";
async function main() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-sqlite-crud-"));
  const file = path.join(dir, "app.sqlite"); process.env.SQLITE_DATABASE_PATH = file; process.env.ADMIN_BOOTSTRAP_PASSWORD = "Admin-Bootstrap-Only-20!"; process.env.ADMIN_SESSION_SECRET = "sqlite-integration-session-secret-at-least-32-chars";
  const [{ db, client }, { ensureSchema }, { leads, leadStatusChanges, articles, events, pageViews, adminCredentials }, auth, backup] = await Promise.all([
    import("../src/db"), import("../src/db/ensure"), import("../src/db/schema"), import("../src/lib/admin-auth"), import("../src/db/backup"),
  ]);
  const leadEmail = `sqlite-${crypto.randomUUID()}@example.invalid`;
  try {
    await ensureSchema();
    const [credential] = await db.select().from(adminCredentials).limit(1);
    assert.ok(credential); assert.equal(credential.mustChangePassword, true);
    assert.equal(await auth.verifyAdminPassword(process.env.ADMIN_BOOTSTRAP_PASSWORD!, credential.passwordHash), true);

    // Lead/form submission create, update (status history FK), and delete.
    const [lead] = await db.insert(leads).values({ fullName: "SQLite Integration", email: leadEmail, source: "website", status: "new" }).returning();
    assert.ok(lead.id);
    await db.update(leads).set({ status: "qualified" }).where((await import("drizzle-orm")).eq(leads.id, lead.id));
    await db.insert(leadStatusChanges).values({ leadId: lead.id, previousStatus: "new", nextStatus: "qualified" });
    assert.equal((await db.select().from(leadStatusChanges).where((await import("drizzle-orm")).eq(leadStatusChanges.leadId, lead.id))).length, 1);
    await db.delete(leads).where((await import("drizzle-orm")).eq(leads.id, lead.id));
    assert.equal((await db.select().from(leads).where((await import("drizzle-orm")).eq(leads.id, lead.id))).length, 0);
    assert.equal((await db.select().from(leadStatusChanges).where((await import("drizzle-orm")).eq(leadStatusChanges.leadId, lead.id))).length, 0, "lead FK cascade must clean history");

    // Form storage and event analytics.
    const [formLead] = await db.insert(leads).values({ fullName: "Form Submission", email: leadEmail, source: "request-consultation", intent: "consultation" }).returning();
    await db.insert(events).values({ name: "lead_submitted", label: "request-consultation", path: "/integration" });
    await db.insert(pageViews).values({ path: "/integration", device: "desktop" });
    assert.ok((await db.select().from(leads).where((await import("drizzle-orm")).eq(leads.id, formLead.id))).length);
    assert.ok((await db.select().from(events).where((await import("drizzle-orm")).eq(events.name, "lead_submitted"))).length);

    // CMS draft create, publish, edit, and delete.
    const [article] = await db.insert(articles).values({ slug: `test-${crypto.randomUUID()}`, title: "CRUD test", excerpt: "Test", content: "[]", status: "draft" }).returning();
    await db.update(articles).set({ status: "published", publishedAt: new Date(), title: "CRUD test edited" }).where((await import("drizzle-orm")).eq(articles.id, article.id));
    const [published] = await db.select().from(articles).where((await import("drizzle-orm")).eq(articles.id, article.id));
    assert.equal(published.status, "published"); assert.equal(published.title, "CRUD test edited");

    // Password hash update + auth generation rotation invalidates all old cookies.
    const oldSession = auth.issueAdminSession(credential.authVersion);
    const newHash = await auth.hashAdminPassword("Fresh-Changed-Password-20!");
    await db.transaction(async (tx) => { await tx.update(adminCredentials).set({ passwordHash: newHash, mustChangePassword: false, authVersion: credential.authVersion + 1 }).where((await import("drizzle-orm")).eq(adminCredentials.id, credential.id)); });
    const [updatedCredential] = await db.select().from(adminCredentials).limit(1);
    assert.equal(await auth.verifyAdminPassword("Fresh-Changed-Password-20!", updatedCredential.passwordHash), true);
    assert.notEqual(auth.tokenAuthVersion(oldSession), updatedCredential.authVersion);
    const [backupArticle] = await db.insert(articles).values({ slug: `backup-${crypto.randomUUID()}`, title: "Backup marker", excerpt: "Keep", content: "[]", status: "draft" }).returning();
    const snapshot = path.join(dir, "backup.sqlite"); await backup.createDatabaseBackup(snapshot);
    const backupClient = createClient({ url: `file:${snapshot}` });
    const backupCount = await backupClient.execute("SELECT count(*) AS count FROM articles");
    await backupClient.close(); assert.ok(Number(backupCount.rows[0].count) >= 2);

    await db.delete(articles).where((await import("drizzle-orm")).eq(articles.id, article.id));
    await client.close();
    // Simulate process restart: reopen same persistent path and verify surviving rows.
    const reopened = createClient({ url: `file:${file}` });
    const afterRestart = await reopened.execute({ sql: "SELECT status, title FROM articles WHERE id = ?", args: [backupArticle.id] });
    assert.equal(String(afterRestart.rows[0]?.title), "Backup marker");
    await reopened.close();
    // Exercise a restore into a distinct path, validate contents and integrity.
    const restoreFile = path.join(dir, "restored.sqlite"); await fs.copyFile(snapshot, restoreFile);
    const beforeRestore = createClient({ url: `file:${restoreFile}` });
    await beforeRestore.execute("INSERT INTO events (name, label) VALUES ('restore-only-marker', 'must-disappear')");
    await beforeRestore.close();
    execFileSync(process.execPath, ["--import", "tsx", path.join(process.cwd(), "scripts/db-restore.ts"), snapshot], {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: "development", SQLITE_DATABASE_PATH: restoreFile },
      stdio: "pipe",
    });
    const restored = createClient({ url: `file:${restoreFile}` });
    const restoredCheck = await restored.execute("PRAGMA integrity_check"); assert.equal(String(restoredCheck.rows[0].integrity_check), "ok");
    const restoredCount = await restored.execute("SELECT count(*) AS count FROM articles"); assert.ok(Number(restoredCount.rows[0].count) >= 2);
    const restoreMarker = await restored.execute("SELECT count(*) AS count FROM events WHERE name='restore-only-marker'");
    assert.equal(Number(restoreMarker.rows[0].count), 0, "restore CLI should replace target contents with the verified snapshot");
    await restored.close();
    const safetyCopies = (await fs.readdir(dir)).filter((name) => name.includes("pre-restore"));
    assert.equal(safetyCopies.length, 1, "restore CLI preserves a pre-restore copy");
    console.log("SQLite integration passed: fresh migration, bootstrap hash, lead/form CRUD + FK cascade, CMS publish/edit/delete, analytics storage, password hash/session-generation invalidation, backup verification, restart persistence, and verified CLI restore with a pre-restore safety copy.");
  } finally {
    try { await client.close(); } catch { /* already closed for restart test */ }
    await fs.rm(dir, { recursive: true, force: true });
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
