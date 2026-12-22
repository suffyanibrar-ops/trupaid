import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/sections";
import { EditorialVisual } from "@/components/editorial-visual";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/content";

export type LegalSection = { heading: string; body: string[]; list?: string[] };

export function LegalPage({
  eyebrow,
  title,
  description,
  updated,
  sections,
  path,
  visual,
}: {
  eyebrow: string;
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
  path: string;
  visual: { src: string; alt: string; eyebrow: string; title: string; description: string };
}) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumbs={[{ label: eyebrow, href: path }]}
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald" />
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-faint">Document info</p>
            </div>
            <p className="mt-3 text-[0.82rem] text-muted">
              Last updated: <span className="font-semibold text-heading">{updated}</span>
            </p>
            <p className="mt-1 text-[0.8rem] leading-relaxed text-faint">
              Questions about this policy? Email{" "}
              <a href={`mailto:${company.email}`} className="text-evergreen hover:underline">
                {company.email}
              </a>
              .
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm" variant="secondary">
                <Link href="/privacy-policy">Privacy</Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link href="/terms-of-service">Terms</Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link href="/hipaa-privacy">HIPAA</Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link href="/accessibility-statement">Accessibility</Link>
              </Button>
            </div>
          </div>
        }
      />
      <section className="section pb-0 pt-4">
        <div className="shell"><EditorialVisual {...visual} /></div>
      </section>
      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[0.28fr_0.72fr] lg:items-start">
          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-faint">On this page</p>
            <nav className="mt-3 space-y-1" aria-label="Document sections">
              {sections.map((section, index) => (
                <a
                  key={section.heading}
                  href={`#section-${index}`}
                  className="block rounded-lg px-2 py-1.5 text-[0.8rem] text-muted transition-colors hover:bg-sage hover:text-evergreen"
                >
                  {section.heading}
                </a>
              ))}
            </nav>
          </aside>
          <div className="max-w-3xl">
            {sections.map((section, index) => (
              <div key={section.heading} id={`section-${index}`} className="scroll-mt-28 border-b border-line py-6 first:pt-0 last:border-0">
                <h2 className="font-display font-semibold text-[1.4rem] leading-tight text-heading">
                  {index + 1}. {section.heading}
                </h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className="mt-3 text-[0.93rem] leading-[1.75] text-muted">
                    {paragraph}
                  </p>
                ))}
                {section.list ? (
                  <ul className="mt-3 space-y-2">
                    {section.list.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[0.9rem] leading-relaxed text-muted">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            <div className="mt-6 rounded-2xl border border-line bg-sage/50 p-5">
              <p className="text-[0.9rem] font-semibold text-heading">Need to reach us about this policy?</p>
              <p className="mt-1 text-[0.84rem] text-muted">
                {company.legalName} · {company.address.line1}, {company.address.city}, {company.address.state}{" "}
                {company.address.zip} · {company.phone}
              </p>
              <Link href="/contact" className="link-underline mt-3 text-[0.82rem]">
                Contact our team <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
