import { isAdminAuthenticated } from "@/lib/admin-auth";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { articles } from "@/db/schema";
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

export async function POST(request: Request) {
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureSchema();
    const body = (await request.json()) as Payload;
    const title = body.title?.trim();
    const content = body.content?.trim();
    if (!title || !content) {
      return NextResponse.json({ ok: false, error: "Title and content are required." }, { status: 422 });
    }

    const baseSlug = slugify(body.slug || title) || `article-${Date.now()}`;
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`.replace(/-(\d{4})$/, "-$1");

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
        publishedAt: new Date(),
      })
      .returning();

    return NextResponse.json({ ok: true, article: { ...created, contentMarkdown: blocksToMarkdown(blocks) } }, { status: 201 });
  } catch (error) {
    console.error("[admin/articles] create", error);
    return NextResponse.json({ ok: false, error: "Could not save the article." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureSchema();
    const body = (await request.json()) as Payload & { id: number };
    if (!body.id) {
      return NextResponse.json({ ok: false, error: "Article id required." }, { status: 422 });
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
    return NextResponse.json({ ok: true, article: updated });
  } catch (error) {
    console.error("[admin/articles] update", error);
    return NextResponse.json({ ok: false, error: "Could not update the article." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await authorized())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ ok: false, error: "Article id required." }, { status: 422 });
    const { eq } = await import("drizzle-orm");
    await db.delete(articles).where(eq(articles.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/articles] delete", error);
    return NextResponse.json({ ok: false, error: "Could not delete the article." }, { status: 500 });
  }
}
