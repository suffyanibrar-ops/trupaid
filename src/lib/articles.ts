import { and, asc, desc, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { articles, events, leads, pageViews } from "@/db/schema";
import { blogPosts, type Block } from "@/lib/blog";

export type ArticleRecord = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  image: string;
  readTime: string;
  content: Block[];
  contentMarkdown: string;
  status: string;
  featured: boolean;
  views: number;
  date: string;
  publishedAt: string | null;
  updatedAt: string;
};

/**
 * Plain-text editor format:
 *   "## Heading"      -> h2
 *   "- item"          -> bullet list item
 *   "> quote"         -> pull quote
 *   blank line        -> block separator
 *   anything else     -> paragraph
 */
export function markdownToBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length) {
      blocks.push({ type: "list", items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith("## ")) {
      flushList();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      listBuffer.push(line.slice(2).trim());
      continue;
    }
    if (line.startsWith("> ")) {
      flushList();
      blocks.push({ type: "quote", text: line.slice(2).trim() });
      continue;
    }
    flushList();
    blocks.push({ type: "p", text: line });
  }
  flushList();
  return blocks.length ? blocks : [{ type: "p", text: "" }];
}

export function blocksToMarkdown(blocks: Block[]): string {
  return blocks
    .map((block) => {
      if (block.type === "h2") return `## ${block.text}`;
      if (block.type === "list") return block.items.map((item) => `- ${item}`).join("\n");
      if (block.type === "quote") return `> ${block.text}`;
      return block.text;
    })
    .join("\n\n");
}

function fallbackArticles(): ArticleRecord[] {
  return blogPosts.map((post, index) => ({
    id: index + 1,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    author: post.author,
    authorRole: post.authorRole,
    image: post.image,
    readTime: post.readTime,
    content: post.content,
    contentMarkdown: blocksToMarkdown(post.content),
    status: "published",
    featured: Boolean(post.featured),
    views: 0,
    date: post.date,
    publishedAt: post.date,
    updatedAt: post.date,
  }));
}

function parseContent(value: string): Block[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) return parsed as Block[];
  } catch {
    /* plain markdown fallback */
  }
  return markdownToBlocks(value);
}

function toRecord(row: typeof articles.$inferSelect): ArticleRecord {
  const content = parseContent(row.content);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    author: row.author,
    authorRole: row.authorRole,
    image: row.image,
    readTime: row.readTime,
    content,
    contentMarkdown: blocksToMarkdown(content),
    status: row.status,
    featured: row.featured,
    views: row.views,
    date: (row.publishedAt ?? row.createdAt).toISOString(),
    publishedAt: row.publishedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getPublishedArticles(): Promise<ArticleRecord[]> {
  if (!hasDatabase) return fallbackArticles();
  try {
    await ensureSchema();
    const rows = await db.select().from(articles).orderBy(desc(articles.publishedAt));
    const storedSlugs = new Set(rows.map((row) => row.slug));
    const published = rows.filter((row) => row.status === "published").map(toRecord);
    // Keep bundled editorial content visible while allowing DB records to replace
    // a seeded article by slug (including draft/archive suppression).
    const bundled = fallbackArticles().filter((article) => !storedSlugs.has(article.slug));
    return [...published, ...bundled];
  } catch {
    return fallbackArticles();
  }
}

export async function getAllArticles(): Promise<ArticleRecord[]> {
  await ensureSchema();
  const rows = await db.select().from(articles).orderBy(desc(articles.updatedAt));
  return rows.map(toRecord);
}

export async function getArticleBySlug(slug: string): Promise<ArticleRecord | null> {
  try {
    await ensureSchema();
    const [row] = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
    if (row && row.status === "published") return toRecord(row);
  } catch {
    /* fall through to bundled content */
  }
  return fallbackArticles().find((item) => item.slug === slug) ?? null;
}

export async function incrementArticleViews(slug: string) {
  try {
    await db
      .update(articles)
      .set({ views: sql`${articles.views} + 1` })
      .where(and(eq(articles.slug, slug), eq(articles.status, "published")));
  } catch {
    /* non-critical */
  }
}

export type TrafficSummary = {
  totalViews: number;
  views7d: number;
  views30d: number;
  previous7d: number;
  uniquePaths: number;
  mobileShare: number;
  newLeads7d: number;
  totalLeads: number;
  series: { date: string; views: number }[];
  topPages: { path: string; views: number }[];
  devices: { device: string; views: number }[];
  referrers: { referrer: string; views: number }[];
  /** Conversion events recorded in the last 30 days, by event name. */
  conversions: { name: string; count: number }[];
  /** Enquiries in the last 30 days, by form source. */
  leadsBySource: { source: string; count: number }[];
};

function emptyTraffic(): TrafficSummary {
  return {
    totalViews: 0,
    views7d: 0,
    views30d: 0,
    previous7d: 0,
    uniquePaths: 0,
    mobileShare: 0,
    newLeads7d: 0,
    totalLeads: 0,
    series: [],
    topPages: [],
    devices: [],
    referrers: [],
    conversions: [],
    leadsBySource: [],
  };
}

export async function getTrafficSummary(): Promise<TrafficSummary> {
  try {
    await ensureSchema();
    return await collectTraffic();
  } catch (error) {
    console.error("[traffic] summary unavailable", error instanceof Error ? error.message : error);
    return emptyTraffic();
  }
}

async function collectTraffic(): Promise<TrafficSummary> {

  const [views30d, views7d, prev7d, paths, devices, referrers, series, newLeadRows, totalLeadRows, conversionRows, sourceRows] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(pageViews).where(gte(pageViews.createdAt, new Date(Date.now() - 30 * 86_400_000))),
    db.select({ count: sql<number>`count(*)` }).from(pageViews).where(gte(pageViews.createdAt, new Date(Date.now() - 7 * 86_400_000))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews)
      .where(
        and(
          gte(pageViews.createdAt, new Date(Date.now() - 14 * 86_400_000)),
          lt(pageViews.createdAt, new Date(Date.now() - 7 * 86_400_000)),
        ),
      ),
    db
      .select({ path: pageViews.path, count: sql<number>`count(*)` })
      .from(pageViews)
      .where(gte(pageViews.createdAt, new Date(Date.now() - 30 * 86_400_000)))
      .groupBy(pageViews.path)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
    db
      .select({ device: pageViews.device, count: sql<number>`count(*)` })
      .from(pageViews)
      .where(gte(pageViews.createdAt, new Date(Date.now() - 30 * 86_400_000)))
      .groupBy(pageViews.device),
    db
      .select({ referrer: pageViews.referrer, count: sql<number>`count(*)` })
      .from(pageViews)
      .where(and(gte(pageViews.createdAt, new Date(Date.now() - 30 * 86_400_000)), isNotNull(pageViews.referrer)))
      .groupBy(pageViews.referrer)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    db
      .select({
        date: sql<string>`strftime('%Y-%m-%d', ${pageViews.createdAt} / 1000, 'unixepoch')`,
        count: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(gte(pageViews.createdAt, new Date(Date.now() - 14 * 86_400_000)))
      .groupBy(sql`strftime('%Y-%m-%d', ${pageViews.createdAt} / 1000, 'unixepoch')`)
      .orderBy(asc(sql`strftime('%Y-%m-%d', ${pageViews.createdAt} / 1000, 'unixepoch')`)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(leads)
      .where(and(eq(leads.isDemo, false), gte(leads.createdAt, new Date(Date.now() - 7 * 86_400_000)))),
    db.select({ count: sql<number>`count(*)` }).from(leads).where(eq(leads.isDemo, false)),
    db
      .select({ name: events.name, count: sql<number>`count(*)` })
      .from(events)
      .where(gte(events.createdAt, new Date(Date.now() - 30 * 86_400_000)))
      .groupBy(events.name)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
    db
      .select({ source: leads.source, count: sql<number>`count(*)` })
      .from(leads)
      .where(and(eq(leads.isDemo, false), gte(leads.createdAt, new Date(Date.now() - 30 * 86_400_000))))
      .groupBy(leads.source)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
  ]);

  const newLeads7d = Number(newLeadRows[0]?.count ?? 0);
  const totalLeads = Number(totalLeadRows[0]?.count ?? 0);

  const deviceTotal = devices.reduce((sum, row) => sum + Number(row.count), 0) || 1;
  const mobile = devices
    .filter((row) => row.device !== "desktop")
    .reduce((sum, row) => sum + Number(row.count), 0);

  return {
    totalViews: Number(views30d[0]?.count ?? 0),
    views30d: Number(views30d[0]?.count ?? 0),
    views7d: Number(views7d[0]?.count ?? 0),
    previous7d: Number(prev7d[0]?.count ?? 0),
    uniquePaths: paths.length,
    mobileShare: Math.round((mobile / deviceTotal) * 100),
    newLeads7d,
    totalLeads,
    series: series.map((row) => ({ date: row.date, views: Number(row.count) })),
    topPages: paths.map((row) => ({ path: row.path, views: Number(row.count) })),
    devices: devices.map((row) => ({ device: row.device, views: Number(row.count) })),
    referrers: referrers.map((row) => ({ referrer: row.referrer ?? "direct", views: Number(row.count) })),
    conversions: conversionRows.map((row) => ({ name: row.name, count: Number(row.count) })),
    leadsBySource: sourceRows.map((row) => ({ source: row.source, count: Number(row.count) })),
  };
}
