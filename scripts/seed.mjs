import "dotenv/config";
import { Client } from "pg";

const client = new Client({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
});

const statements = [
  {
    statementNumber: "TP-2026-1042",
    lastName: "Gonzalez",
    dateOfBirth: "1985-04-12",
    provider: "West Hartford Family Medicine",
    serviceDate: "January 8, 2026",
    description: "Office visit, established patient (99214)",
    totalCharges: "320.00",
    insurancePaid: "171.80",
    patientBalance: "148.20",
    insuranceStatus: "Processed — paid",
    dueDate: "February 20, 2026",
  },
  {
    statementNumber: "TP-2026-2087",
    lastName: "Whitfield",
    dateOfBirth: "1972-11-03",
    provider: "Hartford Cardiology Associates",
    serviceDate: "January 19, 2026",
    description: "Echocardiogram with interpretation (93306)",
    totalCharges: "1280.00",
    insurancePaid: "940.00",
    patientBalance: "340.00",
    insuranceStatus: "Secondary pending",
    dueDate: "February 28, 2026",
  },
  {
    statementNumber: "TP-2026-3155",
    lastName: "Alvarez",
    dateOfBirth: "1994-06-27",
    provider: "Albany Avenue Orthopedics",
    serviceDate: "February 2, 2026",
    description: "Knee injection and office visit (20610, 99213)",
    totalCharges: "610.00",
    insurancePaid: "402.00",
    patientBalance: "208.00",
    insuranceStatus: "Processed — paid",
    dueDate: "March 15, 2026",
  },
];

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

  for (const statement of statements) {
    await client.query(
      `INSERT INTO patient_statements
        (statement_number, last_name, date_of_birth, provider, service_date, description, total_charges, insurance_paid, patient_balance, insurance_status, due_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (statement_number) DO NOTHING`,
      [
        statement.statementNumber,
        statement.lastName,
        statement.dateOfBirth,
        statement.provider,
        statement.serviceDate,
        statement.description,
        statement.totalCharges,
        statement.insurancePaid,
        statement.patientBalance,
        statement.insuranceStatus,
        statement.dueDate,
      ],
    );
  }

  for (const lead of demoLeads) {
    const existing = await client.query("SELECT id FROM leads WHERE email = $1 LIMIT 1", [lead.email]);
    if (existing.rowCount === 0) {
      await client.query(
        `INSERT INTO leads (full_name, email, phone, practice_name, specialty, service, monthly_claims, message, source, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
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

  console.log("Seed complete: statements + demo leads ready.");
  await client.end();
}

main().catch(async (error) => {
  console.error("Seed failed", error);
  await client.end().catch(() => {});
  process.exit(1);
});
