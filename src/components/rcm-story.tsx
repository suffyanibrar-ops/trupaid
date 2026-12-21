"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useReducedMotionPref } from "@/components/preferences";
import { TextScramble } from "@/components/motion";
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
  const root = React.useRef<HTMLElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const reducedOs = useReducedMotion();
  const reducedPref = useReducedMotionPref();
  const reduced = reducedOs || reducedPref;

  React.useEffect(() => {
    const node = root.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const activeEntry = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (activeEntry) setActive(Number((activeEntry.target as HTMLElement).dataset.chapterIndex ?? 0));
    }, { threshold: [0.35, 0.6, 0.8] });
    node.querySelectorAll<HTMLElement>("[data-rcm-chapter]").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !window.matchMedia("(pointer: fine)").matches || reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  React.useEffect(() => {
    if (reduced || !root.current || !track.current) return;
    let context: { revert: () => void } | undefined;
    let media: { add: (conditions: string, callback: () => void) => unknown; revert: () => void } | undefined;
    let cancelled = false;
    void (async () => {
      const [gsapModule, scrollModule] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !root.current || !track.current) return;
      const gsap = gsapModule.gsap ?? gsapModule.default;
      const ScrollTrigger = scrollModule.ScrollTrigger ?? scrollModule.default;
      gsap.registerPlugin(ScrollTrigger);
      context = gsap.context(() => {
        media = gsap.matchMedia();
        media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
          const node = track.current;
          if (!node) return;
          const cards = gsap.utils.toArray<HTMLElement>("[data-rcm-chapter]", node);
          const distance = () => Math.max(0, node.scrollWidth - window.innerWidth + 64);
          gsap.to(node, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top+=72",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const next = Math.min(chapters.length - 1, Math.floor(self.progress * chapters.length));
                setActive((current) => current === next ? current : next);
              },
            },
          });
          cards.forEach((card, index) => {
            gsap.fromTo(card.querySelector("[data-chapter-content]"), { y: 22, autoAlpha: 0.6 }, {
              y: 0,
              autoAlpha: 1,
              duration: 0.45,
              ease: "power3.out",
              scrollTrigger: { trigger: card, containerAnimation: gsap.getTweensOf(node)[0], start: "left 72%", end: "left 38%", toggleActions: "play none none reverse" },
            });
            card.dataset.chapterIndex = String(index);
          });
        });
      }, root);
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelled = true;
      media?.revert();
      context?.revert();
    };
  }, [reduced]);

  return (
    <section ref={root} onPointerMove={onPointerMove} aria-labelledby="rcm-story-title" className="rcm-story relative overflow-hidden border-y border-line bg-cream py-16 sm:py-20 lg:min-h-[84vh] lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: "radial-gradient(360px circle at var(--spot-x, 55%) var(--spot-y, 38%), rgba(16,96,74,.10), transparent 70%)" }} />
      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-evergreen"><TextScramble text="A connected revenue cycle" /></p>
            <h2 id="rcm-story-title" className="mt-3 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.04em] text-heading sm:text-[2.8rem]">A claim has a next step at every stage.</h2>
            <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted">Follow the work from eligibility through reporting. On larger screens, scroll to move through the chapters; smaller screens use a straightforward vertical sequence.</p>
          </div>
          <Link href="/how-it-works" className="link-underline mb-1 text-sm">Explore the process <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-8 flex items-center gap-3" aria-hidden="true">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sage">
            <motion.div className="h-full origin-left rounded-full bg-evergreen" animate={{ scaleX: (active + 1) / chapters.length }} transition={{ duration: reduced ? 0 : 0.25 }} />
          </div>
          <span className="num text-xs font-semibold text-faint">{String(active + 1).padStart(2, "0")} / 08</span>
        </div>
        <p className="sr-only" aria-live="polite">Stage {active + 1} of {chapters.length}: {chapters[active].title}</p>
      </div>
      <div ref={track} className="rcm-story-track mt-7 grid gap-4 px-5 sm:px-8 lg:flex lg:w-max lg:gap-5 lg:px-10">
        {chapters.map((chapter, index) => (
          <article key={chapter.title} data-rcm-chapter className={`rcm-story-card relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-3xl border p-6 transition-colors duration-300 sm:p-8 lg:min-h-[370px] lg:w-[min(68vw,820px)] lg:shrink-0 ${active === index ? "border-evergreen/40 bg-paper shadow-lift" : "border-line bg-paper/75"}`}>
            <div data-chapter-content>
              <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-evergreen">Stage {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-5 font-display text-[1.8rem] font-semibold tracking-[-0.04em] text-heading sm:text-[2.4rem]">{chapter.title}</h3>
              <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-muted">{chapter.copy}</p>
            </div>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
              <div><p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">Operational focus</p><p className="mt-1 text-sm font-semibold text-heading">{chapter.focus}</p></div>
              <Link href={chapter.href} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-heading transition-colors hover:border-evergreen hover:text-evergreen focus-visible:outline focus-visible:outline-2 focus-visible:outline-evergreen">Related service <ArrowRight className="size-4" /></Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
