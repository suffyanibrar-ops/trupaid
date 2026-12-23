"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Icon, IconBadge, serviceIcon } from "@/components/icon";
import { Logo } from "@/components/brand-logo";
import { AccessibilityPanel, ThemeToggle, usePreferences } from "@/components/preferences";
import { Button } from "@/components/ui/button";
import { company, getPrimaryNav } from "@/lib/content";
import { specialtyIcon } from "@/lib/specialty-icons";
import { cn } from "@/lib/utils";

/** Icons for non-service menu groups, so every mega menu reads the same way. */
const groupIcons: Record<string, string[]> = {
  "Why TruPaid": ["Briefcase", "Workflow", "Target", "GitBranch", "LockKeyhole", "Plug", "ChartPie", "Calculator"],
  Resources: ["ListChecks", "Newspaper", "BookOpen", "FileText", "MessageCircleQuestion", "Calculator", "Headset"],
};

/** One-line menu blurbs for the 11 services (shorter than the page summaries). */
const serviceBlurbs: Record<string, string> = {
  "medical-billing-rcm": "End-to-end claims, payments and A/R",
  "credentialing-enrollment": "Payer enrollment and provider credentialing",
  "medical-coding": "Specialty-specific coding and documentation review",
  "charge-payment-posting": "Daily posting, reconciliation and underpayment review",
  "ar-follow-up": "Aging claims worked by age, payer and value",
  "financial-reporting": "Clean claims, A/R and denial trends explained",
  "patient-helpdesk": "Statements, payments and patient questions",
  "denial-management-appeals": "Triage, reason analysis and payer-specific follow-through",
  "ar-management": "A/R recovery and follow-up ownership",
  "eligibility-verification": "Coverage and benefits checked before the visit",
  "prior-authorization": "Auth tracking by unit and expiry date",
};

/** Which menu groups get the wide, icon-led mega layout. */
const MEGA_GROUPS = new Set(["Services", "Specialties", "Why TruPaid", "Resources"]);

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme } = usePreferences();
  const invertLogo = resolvedTheme === "dark";
  const primaryNav = React.useMemo(() => getPrimaryNav(), []);
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);
  const [mobileSection, setMobileSection] = React.useState<string | null>(null);
  const [clock, setClock] = React.useState("");

  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuButtonRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const navRef = React.useRef<HTMLDivElement>(null);
  const mobileTriggerRef = React.useRef<HTMLButtonElement>(null);
  const mobileCloseRef = React.useRef<HTMLButtonElement>(null);
  const mobilePanelRef = React.useRef<HTMLDivElement>(null);
  const mobileWasOpenRef = React.useRef(false);

  React.useEffect(() => {
    const tick = () => {
      setClock(
        new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone: "America/New_York",
          hour12: true,
        }).format(new Date()),
      );
    };
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);

  /* Hover intent: open immediately, close on a short delay so the pointer can
     cross from the trigger into the panel without the menu snapping shut. */
  const cancelClose = React.useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openNow = React.useCallback(
    (label: string) => {
      cancelClose();
      setOpenMenu(label);
    },
    [cancelClose],
  );

  const closeSoon = React.useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 240);
  }, [cancelClose]);

  const closeMobile = React.useCallback(() => {
    setMobileOpen(false);
    setMobileSection(null);
  }, []);

  React.useEffect(() => cancelClose, [cancelClose]);

  /* Escape closes and returns focus to the trigger; clicking outside closes. */
  React.useEffect(() => {
    if (!openMenu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const label = openMenu;
      setOpenMenu(null);
      menuButtonRefs.current[label]?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current?.contains(event.target as Node)) return;
      setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    if (!mobileOpen) {
      if (mobileWasOpenRef.current) {
        mobileWasOpenRef.current = false;
        mobileTriggerRef.current?.focus();
      }
      return () => { document.body.style.overflow = ""; };
    }

    mobileWasOpenRef.current = true;
    mobileCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobile();
        return;
      }
      if (event.key !== "Tab" || !mobilePanelRef.current) return;
      const focusable = [...mobilePanelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, closeMobile]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const childMeta = (group: string, index: number, href: string) => {
    if (group === "Services") {
      const slug = href.replace("/services/", "");
      return {
        icon: serviceIcon(slug),
        blurb: serviceBlurbs[slug] ?? "",
      };
    }
    if (group === "Specialties") {
      const slug = href.replace("/specialties/", "");
      return { icon: specialtyIcon(slug), blurb: "" };
    }
    const icons = groupIcons[group] ?? [];
    return { icon: icons[index] ?? "Sparkles", blurb: "" };
  };

  return (
    <>
      {/* Floating glass navigation. Sits in flow so it never overlaps page content;
          becomes more opaque and gains a shadow once the page scrolls. */}
      <div
        ref={navRef}
        className={cn(
          "sticky top-0 z-[60] px-3 pt-3 transition-[padding] duration-300 sm:px-4",
          scrolled ? "pb-1.5" : "pb-3",
        )}
      >
        <div
          className={cn(
            "glass-header mx-auto max-w-[84rem] transition-all duration-300",
            scrolled ? "is-scrolled shadow-[0_18px_40px_-28px_rgba(6,25,20,0.55)]" : "shadow-none",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between gap-3 px-3 transition-all duration-300 sm:px-4",
              scrolled ? "h-14" : "h-16 sm:h-[4.25rem]",
            )}
          >
            <Link href="/" aria-label="TruPaid Billing home" className="group flex shrink-0 items-center gap-2.5">
              <Logo invert={invertLogo} className="h-8 w-auto transition-transform duration-500 group-hover:scale-[1.02] sm:h-9" />
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
              {primaryNav.map((item) => {
                const active = isActive(item.href);
                if (item.children) {
                  const open = openMenu === item.label;
                  const mega = MEGA_GROUPS.has(item.label);
                  const columns =
                    item.label === "Services"
                      ? "sm:grid-cols-2 lg:grid-cols-3"
                      : item.children.length > 6
                        ? "sm:grid-cols-2"
                        : "grid-cols-1";
                  return (
                    <div
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => openNow(item.label)}
                      onMouseLeave={closeSoon}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenu(null);
                      }}
                    >
                      <button
                        ref={(element) => {
                          menuButtonRefs.current[item.label] = element;
                        }}
                        type="button"
                        aria-expanded={open}
                        aria-haspopup="true"
                        aria-controls={`menu-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                        onClick={() => (open ? setOpenMenu(null) : openNow(item.label))}
                        className={cn(
                          "flex items-center gap-1 rounded-full px-2 py-2 text-[0.8rem] font-semibold transition-colors xl:px-3 xl:text-[0.84rem]",
                          active || open ? "text-accent" : "text-heading/75 hover:text-accent",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          aria-hidden
                          className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")}
                        />
                      </button>

                      <motion.div
                        initial={false}
                        animate={{ opacity: open ? 1 : 0, y: open ? 0 : 6 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          visibility: open ? "visible" : "hidden",
                          pointerEvents: open ? "auto" : "none",
                        }}
                            /* top-full + pt-2 keeps a continuous hover area between the
                               trigger and the panel, so the pointer cannot fall into a gap. */
                        className={cn(
                          "absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2",
                          item.label === "Services" && "w-[680px]",
                          item.label === "Specialties" && "w-[520px]",
                          item.label === "Why TruPaid" && "w-[460px]",
                          item.label === "Resources" && "w-[420px]",
                        )}
                      >
                            <div
                              id={`menu-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                              className="overflow-hidden rounded-2xl border border-line bg-paper p-3 shadow-lift"
                            >
                              {mega ? (
                                <div className="mb-2 flex items-baseline justify-between gap-3 px-2 pb-2">
                                  <div>
                                    <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-accent">
                                      {item.label === "Services" ? "Our services" : item.label}
                                    </p>
                                    {item.label === "Services" ? (
                                      <p className="mt-0.5 text-[0.74rem] text-faint">
                                        Complete revenue cycle support, delivered by one accountable team.
                                      </p>
                                    ) : null}
                                  </div>
                                </div>
                              ) : null}

                              <motion.ul
                                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035, delayChildren: 0.045 } } }}
                                initial="hidden"
                                animate={open ? "show" : "hidden"}
                                className={cn("grid gap-0.5", columns)}
                              >
                                {item.children.map((child, index) => {
                                  const meta = childMeta(item.label, index, child.href);
                                  return (
                                    <motion.li key={child.href} variants={{ hidden: { opacity: 0, y: 5 }, show: { opacity: 1, y: 0, transition: { duration: 0.16 } } }}>
                                      <Link
                                        href={child.href}
                                        onClick={() => setOpenMenu(null)}
                                        className="group flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-sage/70 focus-visible:bg-sage/70"
                                      >
                                        <IconBadge name={meta.icon} size="sm" tone="mint" className="mt-0.5" />
                                        <span className="min-w-0 flex-1">
                                          <span className="flex items-center gap-1 text-[0.83rem] font-semibold leading-snug text-heading transition-colors group-hover:text-accent">
                                            {child.label}
                                            <ArrowRight
                                              aria-hidden
                                              className="size-3 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                                            />
                                          </span>
                                          {meta.blurb ? (
                                            <span className="mt-0.5 block text-[0.72rem] leading-snug text-faint">
                                              {meta.blurb}
                                            </span>
                                          ) : null}
                                        </span>
                                      </Link>
                                    </motion.li>
                                  );
                                })}
                              </motion.ul>

                              <div className="mt-2 flex items-center justify-between gap-3 border-t border-line px-2 pt-2.5">
                                <Link
                                  href={item.href}
                                  onClick={() => setOpenMenu(null)}
                                  className="inline-flex items-center gap-1.5 text-[0.76rem] font-bold text-accent transition-colors hover:text-evergreen"
                                >
                                  {item.label === "Services" ? "Explore all services" : `All ${item.label.toLowerCase()}`}
                                  <ArrowRight aria-hidden className="size-3.5" />
                                </Link>
                                {item.promo ? (
                                  <Link
                                    href={item.promo.href}
                                    onClick={() => setOpenMenu(null)}
                                    className="rounded-full bg-sage px-3 py-1.5 text-[0.72rem] font-bold text-pine transition-colors hover:bg-mint"
                                  >
                                    {item.promo.label}
                                  </Link>
                                ) : null}
                              </div>
                            </div>
                      </motion.div>
                    </div>
                  );
                }
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-2 py-2 text-[0.8rem] font-semibold transition-colors after:absolute after:bottom-1 after:left-3 after:right-3 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-accent/60 after:transition-transform after:duration-300 hover:after:scale-x-100 xl:px-3 xl:text-[0.84rem]",
                      item.href === "/" && "hidden xl:inline-flex",
                      active ? "text-accent after:scale-x-100" : "text-heading/75 hover:text-accent",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <a
                href={`tel:${company.phoneHref}`}
                className="hidden items-center gap-2 rounded-full border border-line px-3 py-2 text-[0.8rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:text-accent 2xl:flex"
              >
                <Phone aria-hidden className="size-3.5" />
                <span className="num">{company.phone}</span>
              </a>
              {/* From xl the theme has its own quick toggle; between lg and xl the
                  settings panel carries theme, motion and text size. */}
              <div className="hidden items-center gap-1 lg:flex xl:gap-1.5">
                <span className="hidden xl:inline-flex">
                  <ThemeToggle />
                </span>
                <AccessibilityPanel />
              </div>
              <Button asChild size="md" className="hidden px-4 sm:inline-flex xl:px-5">
                <Link href="/request-billing-review">
                  Request a Billing Review <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Button>
              <button
                ref={mobileTriggerRef}
                type="button"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                className="grid size-10 place-items-center rounded-full border border-line text-heading transition-colors hover:border-evergreen/40 lg:hidden"
              >
                <Menu aria-hidden className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] lg:hidden"
          >
            <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={closeMobile} />
            <motion.div
              ref={mobilePanelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-cream shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                  <Logo invert={invertLogo} className="h-8 w-auto" />
                </Link>
                <button
                  ref={mobileCloseRef}
                  type="button"
                  aria-label="Close menu"
                  onClick={closeMobile}
                  className="grid size-9 place-items-center rounded-full border border-line text-heading"
                >
                  <X aria-hidden className="size-4.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5" onClick={closeMobile}>
                <nav aria-label="Mobile navigation" className="space-y-1">
                  {primaryNav.map((item) => {
                    if (item.children) {
                      const open = mobileSection === item.label;
                      return (
                        <div key={item.label} className="rounded-xl">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setMobileSection(open ? null : item.label);
                            }}
                            aria-expanded={open}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[0.95rem] font-semibold text-heading hover:bg-sage"
                          >
                            {item.label}
                            <ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
                          </button>
                          <AnimatePresence initial={false}>
                            {open ? (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="ml-3 space-y-0.5 border-l border-line pb-2 pl-3">
                                  {item.children.map((child, index) => {
                                    const meta = childMeta(item.label, index, child.href);
                                    return (
                                      <Link
                                        key={child.href}
                                        href={child.href}
                                        className="flex items-start gap-2.5 rounded-lg px-2 py-2 text-[0.85rem] font-medium text-muted hover:bg-sage"
                                      >
                                        <IconBadge name={meta.icon} size="sm" tone="soft" className="mt-0.5" />
                                        <span className="min-w-0 flex-1">
                                          <span className="block font-semibold text-heading">{child.label}</span>
                                          {meta.blurb ? (
                                            <span className="mt-0.5 block text-[0.7rem] text-faint">{meta.blurb}</span>
                                          ) : null}
                                        </span>
                                      </Link>
                                    );
                                  })}
                                  <Link
                                    href={item.href}
                                    className="flex items-center gap-1.5 px-2 py-2 text-[0.8rem] font-bold text-accent"
                                  >
                                    {item.label === "Services" ? "Explore all services" : `All ${item.label.toLowerCase()}`}
                                    <ArrowRight aria-hidden className="size-3.5" />
                                  </Link>
                                </div>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                          "block rounded-xl px-3 py-3 text-[0.95rem] font-semibold hover:bg-sage",
                          isActive(item.href) ? "text-accent" : "text-heading",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/patient-helpdesk"
                    className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-3 text-[0.92rem] font-semibold text-heading hover:bg-sage"
                  >
                    <span className="flex items-center gap-2.5">
                      <IconBadge name="Headset" size="sm" tone="soft" />
                      Patient helpdesk
                    </span>
                    <ArrowRight aria-hidden className="size-3.5 text-faint" />
                  </Link>
                </nav>
              </div>

              <div className="space-y-2 border-t border-line p-5">
                <Button asChild className="w-full">
                  <Link href="/request-billing-review">
                    Request a Billing Review <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </Button>
                <a
                  href={`tel:${company.phoneHref}`}
                  className="flex h-11 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold text-heading"
                >
                  <Phone aria-hidden className="size-4" /> {company.phone}
                </a>
                <div className="flex items-center justify-between gap-2 rounded-full border border-line px-3 py-2">
                  <span className="text-[0.76rem] font-semibold text-heading">Accessibility</span>
                  <div className="flex items-center gap-1.5">
                    <ThemeToggle />
                    <AccessibilityPanel />
                  </div>
                </div>
                <p className="pt-1 text-center text-[0.7rem] text-faint">{company.hours}</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/** Re-exported so icon consumers keep a single import site. */
export { Icon };
