"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useReducedMotionPref } from "@/components/preferences";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const chapters = [
  { title: "Eligibility", copy: "Confirm coverage, benefits and authorization requirements before the visit; payer and plan rules vary.", href: "/services/eligibility-verification", focus: "Coverage checked and source documented" },
  { title: "Charge Capture", copy: "Collect complete charges against the encounter and route missing details for clarification before billing.", href: "/services/charge-payment-posting", focus: "Complete charge information" },
  { title: "Coding", copy: "Review documentation, code selection and payer edits against current guidance and the practice's workflow.", href: "/services/medical-coding", focus: "Documentation supports the coded service" },
  { title: "Claim Submission", copy: "Validate required claim fields, submit through the agreed channel and assign rejected claims for correction.", href: "/services/medical-billing-rcm", focus: "Submission status and rejection ownership" },
  { title: "Payment Posting", copy: "Post remittance details and compare payments and adjustments with applicable fee schedules.", href: "/services/charge-payment-posting", focus: "Remittance reconciled to the account" },
  { title: "A/R Management", copy: "Work open balances by the practice's agreed priorities, recording payer contact and the next action.", href: "/services/ar-management", focus: "Aging balance has an owner and follow-up" },
  { title: "Denial Resolution", copy: "Categorize denials, review supporting records and route correction, appeal or practice direction as appropriate.", href: "/services/denial-management-appeals", focus: "Reason, next step and due date are visible" },
  { title: "Reporting", copy: "Review agreed operational measures and document decisions and follow-up with the practice.", href: "/services/financial-reporting", focus: "Shared view of trends and actions" },
];

export function RcmStory() {
  const [active, setActive] = React.useState(0);
  const reducedOs = useReducedMotion();
  const reducedPref = useReducedMotionPref();
  const reduced = reducedOs || reducedPref;

  React.useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const cards = [...document.querySelectorAll<HTMLElement>("[data-rcm-chapter]")];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(Number((visible.target as HTMLElement).dataset.chapterIndex ?? 0));
    }, { threshold: [0.35, 0.6, 0.8], rootMargin: "-12% 0px -12% 0px" });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="rcm-story-title" className="rcm-story border-y border-line bg-cream py-14 sm:py-16 lg:py-20">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-3xl">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-evergreen">A connected revenue cycle</p>
            <h2 id="rcm-story-title" className="mt-3 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.04em] text-heading sm:text-[2.6rem] lg:text-[3rem]">
              A claim has a next step at every stage.
            </h2>
            <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-muted">
              Follow the work from eligibility through reporting. Each stage stays in the page flow, with no pinned or horizontally clipped content.
            </p>
          </div>
          <Link href="/how-it-works" className="link-underline mb-1 shrink-0 text-sm">Explore the process <ArrowRight className="size-4" /></Link>
        </div>

        <div className="mt-7 flex items-center gap-3" aria-hidden="true">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sage">
            <motion.div className="h-full origin-left rounded-full bg-evergreen" animate={{ scaleX: (active + 1) / chapters.length }} transition={{ duration: reduced ? 0 : 0.25 }} />
          </div>
          <span className="num text-xs font-semibold text-faint">{String(active + 1).padStart(2, "0")} / 08</span>
        </div>
        <p className="sr-only" aria-live="polite">Stage {active + 1} of {chapters.length}: {chapters[active].title}</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {chapters.map((chapter, index) => (
            <article
              key={chapter.title}
              data-rcm-chapter
              data-chapter-index={index}
              className={`flex min-h-[260px] flex-col justify-between rounded-2xl border p-5 transition-colors duration-200 sm:p-6 ${active === index ? "border-evergreen/40 bg-paper shadow-soft" : "border-line bg-paper/75"}`}
            >
              <div>
                <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-evergreen">Stage {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-display text-[1.55rem] font-semibold leading-tight tracking-[-0.035em] text-heading">{chapter.title}</h3>
                <p className="mt-3 text-[0.88rem] leading-relaxed text-muted">{chapter.copy}</p>
              </div>
              <div className="mt-6 border-t border-line pt-4">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-faint">Operational focus</p>
                <p className="mt-1 text-[0.82rem] font-semibold leading-snug text-heading">{chapter.focus}</p>
                <Link href={chapter.href} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-[0.82rem] font-semibold text-heading transition-colors hover:border-evergreen hover:text-evergreen focus-visible:outline focus-visible:outline-2 focus-visible:outline-evergreen">
                  Related service <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
