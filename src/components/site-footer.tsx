import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Icon, IconBadge } from "@/components/icon";
import { Logo } from "@/components/sections";
import { company, services } from "@/lib/content";

const companyLinks = [
  { label: "About TruPaid", href: "/about", icon: "Briefcase" },
  { label: "Why TruPaid", href: "/why-trupaid", icon: "Target" },
  { label: "How it works", href: "/how-it-works", icon: "Workflow" },
  { label: "Specialties", href: "/specialties", icon: "HeartPulse" },
  { label: "Case studies", href: "/case-studies", icon: "ChartPie" },
  { label: "Integrations", href: "/integrations", icon: "Plug" },
  { label: "Security & HIPAA", href: "/security", icon: "LockKeyhole" },
  { label: "Locations", href: "/locations", icon: "MapPin" },
];

const resourceLinks = [
  { label: "Insights & blog", href: "/blog", icon: "Newspaper" },
  { label: "Medical billing guides", href: "/guides", icon: "BookOpen" },
  { label: "Provider resources", href: "/provider-resources", icon: "FileText" },
  { label: "FAQ", href: "/faq", icon: "MessageCircleQuestion" },
  { label: "ROI calculator", href: "/roi-calculator", icon: "Calculator" },
  { label: "Patient helpdesk", href: "/patient-helpdesk", icon: "Headset" },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "HIPAA Privacy", href: "/hipaa-privacy" },
  { label: "Accessibility Statement", href: "/accessibility-statement" },
];

/** Column heading with a small icon so the footer scans like the rest of the site. */
function ColumnHeading({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-on-dark/65">
      <Icon name={icon} className="size-3.5 text-mint/70" />
      {children}
    </h3>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink text-on-dark">
      <div aria-hidden className="absolute inset-0 dot-grid opacity-[0.16]" />
      <div aria-hidden className="pointer-events-none absolute -left-24 top-0 size-[28rem] rounded-full bg-emerald/10 blur-[110px]" />

      <div className="shell relative">
        {/* ── Link columns ─────────────────────────────────────────────── */}
        <div className="grid gap-10 border-b border-white/10 py-14 lg:grid-cols-[1.25fr_1fr_0.8fr_0.85fr_1fr] lg:gap-8">
          {/* Brand */}
          <div>
            <Logo invert />
            <p className="mt-5 max-w-xs text-[0.88rem] leading-relaxed text-on-dark/70">
              Your accountable partner for medical billing, coding, credentialing and revenue cycle
              management.
            </p>

            <div className="mt-6 space-y-2.5 text-[0.83rem]">
              <a
                href={`tel:${company.phoneHref}`}
                className="flex items-center gap-2.5 text-on-dark/75 transition-colors hover:text-mint"
              >
                <Icon name="Phone" className="size-3.5 text-mint/70" />
                <span className="num">{company.phone}</span>
              </a>
              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-2.5 text-on-dark/75 transition-colors hover:text-mint"
              >
                <Icon name="Mail" className="size-3.5 text-mint/70" />
                {company.email}
              </a>
              <p className="flex items-start gap-2.5 text-on-dark/65">
                <Icon name="MapPin" className="mt-0.5 size-3.5 shrink-0 text-mint/70" />
                <span>
                  {company.address.line1}, {company.address.city}, {company.address.state}{" "}
                  {company.address.zip}
                </span>
              </p>
            </div>

            {/* Trust indicators */}
            <div className="mt-5 flex flex-wrap gap-2">
              {["BAA before PHI access", "Scoped system access", "Terms confirmed in writing"].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-2.5 py-1 text-[0.68rem] font-medium text-on-dark/70"
                >
                  <ShieldCheck aria-hidden className="size-3 text-mint/70" />
                  {item}
                </span>
              ))}
            </div>

            {company.socials.length > 0 ? <div className="mt-5 flex flex-wrap gap-2">
              {company.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-1.5 text-[0.7rem] font-semibold text-on-dark/65 transition-colors hover:border-mint/40 hover:text-mint"
                >
                  {social.label} <ArrowUpRight aria-hidden className="size-3" />
                </a>
              ))}
            </div> : null}
          </div>

          {/* Services — all 11 with icons */}
          <div>
            <ColumnHeading icon="ReceiptText">Services</ColumnHeading>
            <ul className="mt-4 space-y-1">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex items-center gap-2.5 rounded-lg py-1.5 text-[0.83rem] text-on-dark/70 transition-colors hover:text-mint"
                  >
                    <Icon name={service.icon} className="size-3.5 shrink-0 text-mint/60 transition-colors group-hover:text-mint" />
                    {service.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <ColumnHeading icon="Building2">Company</ColumnHeading>
            <ul className="mt-4 space-y-1">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-2.5 rounded-lg py-1.5 text-[0.83rem] text-on-dark/70 transition-colors hover:text-mint"
                  >
                    <Icon name={link.icon} className="size-3.5 shrink-0 text-mint/60 transition-colors group-hover:text-mint" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <ColumnHeading icon="BookOpen">Resources</ColumnHeading>
            <ul className="mt-4 space-y-1">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-2.5 rounded-lg py-1.5 text-[0.83rem] text-on-dark/70 transition-colors hover:text-mint"
                  >
                    <Icon name={link.icon} className="size-3.5 shrink-0 text-mint/60 transition-colors group-hover:text-mint" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + newsletter */}
          <div>
            <ColumnHeading icon="Send">Contact</ColumnHeading>
            <div className="mt-4 space-y-2">
              <a
                href={`tel:${company.phoneHref}`}
                className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2.5 transition-colors hover:border-mint/40"
              >
                <IconBadge name="Phone" size="sm" tone="soft" className="!bg-white/10 !text-mint" />
                <span>
                  <span className="block text-[0.62rem] uppercase tracking-[0.12em] text-on-dark/60">Call us</span>
                  <span className="num block text-[0.84rem] font-semibold text-on-dark">{company.phone}</span>
                </span>
              </a>
              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2.5 transition-colors hover:border-mint/40"
              >
                <IconBadge name="Mail" size="sm" tone="soft" className="!bg-white/10 !text-mint" />
                <span className="min-w-0">
                  <span className="block text-[0.62rem] uppercase tracking-[0.12em] text-on-dark/60">Email</span>
                  <span className="block truncate text-[0.84rem] font-semibold text-on-dark">{company.email}</span>
                </span>
              </a>
            </div>

            <Link
              href="/request-billing-review"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-4 py-2.5 text-[0.82rem] font-bold text-deep-navy transition-colors hover:bg-brand-orange-hover"
            >
              Request a Billing Review
            </Link>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-mint/80">Useful next step</p>
              <p className="mt-2 text-[0.86rem] font-semibold text-on-dark">Explore practical billing guidance</p>
              <p className="mt-1 text-[0.76rem] leading-relaxed text-on-dark/65">
                Browse our guides and resources—no signup required.
              </p>
              <Link
                href="/guides"
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[0.78rem] font-bold text-mint underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
              >
                Browse provider guides <ArrowUpRight aria-hidden className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── Oversized brand wordmark ─────────────────────────────────── */}
        <div className="relative select-none border-b border-white/10 py-8 sm:py-10" aria-hidden>
          <p className="footer-wordmark text-center font-display">TRUPAID</p>
        </div>

        {/* ── Legal strip ──────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 py-6 text-[0.74rem] text-on-dark/65 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {company.legalName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-mint">
                {link.label}
              </Link>
            ))}
            <Link href="/sitemap" className="transition-colors hover:text-mint">
              Sitemap
            </Link>
          </div>
        </div>
        <p className="pb-20 text-[0.66rem] leading-relaxed text-on-dark/60 md:pb-8">
          TruPaid Billing provides medical billing and revenue cycle management services to healthcare
          providers. Performance figures shown on this site are illustrative samples and are not a
          guarantee of results. This website is not medical advice. If you are a patient, please use our
          patient helpdesk for billing questions.
        </p>
      </div>
    </footer>
  );
}
