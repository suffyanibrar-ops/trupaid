import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { NewsletterForm } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Badge } from "@/components/ui/fields";
import { getPublishedArticles } from "@/lib/articles";
import { formatDate } from "@/lib/utils";
import { Photo } from "@/components/photo";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing Insights & Blog",
  description:
    "Practical revenue cycle insights for healthcare providers: denial prevention, A/R benchmarks, credentialing timelines, patient billing strategy and coding guidance from TruPaid Billing.",
  path: "/blog",
});

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const posts = await getPublishedArticles();
  const blogCategories = ["All", ...Array.from(new Set(posts.map((post) => post.category)))];
  const activeCategory = category && blogCategories.includes(category) ? category : "All";
  const filtered =
    activeCategory === "All" ? posts : posts.filter((post) => post.category === activeCategory);
  const featured = posts.find((post) => post.featured) ?? posts[0];

  return (
    <>
      <PageHero
        eyebrow="Insights & blog"
        title={
          <>
            Revenue cycle knowledge, <span className="text-serif-accent text-evergreen">shared openly.</span>
          </>
        }
        description="Playbooks from the team working claims every day. No recycled industry fluff — practical guidance on denials, A/R, credentialing, coding and patient billing."
        breadcrumbs={[{ label: "Insights", href: "/blog" }]}
        actions={
          <Link href="/request-billing-review" className="link-underline">
            Request a Billing Review <ArrowRight className="size-3.5" />
          </Link>
        }
        aside={
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
              <Photo src={featured.image} alt={featured.title} className="h-36 w-full object-cover" loading="lazy" />
              <div className="p-5">
                <Badge tone="mint">Featured</Badge>
                <Link href={`/blog/${featured.slug}`} className="mt-2 block text-[1rem] font-semibold leading-snug text-heading hover:text-evergreen">
                  {featured.title}
                </Link>
                <p className="mt-1 text-[0.74rem] text-faint">
                  {formatDate(featured.date)} · {featured.readTime}
                </p>
              </div>
            </div>
          </Reveal>
        }
      />

      <section className="section-air">
        <div className="shell">
          <div className="flex flex-wrap items-center gap-2">
            {blogCategories.map((item) => (
              <Link
                key={item}
                href={item === "All" ? "/blog" : `/blog?category=${encodeURIComponent(item)}`}
                className={`rounded-full border px-3.5 py-1.5 text-[0.78rem] font-semibold transition-colors ${
                  activeCategory === item
                    ? "border-evergreen bg-evergreen text-paper"
                    : "border-line bg-paper text-heading/70 hover:border-evergreen/30 hover:text-evergreen"
                }`}
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post, index) => (
              <Reveal key={post.slug} delay={(index % 3) * 0.05}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="relative h-44 overflow-hidden">
                    <Photo
                      src={post.image}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-pine">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-faint">
                      {formatDate(post.date)}
                      <span className="text-heading/20">|</span>
                      <Clock className="size-3" /> {post.readTime}
                    </p>
                    <h2 className="mt-2 text-[1rem] font-semibold leading-snug text-heading group-hover:text-evergreen">
                      {post.title}
                    </h2>
                    <p className="mt-2 flex-1 text-[0.83rem] leading-relaxed text-muted">{post.excerpt}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                      Read article <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="mt-10 rounded-2xl border border-dashed border-line bg-paper p-8 text-center text-sm text-muted">
              No articles in this category yet. Browse{" "}
              <Link href="/blog" className="font-semibold text-evergreen underline-offset-2 hover:underline">
                all insights
              </Link>
              .
            </p>
          ) : null}
        </div>
      </section>

      <section className="border-t border-line mesh-soft py-14">
        <div className="shell">
          <SectionHeading
            eyebrow="The revenue brief"
            title="One useful email a month."
            description="Payer policy changes, denial trends and practical RCM tactics — written for practice leaders, not billing software vendors."
          />
          <div className="mt-6 max-w-xl rounded-2xl border border-transparent mesh-dark p-6 text-on-dark">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-mint/70">Subscribe</p>
            <p className="mt-2 text-[0.9rem] text-on-dark/70">Join practice managers and physician owners reading the brief.</p>
            <div className="mt-4">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="Reading is useful. A baseline is better."
        description="Explore practical revenue-cycle guidance, then request a conversation if you want to discuss how it relates to your practice."
      />
    </>
  );
}
