import { Icon, IconBadge } from "@/components/icon";

/**
 * Page-specific hero visuals for the service pages.
 *
 * Every visual is a purpose-built workflow/data panel for that service — no stock
 * photography, no decorative illustration. All numeric values are illustrative
 * samples and are labelled as such; nothing here represents real TruPaid
 * performance data or patient information.
 *
 * Built from plain HTML/CSS + the existing SVG chart primitives, so there is no
 * new dependency and every panel is readable without JavaScript.
 */

const fillPanel = "rounded-2xl border border-line bg-paper shadow-soft";

function SampleTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/15 px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-gold-ink">
      <span aria-hidden className="size-1.5 rounded-full bg-gold" /> Illustrative sample
    </span>
  );
}

function PanelHeader({ icon, title, note, sample = true }: { icon: string; title: string; note?: string; sample?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
      <div className="flex items-center gap-2.5">
        <IconBadge name={icon} size="sm" tone="mint" />
        <div>
          <p className="text-[0.84rem] font-semibold leading-none text-heading">{title}</p>
          {note ? <p className="mt-1 text-[0.68rem] leading-snug text-faint">{note}</p> : null}
        </div>
      </div>
      {sample ? <SampleTag /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

/** Horizontal stage flow: numbered icon rail with connecting line. */
function FlowRow({ steps }: { steps: { icon: string; label: string; meta: string }[] }) {
  return (
    <ol className="relative grid gap-2 sm:grid-cols-2">
      {steps.map((step, index) => (
        <li key={step.label} className="relative flex items-center gap-2.5 rounded-xl border border-line bg-cream/60 px-2.5 py-2">
          <span className="relative">
            <IconBadge name={step.icon} size="sm" tone={index === 0 ? "evergreen" : "mint"} />
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className="absolute -bottom-2.5 left-1/2 hidden size-1.5 -translate-x-1/2 rounded-full bg-evergreen/40 sm:block"
              />
            ) : null}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[0.78rem] font-semibold leading-tight text-heading">{step.label}</span>
            <span className="block truncate text-[0.66rem] leading-tight text-faint">{step.meta}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Vertical timeline with status dots. */
function Timeline({ steps }: { steps: { label: string; meta: string; state: "done" | "current" | "pending" }[] }) {
  return (
    <ol className="relative space-y-3 pl-1">
      <span aria-hidden className="absolute left-[0.66rem] top-2 bottom-2 w-px bg-line" />
      {steps.map((step) => (
        <li key={step.label} className="relative flex items-start gap-3 pl-6">
          <span
            aria-hidden
            className={`absolute left-0 top-1 grid size-[0.9rem] place-items-center rounded-full border-2 ${
              step.state === "done"
                ? "border-evergreen bg-evergreen"
                : step.state === "current"
                  ? "border-evergreen bg-paper"
                  : "border-line bg-paper"
            }`}
          >
            {step.state === "done" ? <Icon name="Check" className="size-2.5 text-on-dark" strokeWidth={3} /> : null}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="text-[0.8rem] font-semibold leading-tight text-heading">{step.label}</span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.08em] ${
                  step.state === "done"
                    ? "bg-mint/70 text-pine"
                    : step.state === "current"
                      ? "bg-gold/20 text-gold-ink"
                      : "bg-sage text-faint"
                }`}
              >
                {step.state === "done" ? "Complete" : step.state === "current" ? "In review" : "Pending"}
              </span>
            </span>
            <span className="mt-0.5 block text-[0.68rem] leading-snug text-faint">{step.meta}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Labelled progress row with an illustrative value. */
function Bar({ label, value, tone = "evergreen" }: { label: string; value: number; tone?: "evergreen" | "gold" | "clay" }) {
  const tones = { evergreen: "bg-evergreen", gold: "bg-chart-2", clay: "bg-clay" };
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-[0.74rem]">
        <span className="text-muted">{label}</span>
        <span className="num font-semibold text-heading">{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sage">
        <span className={`block h-full rounded-full ${tones[tone]}`} style={{ width: `${Math.max(4, value)}%` }} />
      </div>
    </div>
  );
}

function KpiRow({ items }: { items: { label: string; value: string; delta?: string }[] }) {
  return (
    <dl className="grid grid-cols-3 gap-3">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-faint">{item.label}</dt>
          <dd className="num mt-1 font-display text-[1.15rem] font-semibold leading-none text-accent">{item.value}</dd>
          {item.delta ? <dd className="mt-1 text-[0.62rem] font-semibold text-evergreen">{item.delta}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

function KeyValue({ rows }: { rows: { label: string; value: string; ok?: boolean }[] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
          <dt className="text-[0.76rem] text-faint">{row.label}</dt>
          <dd className="flex items-center gap-1.5 text-[0.8rem] font-semibold text-heading">
            {row.ok ? <Icon name="CircleCheck" className="size-3.5 text-evergreen" /> : null}
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* The 11 service visuals                                              */
/* ------------------------------------------------------------------ */

const VISUALS: Record<string, React.ReactNode> = {
  "medical-billing-rcm": (
    <>
      <PanelHeader icon="ReceiptText" title="Claim journey" note="One team owns every stage" />
      <div className="p-4">
        <FlowRow
          steps={[
            { icon: "Stethoscope", label: "Patient visit", meta: "Documentation captured" },
            { icon: "ShieldCheck", label: "Eligibility", meta: "Coverage confirmed" },
            { icon: "FileCheck2", label: "Coding", meta: "Codes validated" },
            { icon: "Send", label: "Submission", meta: "Scrubbed and sent" },
            { icon: "Wallet", label: "Payment posting", meta: "Posted and reconciled" },
            { icon: "PhoneCall", label: "A/R follow-up", meta: "Worked by age" },
          ]}
        />
      </div>
    </>
  ),
  "credentialing-enrollment": (
    <>
      <PanelHeader icon="BadgeCheck" title="Enrollment tracker" note="Example of a new-provider file" />
      <div className="p-4">
        <Timeline
          steps={[
            { label: "Documents received", meta: "Licence, DEA, malpractice, CV", state: "done" },
            { label: "CAQH profile", meta: "Complete and attested", state: "done" },
            { label: "Payer application", meta: "Commercial · submitted", state: "done" },
            { label: "Payer follow-up", meta: "Call logged every 10 days", state: "current" },
            { label: "Approval & fee schedule", meta: "Load verified against contract", state: "pending" },
            { label: "Ongoing monitoring", meta: "Revalidation and expirables", state: "pending" },
          ]}
        />
      </div>
    </>
  ),
  "medical-coding": (
    <>
      <PanelHeader icon="FileCheck2" title="Coding workspace" note="Review before a claim is released" />
      <div className="p-4">
        <FlowRow
          steps={[
            { icon: "Files", label: "Documentation review", meta: "Read the note, not a template" },
            { icon: "FileCheck2", label: "Code selection", meta: "CPT, HCPCS, ICD-10-CM" },
            { icon: "ListChecks", label: "Validation", meta: "Modifiers, bundling, payer rules" },
            { icon: "CircleCheck", label: "Quality review", meta: "Second look at high-risk charts" },
          ]}
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["E/M level checked", "Modifier 25 reviewed", "NCCI edits", "Laterality"].map((tag) => (
            <span key={tag} className="rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[0.68rem] font-medium text-heading/80">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </>
  ),
  "charge-payment-posting": (
    <>
      <PanelHeader icon="Wallet" title="Payment reconciliation" note="Daily posting, variances flagged" />
      <div className="p-4">
        <KpiRow
          items={[
            { label: "Charges entered", value: "1,842", delta: "sample" },
            { label: "ERA posted", value: "98%", delta: "matched" },
            { label: "Variances", value: "6", delta: "under review" },
          ]}
        />
        <div className="mt-4 space-y-2.5">
          <Bar label="Electronic remittances posted" value={98} />
          <Bar label="Deposits reconciled to postings" value={94} />
          <Bar label="Short-pays flagged for review" value={12} tone="gold" />
        </div>
      </div>
    </>
  ),
  "ar-follow-up": (
    <>
      <PanelHeader icon="PhoneCall" title="A/R follow-up queue" note="Worked by age, value and payer" />
      <div className="p-4 space-y-2.5">
        <Bar label="0–30 days" value={62} />
        <Bar label="31–60 days" value={22} tone="gold" />
        <Bar label="61–90 days" value={10} tone="gold" />
        <Bar label="120+ days" value={6} tone="clay" />
        <p className="pt-1 text-[0.68rem] leading-relaxed text-faint">
          Every worked balance carries a reference number and a next-action date.
        </p>
      </div>
    </>
  ),
  "financial-reporting": (
    <>
      <PanelHeader icon="ChartNoAxesCombined" title="Monthly reporting" note="The views reviewed with you" />
      <div className="p-4">
        <KpiRow
          items={[
            { label: "Clean claims", value: "98%", delta: "+1.4 pts" },
            { label: "Days in A/R", value: "21", delta: "−4 days" },
            { label: "Denials", value: "3.1%", delta: "−0.8 pts" },
          ]}
        />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-cream/60 p-3">
            <p className="text-[0.66rem] font-semibold text-heading">Denial trends</p>
            <div className="mt-2 space-y-2">
              <Bar label="Eligibility" value={34} />
              <Bar label="Coding" value={27} tone="gold" />
            </div>
          </div>
          <div className="rounded-xl border border-line bg-cream/60 p-3">
            <p className="text-[0.66rem] font-semibold text-heading">A/R ageing</p>
            <div className="mt-2 space-y-2">
              <Bar label="0–30" value={62} />
              <Bar label="31–60" value={22} tone="gold" />
            </div>
          </div>
        </div>
      </div>
    </>
  ),
  "patient-helpdesk": (
    <>
      <PanelHeader icon="Headset" title="Support queues" note="Fictional sample — no patient data" />
      <div className="p-4 space-y-2">
        {[
          { icon: "MessageCircle", label: "Statement question", meta: "Explained charges and balance", state: "Resolved" },
          { icon: "CreditCard", label: "Payment assistance", meta: "Payment plan within policy", state: "Resolved" },
          { icon: "FileText", label: "Insurance inquiry", meta: "Confirmed how the claim processed", state: "In progress" },
          { icon: "Phone", label: "Callback request", meta: "Callback requested", state: "Queued" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2.5 rounded-xl border border-line bg-cream/60 px-2.5 py-2">
            <IconBadge name={item.icon} size="sm" tone="mint" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.78rem] font-semibold leading-tight text-heading">{item.label}</span>
              <span className="block truncate text-[0.66rem] leading-tight text-faint">{item.meta}</span>
            </span>
            <span className="shrink-0 rounded-full bg-sage px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.08em] text-pine">
              {item.state}
            </span>
          </div>
        ))}
      </div>
    </>
  ),
  "denial-management-appeals": (
    <>
      <PanelHeader icon="ShieldAlert" title="Denial resolution" note="Illustrative workflow — targets agreed in writing" />
      <div className="p-4">
        <Timeline
          steps={[
            { label: "Denial received", meta: "CARC / RARC reason captured", state: "done" },
            { label: "Root cause identified", meta: "Assigned a reason family", state: "done" },
            { label: "Documentation review", meta: "Chart and coding rationale", state: "current" },
            { label: "Appeal prepared", meta: "Filed inside payer window", state: "pending" },
            { label: "Payer follow-up", meta: "Escalated with reference number", state: "pending" },
            { label: "Resolution", meta: "Paid, corrected or written off with approval", state: "pending" },
          ]}
        />
      </div>
    </>
  ),
  "ar-management": (
    <>
      <PanelHeader icon="ChartColumnIncreasing" title="A/R analytics" note="Aging distribution and priority" />
      <div className="p-4">
        <div className="flex h-24 items-end gap-2">
          {[
            { label: "0–30", value: 62 },
            { label: "31–60", value: 22 },
            { label: "61–90", value: 10 },
            { label: "120+", value: 6 },
          ].map((bucket, index) => (
            <div key={bucket.label} className="flex flex-1 flex-col items-center gap-1">
              <span className="num text-[0.62rem] font-semibold text-heading">{bucket.value}%</span>
              <span
                className={`w-full rounded-t-[4px] ${index === 0 ? "bg-evergreen" : index < 3 ? "bg-mint" : "bg-clay"}`}
                style={{ height: `${Math.max(6, bucket.value)}%` }}
              />
              <span className="text-[0.6rem] text-faint">{bucket.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[0.68rem] leading-relaxed text-faint">
          Priority order: oldest dollar value first, with claims still inside filing windows worked ahead of the rest.
        </p>
      </div>
    </>
  ),
  "eligibility-verification": (
    <>
      <PanelHeader icon="ShieldCheck" title="Verification result" note="Fictional sample member record" />
      <div className="p-4">
        <KeyValue
          rows={[
            { label: "Coverage status", value: "Active", ok: true },
            { label: "Effective date", value: "01/01/2026", ok: true },
            { label: "Copay", value: "$30" },
            { label: "Deductible remaining", value: "$420" },
            { label: "Coinsurance", value: "20%" },
            { label: "Prior auth required", value: "Yes — imaging" },
          ]}
        />
      </div>
    </>
  ),
  "prior-authorization": (
    <>
      <PanelHeader icon="ClipboardCheck" title="Authorization tracking" note="Tracked by unit and expiry" />
      <div className="p-4">
        <Timeline
          steps={[
            { label: "Request submitted", meta: "With clinical documentation", state: "done" },
            { label: "Payer review", meta: "Days remaining shown on the log", state: "current" },
            { label: "Approval issued", meta: "Units and expiry recorded", state: "pending" },
            { label: "Claim cross-check", meta: "Verified before submission", state: "pending" },
          ]}
        />
      </div>
    </>
  ),
};

export function ServiceHeroVisual({ slug }: { slug: string }) {
  const content = VISUALS[slug] ?? VISUALS["medical-billing-rcm"];
  return <div className={`${fillPanel} overflow-hidden`}>{content}</div>;
}

/** Compact "program snapshot" strip shown under the visual (verified targets only). */
export function SnapshotStrip({
  icon,
  title,
  metrics,
  idealFor,
}: {
  icon: string;
  title: string;
  metrics: { label: string; value: string }[];
  idealFor: string[];
}) {
  return (
    <div className={`${fillPanel} p-4`}>
      <p className="flex items-center gap-2 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-faint">
        <Icon name={icon} className="size-3.5 text-accent" />
        {title} · program snapshot
      </p>
      <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <dt className="text-[0.6rem] uppercase tracking-[0.08em] text-faint">{metric.label}</dt>
            <dd className="num mt-0.5 text-[0.82rem] font-semibold text-heading">{metric.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex flex-wrap gap-1.5">
        {idealFor.map((item) => (
          <span key={item} className="rounded-full bg-sage px-2.5 py-1 text-[0.66rem] font-semibold text-pine">
            {item}
          </span>
        ))}
      </p>
    </div>
  );
}
