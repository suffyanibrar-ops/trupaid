import "dotenv/config";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const target = new URL(connectionString);
const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
if (process.env.NODE_ENV === "production") throw new Error("Refusing to run demo seed with NODE_ENV=production.");
if (process.env.ALLOW_DEMO_SEED !== "YES_I_UNDERSTAND") throw new Error("Demo seed disabled. Set ALLOW_DEMO_SEED=YES_I_UNDERSTAND explicitly for local-only use.");
if (!localHosts.has(target.hostname) || !/^(app_db|.*(?:test|dev).*)$/i.test(target.pathname.slice(1))) {
  throw new Error("Refusing demo seed: database must be a local app_db, test, or dev database.");
}
const client = new Client({ connectionString });

/* Obsolete fictional patient statement records were removed. */
const demoLeads = [
  {
    fullName: "Dana Whitfield",
    email: "dana@riversidefamilymed.com",
    phone: "(860) 555-0142",
    practiceName: "Riverside Family Medicine",
    specialty: "Primary Care & Family Medicine",
    service: "Medical Billing & RCM",
    monthlyClaims: "750 – 2,000",
    message: "Our denials jumped after a payer policy change. Looking for full RCM support.",
    source: "contact",
    status: "new",
  },
  {
    fullName: "Marcus Lee",
    email: "mlee@hartfordcardio.com",
    phone: "(860) 555-0198",
    practiceName: "Hartford Cardiology Associates",
    specialty: "Cardiology",
    service: "A/R Follow-Up",
    monthlyClaims: "2,000 – 5,000",
    message: "Approximately $180K in old A/R. Want a recovery estimate before we commit.",
    source: "free-audit",
    status: "contacted",
  },
];

async function main() {
  await client.connect();

  for (const lead of demoLeads) {
    const existing = await client.query("SELECT id FROM leads WHERE email = $1 LIMIT 1", [lead.email]);
    if (existing.rowCount === 0) {
      await client.query(
        `INSERT INTO leads (full_name, email, phone, practice_name, specialty, service, monthly_claims, message, source, status, is_demo)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true)`,
        [
          lead.fullName,
          lead.email,
          lead.phone,
          lead.practiceName,
          lead.specialty,
          lead.service,
          lead.monthlyClaims,
          lead.message,
          lead.source,
          lead.status,
        ],
      );
    }
  }

  console.log("Local demo leads seeded. No patient statement data is created.");
  await client.end();
}

main().catch(async (error) => {
  console.error("Seed failed", error);
  await client.end().catch(() => {});
  process.exit(1);
});
