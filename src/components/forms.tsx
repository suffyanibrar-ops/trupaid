"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/fields";
import { monthlyClaimOptions, serviceOptions, specialtyOptions } from "@/lib/content";
import { markConverted, trackEvent } from "@/lib/track";
import { cn, formatCurrency } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";

async function postJson(url: string, payload: unknown) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: response.ok, data };
  } catch {
    return { ok: false, data: { ok: false, error: "The request could not reach the server. Please check your connection and retry." } as Record<string, unknown> };
  }
}

/* ------------------------------------------------------------------ */
/* Lead form                                                           */
/* ------------------------------------------------------------------ */

const providerOptions = ["1 provider", "2–5 providers", "6–15 providers", "16–50 providers", "50+ providers"];
const billingSetupOptions = [
  "In-house biller",
  "Outside billing company",
  "Practice management software only",
  "EHR billing module",
  "Not sure",
];

export function LeadForm({
  source = "website",
  variant = "full",
  submitLabel = "Request a Billing Review",
  className,
  defaultService,
  defaultSpecialty,
  title,
  description,
  tone = "light",
  intent = "general",
}: {
  source?: string;
  variant?: "full" | "compact" | "patient";
  submitLabel?: string;
  className?: string;
  defaultService?: string;
  defaultSpecialty?: string;
  title?: string;
  description?: string;
  tone?: "light" | "dark";
  /** Which journey the form belongs to: general | billing-review | consultation | callback */
  intent?: string;
}) {
  const router = useRouter();
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [form, setForm] = React.useState({
    fullName: "",
    email: "",
    phone: "",
    practiceName: "",
    specialty: defaultSpecialty ?? "",
    service: defaultService ?? "",
    monthlyClaims: "",
    providers: "",
    currentSetup: "",
    message: "",
    website: "", // honeypot
  });

  const isDark = tone === "dark";

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const nextErrors: Record<string, string> = {};
    if (!form.fullName.trim()) nextErrors.fullName = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) nextErrors.email = "Enter a valid work email.";
    if (!form.phone.trim()) nextErrors.phone = "A phone number helps us reach you quickly.";
    if (variant !== "compact" && variant !== "patient" && !form.practiceName.trim())
      nextErrors.practiceName = "Please add your practice name.";
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors);
      return;
    }

    // Duplicate-submission guard: ignore an identical payload within 20 seconds.
    const fingerprint = `${source}|${form.email}|${form.fullName}`;
    try {
      const last = window.sessionStorage.getItem("tp_last_submit");
      const lastAt = Number(window.sessionStorage.getItem("tp_last_submit_at") ?? 0);
      if (last === fingerprint && Date.now() - lastAt < 20_000) {
        setStatus("idle");
        return;
      }
      window.sessionStorage.setItem("tp_last_submit", fingerprint);
      window.sessionStorage.setItem("tp_last_submit_at", String(Date.now()));
    } catch {
      /* sessionStorage unavailable — the loading state still guards double clicks */
    }

    setStatus("loading");
    const params = new URLSearchParams(window.location.search);
    const { ok, data } = await postJson("/api/leads", {
      ...form,
      source,
      intent,
      variant,
      service: form.service || defaultService || "Not sure yet",
      landingPage: window.location.pathname,
      utmSource: params.get("utm_source") ?? undefined,
      utmMedium: params.get("utm_medium") ?? undefined,
      utmCampaign: params.get("utm_campaign") ?? undefined,
    });

    if (!ok || data.ok !== true || !data.id) {
      try {
        if (window.sessionStorage.getItem("tp_last_submit") === fingerprint) {
          window.sessionStorage.removeItem("tp_last_submit");
          window.sessionStorage.removeItem("tp_last_submit_at");
        }
      } catch {
        /* ignore */
      }
      setStatus("error");
      setError(typeof data.error === "string" ? data.error : "We could not confirm that your request was saved. Please retry or contact us directly.");
      return;
    }
    setStatus("success");
    markConverted();
    trackEvent("consultation_cta_clicked", source);

    // High-intent journeys continue to a dedicated confirmation page so the
    // conversion has its own measurable URL.
    if (intent === "billing-review" || intent === "consultation") {
      router.push(`/thank-you?intent=${intent}`);
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex min-h-[320px] flex-col items-start justify-center gap-4 rounded-2xl border p-8",
          isDark ? "border-white/15 bg-white/[0.04] text-on-dark" : "border-line bg-paper text-heading",
          className,
        )}
      >
        <span className={cn("grid size-12 place-items-center rounded-full", isDark ? "bg-mint text-pine" : "bg-mint text-evergreen")}>
          <CheckCircle2 className="size-6" />
        </span>
        <h3 className={cn("text-2xl font-semibold tracking-tight", isDark ? "text-on-dark" : "text-heading")}>
          Request received — thank you.
        </h3>
        <p className={cn("max-w-sm text-sm leading-relaxed", isDark ? "text-on-dark/70" : "text-muted")}>
          The TruPaid team can review your request and follow up using the contact information you provided.
          Please do not email or submit patient information through this form. For urgent matters, call{" "}
          <a className="font-semibold underline underline-offset-2" href="tel:+14753477370">
            +1 (475) 347-7370
          </a>
          .
        </p>
        <Button variant="secondary" onClick={() => setStatus("idle")} className="mt-1">
          Submit another request
        </Button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        "rounded-2xl border p-6 sm:p-7",
        isDark ? "border-white/12 bg-white/[0.04] backdrop-blur" : "border-line bg-paper shadow-soft",
        className,
      )}
      noValidate
    >
      {title ? (
        <div className="mb-5">
          <h2 className={cn("text-xl font-semibold tracking-tight", isDark ? "text-on-dark" : "text-heading")}>{title}</h2>
          {description ? (
            <p className={cn("mt-1.5 text-sm leading-relaxed", isDark ? "text-on-dark/65" : "text-muted")}>{description}</p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={variant === "patient" ? "sm:col-span-2" : ""}>
          <Label htmlFor={`${source}-name`} className={isDark ? "text-on-dark/60" : undefined}>
            Full name *
          </Label>
          <Input
            id={`${source}-name`}
            name="fullName"
            autoComplete="name"
            placeholder={variant === "patient" ? "Your name" : "Dr. Alex Morgan"}
            value={form.fullName}
            onChange={(event) => update("fullName", event.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? `${source}-name-error` : undefined}
          />
          <FieldError id={`${source}-name-error`}>{fieldErrors.fullName}</FieldError>
        </div>
        <div>
          <Label htmlFor={`${source}-email`} className={isDark ? "text-on-dark/60" : undefined}>
            Email *
          </Label>
          <Input
            id={`${source}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@practice.com"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? `${source}-email-error` : undefined}
          />
          <FieldError id={`${source}-email-error`}>{fieldErrors.email}</FieldError>
        </div>
        <div>
          <Label htmlFor={`${source}-phone`} className={isDark ? "text-on-dark/60" : undefined}>
            Phone *
          </Label>
          <Input
            id={`${source}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="(555) 123-4567"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? `${source}-phone-error` : undefined}
          />
          <FieldError id={`${source}-phone-error`}>{fieldErrors.phone}</FieldError>
        </div>

        {variant !== "patient" ? (
          <div>
            <Label htmlFor={`${source}-practice`} className={isDark ? "text-on-dark/60" : undefined}>
              Practice / organization {variant === "compact" ? "" : "*"}
            </Label>
            <Input
              id={`${source}-practice`}
              name="practiceName"
              autoComplete="organization"
              placeholder="Riverside Family Medicine"
              value={form.practiceName}
              onChange={(event) => update("practiceName", event.target.value)}
            />
            <FieldError>{fieldErrors.practiceName}</FieldError>
          </div>
        ) : null}

        {variant !== "patient" ? (
          <div>
            <Label htmlFor={`${source}-specialty`} className={isDark ? "text-on-dark/60" : undefined}>
              Specialty
            </Label>
            <Select
              id={`${source}-specialty`}
              name="specialty"
              required
              value={form.specialty}
              onChange={(event) => update("specialty", event.target.value)}
            >
              <option value="" disabled>Select specialty</option>
              {specialtyOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        {variant !== "patient" ? (
          <div>
            <Label htmlFor={`${source}-service`} className={isDark ? "text-on-dark/60" : undefined}>
              Service of interest
            </Label>
            <Select
              id={`${source}-service`}
              name="service"
              value={form.service}
              onChange={(event) => update("service", event.target.value)}
            >
              <option value="">Select a service</option>
              {serviceOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        {variant === "full" ? (
          <div>
            <Label htmlFor={`${source}-claims`} className={isDark ? "text-on-dark/60" : undefined}>
              Monthly claim volume
            </Label>
            <Select
              id={`${source}-claims`}
              name="monthlyClaims"
              value={form.monthlyClaims}
              onChange={(event) => update("monthlyClaims", event.target.value)}
            >
              <option value="">Select volume</option>
              {monthlyClaimOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        {variant === "full" ? (
          <div>
            <Label htmlFor={`${source}-providers`} className={isDark ? "text-on-dark/60" : undefined}>
              Number of providers
            </Label>
            <Select
              id={`${source}-providers`}
              name="providers"
              value={form.providers}
              onChange={(event) => update("providers", event.target.value)}
            >
              <option value="">Select</option>
              {providerOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        {variant === "full" ? (
          <div>
            <Label htmlFor={`${source}-setup`} className={isDark ? "text-on-dark/60" : undefined}>
              Current billing setup
            </Label>
            <Select
              id={`${source}-setup`}
              name="currentSetup"
              value={form.currentSetup}
              onChange={(event) => update("currentSetup", event.target.value)}
            >
              <option value="">Select</option>
              {billingSetupOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        {variant !== "patient" ? (
          <div className="sm:col-span-2">
            <Label htmlFor={`${source}-message`} className={isDark ? "text-on-dark/60" : undefined}>
              What would you like us to review?
            </Label>
            <Textarea
              id={`${source}-message`}
              name="message"
              placeholder="Biggest billing challenges, payers, EHR, current A/R, or anything specific you'd like covered."
              maxLength={4000}
              aria-describedby={`${source}-message-guidance`}
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
            />
            <p id={`${source}-message-guidance`} className="mt-1.5 text-xs text-muted">Do not include patient names, dates of birth, account details, or other patient health information.</p>
          </div>
        ) : null}
      </div>

      {/* honeypot */}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label htmlFor={`${source}-website`}>Website</label>
        <input
          id={`${source}-website`}
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => update("website", event.target.value)}
        />
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <Button type="submit" size="lg" disabled={status === "loading"} className="w-full">
          {status === "loading" ? (
            <>
              <Loader2 className="size-4 animate-spin" /> {variant === "patient" ? "Submitting request…" : "Sending request…"}
            </>
          ) : (
            <>
              {submitLabel} <ArrowRight className="size-4" />
            </>
          )}
        </Button>
        <p className={cn("flex items-start gap-1.5 text-[0.72rem] leading-relaxed", isDark ? "text-on-dark/65" : "text-faint")}>
          <Lock className="mt-0.5 size-3 shrink-0" />
          {variant === "patient"
            ? "Share contact details only. Do not include patient, insurance, statement, account or medical information. This callback request does not provide account access or create a provider-patient relationship."
            : "Do not include patient names, dates of birth, claim details or other health information. This public form is not an approved channel for patient or claim records; discuss scope and secure transfer before any data exchange."}
        </p>
        <FieldError>{error}</FieldError>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Newsletter                                                          */
/* ------------------------------------------------------------------ */

export function NewsletterForm() {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<Status>("idle");
  const [message, setMessage] = React.useState("");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }
    setStatus("loading");
    const { ok, data } = await postJson("/api/newsletter", { email, source: "footer" });
    if (ok) {
      setStatus("success");
      setMessage("Your subscription request was saved. This website does not currently send newsletter emails.");
      setEmail("");
    } else {
      setStatus("error");
      setMessage(typeof data.error === "string" ? data.error : "Subscription failed. Please try again.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Work email"
          className="h-11 w-full rounded-full border border-white/15 bg-white/[0.06] px-4 text-sm text-on-dark placeholder:text-on-dark/65 focus:border-mint/50 focus:outline-none focus:ring-4 focus:ring-mint/10"
        />
        <Button type="submit" size="md" variant="gold" disabled={status === "loading"} className="shrink-0">
          {status === "loading" ? <Loader2 className="size-4 animate-spin" /> : "Subscribe"}
        </Button>
      </div>
      <AnimatePresence>
        {message ? (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn("mt-2 text-xs", status === "success" ? "text-mint" : "text-on-dark/85")}
          >
            {message}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* ROI / revenue leak calculator                                       */
/* ------------------------------------------------------------------ */

export function RoiCalculator() {
  const started = React.useRef(false);
  const begin = () => {
    if (started.current) return;
    started.current = true;
    trackEvent("billing_calculator_started", "roi-calculator");
  };
  const [collections, setCollections] = React.useState(120000);
  const [monthlyDenied, setMonthlyDenied] = React.useState(12000);
  const [arDays, setArDays] = React.useState(42);
  const [status, setStatus] = React.useState<Status>("idle");
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");

  // Annualization only: no recovery percentage, benchmark or performance promise.
  const annualDeniedCharges = monthlyDenied * 12;

  const sendEstimate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("Enter a valid work email.");
      return;
    }
    setError("");
    setStatus("loading");
    trackEvent("billing_calculator_completed", "email-scenario");
    const { ok } = await postJson("/api/leads", {
      fullName: "Revenue cycle scenario request",
      email,
      phone: "",
      source: "roi-calculator",
      service: "Billing review",
      monthlyCollections: collections,
      message: `User-requested scenario discussion — self-reported monthly collections: $${collections.toLocaleString()}, monthly denied charges: $${monthlyDenied.toLocaleString()}, days in A/R: ${arDays}. Annualized denied charges shown: $${annualDeniedCharges.toLocaleString()}. No recovery value is estimated.`,
    });
    setStatus(ok ? "success" : "error");
    if (!ok) setError("Could not send your request. Please try again.");
  };

  return (
    <div className="overflow-hidden rounded-[1.6rem] border border-line bg-paper shadow-lift">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-mint text-pine">
              <Sparkles className="size-4" />
            </span>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-evergreen">
              Denied-charge scenario
            </p>
          </div>
          <h2 className="mt-4 font-display font-semibold text-[1.8rem] leading-[1.05] text-heading sm:text-[2.1rem]">
            Put your own numbers <span className="text-serif-accent text-evergreen">in context.</span>
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Enter summary-level figures to annualize denied-charge volume. The result is arithmetic from your inputs—not a recovery estimate, benchmark or forecast.
          </p>

          <div className="mt-7 space-y-6">
            <SliderField
              label="Monthly collections (context only)"
              value={formatCurrency(collections)}
              min={20000}
              max={600000}
              step={5000}
              raw={collections}
              onChange={(value) => { begin(); setCollections(value); }}
            />
            <SliderField
              label="Monthly denied charges"
              value={formatCurrency(monthlyDenied)}
              min={0}
              max={200000}
              step={1000}
              raw={monthlyDenied}
              onChange={(value) => { begin(); setMonthlyDenied(value); }}
            />
            <SliderField
              label="Current days in A/R (context only)"
              value={`${arDays} days`}
              min={15}
              max={120}
              step={1}
              raw={arDays}
              onChange={(value) => { begin(); setArDays(value); }}
            />
          </div>

          <p className="mt-6 rounded-xl border border-dashed border-line bg-cream/60 p-3 text-[0.72rem] leading-relaxed text-faint">
            <strong className="font-semibold text-muted">Illustrative arithmetic only.</strong> Denial definitions and reporting periods vary. Use your own consistently defined monthly denied-charge amount; this tool does not estimate recoverability or collect patient information.
          </p>
        </div>

        <div className="relative overflow-hidden mesh-dark p-6 text-on-dark sm:p-8">
          <div className="absolute inset-0 dot-grid opacity-30" aria-hidden />
          <div className="relative">
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-on-dark/65">
              Annualized from your input
            </p>
            <div className="mt-5 space-y-5">
              <div>
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-mint/70">
                  Denied charges at this monthly level
                </p>
                <p className="num mt-1 text-3xl font-semibold tracking-tight text-on-dark sm:text-4xl">
                  {formatCurrency(annualDeniedCharges)}
                </p>
                <p className="mt-1 text-[0.7rem] text-on-dark/65">
                  {formatCurrency(monthlyDenied)} per month × 12. This is not a prediction of recoverable revenue.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                <div>
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-on-dark/65">Monthly collections</p>
                  <p className="num mt-1 text-xl font-semibold">{formatCurrency(collections)}</p>
                  <p className="text-[0.62rem] text-on-dark/65">Context entered by you</p>
                </div>
                <div>
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-on-dark/65">Days in A/R</p>
                  <p className="num mt-1 text-xl font-semibold">{arDays} days</p>
                  <p className="text-[0.62rem] text-on-dark/65">Context entered by you</p>
                </div>
              </div>
            </div>

            {status === "success" ? (
              <div role="status" className="mt-6 rounded-xl border border-mint/25 bg-mint/10 p-4 text-sm text-mint">
                <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-4" /> Request received</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-on-dark/70">Your summary-level discussion request was saved. This form does not email a calculator report. No patient information was included.</p>
              </div>
            ) : (
              <form onSubmit={sendEstimate} className="mt-6" aria-busy={status === "loading"}>
                <p className="text-[0.72rem] font-medium text-on-dark/65">
                  Want to discuss how to interpret your numbers? Share a work email—no patient information.
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <label htmlFor="scenario-email" className="sr-only">Work email for a scenario discussion</label>
                  <input
                    id="scenario-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Work email"
                    autoComplete="email"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "scenario-email-error" : undefined}
                    className="h-11 w-full rounded-full border border-white/15 bg-white/[0.07] px-4 text-sm text-on-dark placeholder:text-on-dark/65 focus:border-mint/50 focus:outline-none"
                  />
                  <Button type="submit" variant="gold" disabled={status === "loading"} className="shrink-0">
                    {status === "loading" ? <Loader2 className="size-4 animate-spin" /> : "Request discussion"}
                  </Button>
                </div>
                <FieldError id="scenario-email-error">{error}</FieldError>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  raw,
  onChange,
}: {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  raw: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-faint">{label}</label>
        <span className="num rounded-md bg-sage px-2 py-0.5 text-sm font-semibold text-heading">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={raw}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-forest/12 accent-evergreen outline-none [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-evergreen [&::-webkit-slider-thumb]:shadow-md"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Patient support — callback request only; no patient/account data is collected. */
export function PatientStatementLookup() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-2xl border border-line bg-paper p-6 shadow-soft sm:p-7">
        <span className="grid size-10 place-items-center rounded-full bg-mint text-pine"><ShieldCheck className="size-5" /></span>
        <h3 className="mt-4 text-xl font-semibold text-heading">Need help understanding a bill?</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">This website does not connect to provider billing systems or accept payments. The form below stores a non-sensitive callback request for review; it cannot guarantee a response time. For account-specific help, contact the billing office on your statement.</p>
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">For your privacy, do not submit a statement number, date of birth, diagnosis, Social Security number, insurance details or other medical information here.</p>
      </div>
      <div className="rounded-2xl border border-line bg-gradient-to-br from-surface2 to-paper p-6 shadow-soft sm:p-7">
        <h3 className="font-display text-2xl font-semibold text-heading">A real person can help.</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">Use the callback form below or call the contact number listed on your statement. We cannot retrieve balances or process payment on this website.</p>
        <a href="tel:+14753477370" className="mt-5 inline-flex rounded-full bg-evergreen px-5 py-3 text-sm font-semibold text-white">Call TruPaid support</a>
      </div>
    </div>
  );
}
