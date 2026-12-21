import { sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";

/**
 * Idempotent schema + content bootstrap.
 *
 * The app is normally provisioned with `drizzle-kit push` (or `npm run db:push`).
 * This guard keeps the marketing site and its API routes functional in a freshly
 * bootstrapped environment, including serverless platforms where a build may run
 * before the database is reachable.
 *
 * Design rules:
 *  - Never throw out of a DDL statement. Concurrent cold starts can race on
 *    CREATE TABLE; Postgres may raise "duplicate key ... pg_type_typname_nsp_index".
 *    Each statement is therefore guarded individually.
 *  - Seeding is additive and idempotent (ON CONFLICT DO NOTHING).
 *  - When DATABASE_URL is absent the bootstrap resolves quietly and the app
 *    degrades to bundled fallback content instead of crashing.
 */
let bootstrapPromise: Promise<void> | null = null;

const remoteImageMap: [string, string][] = [
  ["19957222", "/images/physician-portrait.jpg"],
  ["5234511", "/images/doctor-tablet.jpg"],
  ["4269941", "/images/provider-consult.jpg"],
  ["7477715", "/images/care-team.jpg"],
  ["7433837", "/images/finance-team.jpg"],
  ["8927688", "/images/workspace.jpg"],
  ["7693243", "/images/charts.jpg"],
  ["7698819", "/images/meeting.jpg"],
  ["39192386", "/images/doctor-patient.jpg"],
  ["7731330", "/images/front-desk.jpg"],
  ["12944726", "/images/review-finance.jpg"],
];

async function safeRun(label: string, statement: ReturnType<typeof sql>) {
  try {
    await db.execute(statement);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Races or restricted roles should not break a request.
    console.warn(`[db:ensure] ${label} skipped: ${message}`);
  }
}

async function bootstrapTables() {
  await safeRun(
    "admin_session_revocations",
    sql`CREATE TABLE IF NOT EXISTS admin_session_revocations (
      token_hash varchar(64) PRIMARY KEY,
      expires_at timestamptz NOT NULL
    )`,
  );
  await safeRun("admin_session_revocations expiry idx", sql`CREATE INDEX IF NOT EXISTS admin_session_revocations_expiry_idx ON admin_session_revocations (expires_at)`);
  await safeRun(
    "api_rate_limits",
    sql`CREATE TABLE IF NOT EXISTS api_rate_limits (
      bucket_key varchar(64) PRIMARY KEY,
      hits integer NOT NULL,
      window_started timestamptz NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`,
  );
  await safeRun("api_rate_limits updated idx", sql`CREATE INDEX IF NOT EXISTS api_rate_limits_updated_idx ON api_rate_limits (updated_at)`);
  await safeRun(
    "leads",
    sql`
      CREATE TABLE IF NOT EXISTS leads (
        id serial PRIMARY KEY,
        full_name varchar(160) NOT NULL,
        email varchar(200) NOT NULL,
        phone varchar(40),
        practice_name varchar(200),
        specialty varchar(120),
        service varchar(120),
        monthly_claims varchar(60),
        providers varchar(40),
        current_setup varchar(80),
        intent varchar(40) NOT NULL DEFAULT 'general',
        landing_page varchar(200),
        utm_source varchar(80),
        utm_medium varchar(80),
        utm_campaign varchar(120),
        monthly_collections numeric(12, 2),
        estimated_recovery numeric(12, 2),
        message text,
        source varchar(60) NOT NULL DEFAULT 'website',
        status varchar(30) NOT NULL DEFAULT 'new',
        is_demo boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `,
  );
  await safeRun("leads idx", sql`CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at)`);
  await safeRun("leads email lookup idx", sql`CREATE INDEX IF NOT EXISTS leads_email_lower_idx ON leads (lower(email))`);
  await safeRun("leads demo marker", sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false`);
  // Retire known historical fixtures from dashboard totals without deleting lead rows.
  await safeRun("mark historical seed fixtures", sql`UPDATE leads SET is_demo = true WHERE is_demo = false AND lower(email) IN ('dana@riversidefamilymed.com', 'mlee@hartfordcardio.com')`);
  await safeRun("lead status audit table", sql`CREATE TABLE IF NOT EXISTS lead_status_changes (
    id serial PRIMARY KEY,
    lead_id integer NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    previous_status varchar(30) NOT NULL,
    next_status varchar(30) NOT NULL,
    changed_at timestamptz NOT NULL DEFAULT now()
  )`);
  await safeRun("lead status audit index", sql`CREATE INDEX IF NOT EXISTS lead_status_changes_lead_idx ON lead_status_changes (lead_id, changed_at)`);

  // Additive migrations for databases created by an earlier build.
  for (const [column, type] of [
    ["providers", "varchar(40)"],
    ["current_setup", "varchar(80)"],
    ["intent", "varchar(40) NOT NULL DEFAULT 'general'"],
    ["landing_page", "varchar(200)"],
    ["utm_source", "varchar(80)"],
    ["utm_medium", "varchar(80)"],
    ["utm_campaign", "varchar(120)"],
  ] as const) {
    await safeRun(
      `leads.${column}`,
      sql.raw(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS ${column} ${type}`),
    );
  }

  await safeRun(
    "events",
    sql`
      CREATE TABLE IF NOT EXISTS events (
        id serial PRIMARY KEY,
        name varchar(60) NOT NULL,
        label varchar(120),
        path varchar(200),
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `,
  );
  await safeRun("events idx", sql`CREATE INDEX IF NOT EXISTS events_name_idx ON events (name)`);

  await safeRun(
    "subscribers",
    sql`
      CREATE TABLE IF NOT EXISTS subscribers (
        id serial PRIMARY KEY,
        email varchar(200) NOT NULL,
        source varchar(60) NOT NULL DEFAULT 'footer',
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT subscribers_email_unique UNIQUE (email)
      )
    `,
  );

  await safeRun(
    "patient_statements",
    sql`
      CREATE TABLE IF NOT EXISTS patient_statements (
        id serial PRIMARY KEY,
        statement_number varchar(40) NOT NULL,
        last_name varchar(120) NOT NULL,
        date_of_birth varchar(10) NOT NULL,
        provider varchar(160) NOT NULL,
        service_date varchar(20) NOT NULL,
        description varchar(200) NOT NULL,
        total_charges numeric(10, 2) NOT NULL,
        insurance_paid numeric(10, 2) NOT NULL,
        patient_balance numeric(10, 2) NOT NULL,
        insurance_status varchar(80) NOT NULL,
        due_date varchar(20) NOT NULL,
        paid boolean NOT NULL DEFAULT false,
        last_updated timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT patient_statements_statement_number_unique UNIQUE (statement_number)
      )
    `,
  );
  await safeRun(
    "statements idx",
    sql`CREATE INDEX IF NOT EXISTS statements_number_idx ON patient_statements (statement_number)`,
  );

  await safeRun(
    "articles",
    sql`
      CREATE TABLE IF NOT EXISTS articles (
        id serial PRIMARY KEY,
        slug varchar(180) NOT NULL,
        title varchar(240) NOT NULL,
        excerpt text NOT NULL,
        category varchar(80) NOT NULL DEFAULT 'Insights',
        author varchar(120) NOT NULL DEFAULT 'TruPaid Revenue Team',
        author_role varchar(120) NOT NULL DEFAULT 'RCM leadership',
        image text NOT NULL DEFAULT '/images/hero-clinic.jpg',
        read_time varchar(40) NOT NULL DEFAULT '5 min read',
        content text NOT NULL,
        status varchar(20) NOT NULL DEFAULT 'draft',
        featured boolean NOT NULL DEFAULT false,
        views integer NOT NULL DEFAULT 0,
        published_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT articles_slug_unique UNIQUE (slug)
      )
    `,
  );
  // Additive, rerunnable migration: draft rows have no public date; legacy published
  // rows retain their existing date (falling back to creation time only if absent).
  await safeRun("articles published_at nullable", sql`ALTER TABLE articles ALTER COLUMN published_at DROP NOT NULL`);
  await safeRun("articles published_at default", sql`ALTER TABLE articles ALTER COLUMN published_at DROP DEFAULT`);
  await safeRun("articles draft dates", sql`UPDATE articles SET published_at = NULL WHERE status <> 'published'`);
  await safeRun("articles published date backfill", sql`UPDATE articles SET published_at = created_at WHERE status = 'published' AND published_at IS NULL`);
  await safeRun("articles idx", sql`CREATE INDEX IF NOT EXISTS articles_status_idx ON articles (status)`);

  await safeRun(
    "page_views",
    sql`
      CREATE TABLE IF NOT EXISTS page_views (
        id serial PRIMARY KEY,
        path varchar(300) NOT NULL,
        referrer varchar(200),
        device varchar(20) NOT NULL DEFAULT 'desktop',
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `,
  );
  await safeRun("page_views idx", sql`CREATE INDEX IF NOT EXISTS page_views_created_idx ON page_views (created_at)`);
}


async function seedArticles() {
  try {
    const existing = await db.execute(sql`SELECT count(*)::int AS c FROM articles`);
    const count = Number(existing.rows?.[0]?.c ?? 0);
    if (count > 0) {
      // Keep stored cover images self-hosted even on databases seeded earlier.
      for (const [photoId, localPath] of remoteImageMap) {
        await safeRun(
          `article image ${photoId}`,
          sql`UPDATE articles SET image = ${localPath} WHERE image LIKE ${`%${photoId}%`}`,
        );
      }
      return;
    }

    const { blogPosts } = await import("@/lib/blog");
    for (const post of blogPosts) {
      await safeRun(
        "seed article",
        sql`
          INSERT INTO articles (slug, title, excerpt, category, author, author_role, image, read_time, content, status, featured, published_at)
          VALUES (${post.slug}, ${post.title}, ${post.excerpt}, ${post.category}, ${post.author}, ${post.authorRole}, ${post.image}, ${post.readTime}, ${JSON.stringify(post.content)}, 'published', ${Boolean(post.featured)}, ${post.date})
          ON CONFLICT (slug) DO NOTHING
        `,
      );
    }
  } catch (error) {
    console.warn("[db:ensure] article seed skipped", error instanceof Error ? error.message : error);
  }
}


async function bootstrap(): Promise<boolean> {
  if (!hasDatabase) return true;

  // Fast-fail probe: if the database is unreachable or misconfigured, skip the
  // remaining DDL instead of waiting on every statement. Pages then render from
  // bundled fallback content and API routes return clean JSON errors.
  try {
    await db.execute(sql`SELECT 1`);
  } catch (error) {
    console.warn(
      "[db:ensure] database unreachable — serving bundled fallback content",
      error instanceof Error ? error.message : error,
    );
    return false;
  }

  await bootstrapTables();
  await seedArticles();
  return true;
}

export function ensureSchema() {
  if (!bootstrapPromise) {
    bootstrapPromise = bootstrap().then((ready) => {
      // A failed connectivity probe is retryable; do not cache a degraded boot forever.
      if (!ready) bootstrapPromise = null;
    }).catch((error) => {
      // Reset so a later request can retry once the environment is healthy.
      bootstrapPromise = null;
      console.warn("[db:ensure] bootstrap failed", error instanceof Error ? error.message : error);
    });
  }
  return bootstrapPromise;
}
