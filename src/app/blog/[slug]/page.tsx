import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Clock, Phone, UserRound } from "lucide-react";
import { NewsletterForm } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { CtaBand } from "@/components/sections";
import { ReadingProgress, TableOfContents } from "@/components/reading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { getArticleBySlug, getPublishedArticles, incrementArticleViews } from "@/lib/articles";
import { company } from "@/lib/content";
import { articleNode, breadcrumbNode, buildMetadata, jsonLd } from "@/lib/seo";
import { formatDate, slugify } from "@/lib/utils";
import { Photo } from "@/components/photo";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getArticleBySlug(slug);
  if (!post) return { title: "Article not found" };
  return {
    ...buildMetadata({
      title: post.title,
      description: post.excerpt,
      path: `/blog/${post.slug}`,
      image: post.image,
      imageAlt: post.title,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updatedAt ?? post.date,
    }),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      images: [{ url: post.image }],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getArticleBySlug(slug);
  if (!post) notFound();

  void incrementArticleViews(post.slug);
  const all = await getPublishedArticles();
  const related = all.filter((item) => item.slug !== post.slug).slice(0, 3);
  const toc = post.content
    .filter((block): block is { type: "h2"; text: string } => block.type === "h2")
    .map((block) => ({ id: slugify(block.text), text: block.text }));

  const articleSchema = articleNode({
    slug: post.slug,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updatedAt ?? post.date,
    image: post.image,
    authorName: post.author,
    section: post.category,
  });

  return (
    <>
      <ReadingProgress targetId="article-body" />
      <article id="article-body">
        <header className="gradient-cream">
          <div className="shell pb-10 pt-10 sm:pb-14 sm:pt-14">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[0.72rem] font-medium text-faint">
              <Link href="/" className="hover:text-evergreen">
                Home
              </Link>
              <span>/</span>
              <Link href="/blog" className="hover:text-evergreen">
                Insights
              </Link>
              <span>/</span>
              <span className="text-heading/70">{post.category}</span>
            </nav>
            <div className="mt-6 max-w-3xl">
              <Badge tone="mint">{post.category}</Badge>
              <h1 className="mt-4 font-display font-semibold text-[2.1rem] leading-[1.02] tracking-[-0.035em] text-heading sm:text-[2.9rem]">
                {post.title}
              </h1>
              <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-muted">{post.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.76rem] text-faint">
                <span className="flex items-center gap-1.5">
                  <UserRound className="size-3.5 text-evergreen" /> {post.author} · {post.authorRole}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-evergreen" /> {post.readTime}
                </span>
                <span>{formatDate(post.date)}</span>
              </div>
            </div>
          </div>
          <div className="shell">
            <div className="overflow-hidden rounded-2xl border border-line">
              <Photo src={post.image} alt={post.title} className="h-[240px] w-full object-cover sm:h-[380px]" loading="eager" />
            </div>
          </div>
        </header>

        <div className="section">
          <div className="shell grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <div className="max-w-2xl">
              {post.content.map((block, index) => {
                if (block.type === "h2") {
                  return (
                    <h2
                      key={`${block.text}-${index}`}
                      id={slugify(block.text)}
                      className="mt-9 scroll-mt-28 font-display font-semibold text-[1.55rem] leading-tight tracking-[-0.02em] text-heading first:mt-0"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "list") {
                  return (
                    <ul key={`list-${index}`} className="mt-4 space-y-2.5">
                      {block.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[0.95rem] leading-relaxed text-muted">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === "quote") {
                  return (
                    <blockquote
                      key={`quote-${index}`}
                      className="mt-6 rounded-2xl border-l-2 border-evergreen bg-sage/60 p-5"
                    >
                      <p className="text-serif-accent text-[1.2rem] leading-snug text-heading">&ldquo;{block.text}&rdquo;</p>
                      {block.cite ? <footer className="mt-2 text-[0.76rem] text-faint">{block.cite}</footer> : null}
                    </blockquote>
                  );
                }
                return (
                  <p key={`p-${index}`} className="mt-4 text-[0.98rem] leading-[1.75] text-muted first:mt-0">
                    {block.text}
                  </p>
                );
              })}

              <div className="mt-10 rounded-2xl border border-line bg-paper p-6">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen">Next step</p>
                <h2 className="mt-2 font-display font-semibold text-[1.5rem] leading-tight text-heading">
                  Want this reviewed against your own numbers?
                </h2>
                <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">
                  Start with a conversation about your workflow and priorities. Agree any review scope, fees, information requirements and secure-transfer steps before sharing patient or claim records.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/request-billing-review">
                      Request a Billing Review <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="secondary">
                    <Link href="/contact">Talk to our team</Link>
                  </Button>
                </div>
              </div>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-28">
              <TableOfContents items={toc} className="hidden lg:block" />
              <Reveal>
                <div className="rounded-2xl border border-transparent gradient-ink p-6 text-on-dark">
                  <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-mint/75">Scenario tool</p>
                  <h2 className="mt-2 text-[1.05rem] font-semibold">Annualize denied-charge volume</h2>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-on-dark/65">
                    Apply simple arithmetic to your own monthly figure—without a recovery multiplier or forecast.
                  </p>
                  <Button asChild variant="gold" size="sm" className="mt-4 w-full">
                    <Link href="/roi-calculator">
                      Open scenario tool <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                  <a
                    href={`tel:${company.phoneHref}`}
                    className="mt-3 flex items-center justify-center gap-1.5 text-[0.76rem] text-on-dark/60 hover:text-mint"
                  >
                    <Phone className="size-3" /> {company.phone}
                  </a>
                </div>
              </Reveal>
              <Reveal delay={0.05}>
                <div className="rounded-2xl border border-line bg-paper p-5">
                  <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-faint">
                    Revenue brief
                  </p>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">
                    Monthly payer updates and RCM tactics. Unsubscribe anytime.
                  </p>
                  <div className="mt-3 rounded-xl bg-forest p-3">
                    <NewsletterForm />
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </article>

      <section className="border-t border-line bg-surface2 py-14">
        <div className="shell">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display font-semibold text-[1.7rem] text-heading">Keep reading</h2>
            <Link href="/blog" className="link-underline text-[0.8rem]">
              All insights <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {related.map((item, index) => (
              <Reveal key={item.slug} delay={index * 0.05}>
                <Link
                  href={`/blog/${item.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-1 hover:shadow-soft"
                >
                  <span className="text-[0.62rem] font-bold uppercase tracking-[0.1em] text-evergreen">{item.category}</span>
                  <h3 className="mt-2 text-[0.94rem] font-semibold leading-snug text-heading group-hover:text-evergreen">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-[0.8rem] leading-relaxed text-muted">{item.excerpt}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    Read <ArrowUpRight className="size-3.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          articleSchema,
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ])}
      />
    </>
  );
}
