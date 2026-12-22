import { isSameOriginRequest, readJsonObject } from "@/lib/request-validation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, articles } from "@/db/schema";
import { sql } from "drizzle-orm";
import { getAllArticles, markdownToBlocks, blocksToMarkdown } from "@/lib/articles";

async function authorized() {
  return isAdminAuthenticated();
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 160);
}

export async function GET() {
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const rows = await getAllArticles();
    return NextResponse.json({ ok: true, articles: rows });
  } catch (error) {
    console.error("[admin/articles] list", error);
    return NextResponse.json({ ok: false, error: "Could not load articles." }, { status: 500 });
  }
}

type Payload = {
  id?: number;
  title?: string;
  slug?: string;
  excerpt?: string;
  category?: string;
  author?: string;
  authorRole?: string;
  image?: string;
  readTime?: string;
  content?: string;
  status?: string;
  featured?: boolean;
};

export function validArticleImageSource(value: string) {
  const image = value.trim();
  if (/^\/(images|brand)\/[A-Za-z0-9._/-]+$/.test(image) && !image.includes("..")) return true;
  try {
    const url = new URL(image);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validArticleFields(body: Record<string, unknown>) {
  const limits: Record<string, number> = { title: 240, slug: 180, excerpt: 2000, category: 80, author: 120, authorRole: 120, image: 500, readTime: 40, content: 200_000 };
  for (const [field, max] of Object.entries(limits)) {
    const value = body[field];
    if (value !== undefined && (typeof value !== "string" || value.length > max)) return false;
  }
  if (body.image !== undefined && (typeof body.image !== "string" || !validArticleImageSource(body.image))) return false;
  if (body.featured !== undefined && typeof body.featured !== "boolean") return false;
  if (body.status !== undefined && (typeof body.status !== "string" || !["draft", "published", "archived"].includes(body.status))) return false;
  if (body.id !== undefined && (!Number.isSafeInteger(body.id) || Number(body.id) <= 0)) return false;
  return true;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureSchema();
    const body = await readJsonObject(request, 256_000) as Payload | null;
    if (!body) return NextResponse.json({ ok: false, error: "Invalid or oversized JSON request." }, { status: 400 });
    if (!validArticleFields(body)) return NextResponse.json({ ok: false, error: "Invalid article fields." }, { status: 422 });
    const title = body.title?.trim();
    const content = body.content?.trim();
    if (!title || !content || title.length > 240 || content.length > 200_000 ||
      (body.excerpt !== undefined && (typeof body.excerpt !== "string" || body.excerpt.length > 2_000)) ||
      (body.image !== undefined && (typeof body.image !== "string" || body.image.length > 500))) {
      return NextResponse.json({ ok: false, error: "Please check required fields and field lengths." }, { status: 422 });
    }

    const baseSlug = slugify(body.slug || title) || `article-${Date.now()}`;
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

    const blocks = markdownToBlocks(content);
    const excerpt =
      body.excerpt?.trim() ||
      (blocks.find((block) => block.type === "p") as { text?: string } | undefined)?.text?.slice(0, 180) ||
      "";

    const status = body.status === "published" ? "published" : "draft";

    const [created] = await db
      .insert(articles)
      .values({
        slug,
        title,
        excerpt,
        category: body.category?.trim() || "Insights",
        author: body.author?.trim() || "TruPaid Revenue Team",
        authorRole: body.authorRole?.trim() || "RCM leadership",
        image: body.image?.trim() || "/images/trupaid-hero-team.jpg",
        readTime: body.readTime?.trim() || `${Math.max(3, Math.round(content.split(/\s+/).length / 200))} min read`,
        content: JSON.stringify(blocks),
        status,
        featured: Boolean(body.featured),
        publishedAt: status === "published" ? new Date() : null,
      })
      .returning();
    await db.insert(adminAuditLogs).values({ action: status === "published" ? "article.created_published" : "article.created_draft", entity: "article", entityId: String(created.id) });

    return NextResponse.json({ ok: true, article: { ...created, contentMarkdown: blocksToMarkdown(blocks) } }, { status: 201 });
  } catch (error) {
    console.error("[admin/articles] create", error);
    return NextResponse.json({ ok: false, error: "Could not save the article." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureSchema();
    const body = await readJsonObject(request, 256_000) as (Payload & { id: number }) | null;
    if (!body) return NextResponse.json({ ok: false, error: "Invalid or oversized JSON request." }, { status: 400 });
    if (!validArticleFields(body)) return NextResponse.json({ ok: false, error: "Invalid article fields." }, { status: 422 });
    if (!Number.isSafeInteger(body.id) || body.id <= 0) {
      return NextResponse.json({ ok: false, error: "Article id required." }, { status: 422 });
    }

    if ((body.title !== undefined && (typeof body.title !== "string" || body.title.trim().length > 240)) ||
      (body.content !== undefined && (typeof body.content !== "string" || body.content.length > 200_000)) ||
      (body.excerpt !== undefined && (typeof body.excerpt !== "string" || body.excerpt.length > 2_000)) ||
      (body.image !== undefined && (typeof body.image !== "string" || body.image.length > 500))) {
      return NextResponse.json({ ok: false, error: "Please check field types and lengths." }, { status: 422 });
    }
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.title === "string" && body.title.trim()) updates.title = body.title.trim();
    if (typeof body.excerpt === "string") updates.excerpt = body.excerpt.trim();
    if (typeof body.category === "string" && body.category.trim()) updates.category = body.category.trim();
    if (typeof body.author === "string" && body.author.trim()) updates.author = body.author.trim();
    if (typeof body.image === "string" && body.image.trim()) updates.image = body.image.trim();
    if (typeof body.readTime === "string" && body.readTime.trim()) updates.readTime = body.readTime.trim();
    if (typeof body.featured === "boolean") updates.featured = body.featured;
    if (typeof body.status === "string" && ["draft", "published", "archived"].includes(body.status)) {
      updates.status = body.status;
      // Preserve the first publication timestamp through edits; unpublishing clears it,
      // and a later republish starts a new public lifecycle timestamp.
      updates.publishedAt = sql`CASE
        WHEN ${articles.status} = 'published' AND ${body.status} <> 'published' THEN NULL
        WHEN ${articles.status} <> 'published' AND ${body.status} = 'published' THEN (unixepoch() * 1000)
        ELSE ${articles.publishedAt}
      END`;
    }
    if (typeof body.content === "string" && body.content.trim()) {
      updates.content = JSON.stringify(markdownToBlocks(body.content));
    }

    const [updated] = await db
      .update(articles)
      .set(updates)
      .where((await import("drizzle-orm")).eq(articles.id, body.id))
      .returning();

    if (!updated) {
      return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });
    }
    await db.insert(adminAuditLogs).values({ action: body.status === "published" ? "article.published_or_updated" : "article.updated", entity: "article", entityId: String(body.id) });
    return NextResponse.json({ ok: true, article: updated });
  } catch (error) {
    console.error("[admin/articles] update", error);
    return NextResponse.json({ ok: false, error: "Could not update the article." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ ok: false, error: "Article id required." }, { status: 422 });
    const { eq } = await import("drizzle-orm");
    const [article] = await db.select({ id: articles.id }).from(articles).where(eq(articles.id, id)).limit(1);
    if (!article) return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });
    await db.transaction(async (tx) => {
      await tx.delete(articles).where(eq(articles.id, id));
      await tx.insert(adminAuditLogs).values({ action: "article.deleted", entity: "article", entityId: String(id) });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/articles] delete", error);
    return NextResponse.json({ ok: false, error: "Could not delete the article." }, { status: 500 });
  }
}
