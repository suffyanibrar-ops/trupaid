/**
 * Asset manifest with remote fallbacks.
 *
 * Every image ships inside `public/`, but some download/transfer paths strip
 * binary files. For that reason each local asset also has a public remote URL.
 * `<Photo>` tries the local file first and silently falls back to the remote URL
 * if it cannot be loaded, so photography and the logo render correctly even from
 * a text-only copy of this repository.
 *
 * A machine-readable copy of this list lives in `public/assets-manifest.json`
 * (and a human-readable one in `ASSETS.md` at the project root).
 */

export type AssetEntry = {
  /** Path as used in the app (relative to /public). */
  path: string;
  /** Public URL used if the local file is unavailable. */
  remote: string;
  /** What the image shows. */
  description: string;
};

const pexels = (id: number, width = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

const ORIGINAL_LOGO =
  "https://trupaidbilling.com/wp-content/uploads/2025/12/Website-white-1.png";

export const assetManifest: AssetEntry[] = [
  { path: "/images/workflow-before.jpg", remote: "https://raw.githubusercontent.com/suffyanibrar-ops/trupaid/arena/3a5e4680-trupaid/public/images/workflow-before.jpg", description: "AI-generated illustrative billing-workflow scene of an administrator organizing paperwork; not a client photo" },
  { path: "/images/workflow-after.jpg", remote: "https://raw.githubusercontent.com/suffyanibrar-ops/trupaid/arena/3a5e4680-trupaid/public/images/workflow-after.jpg", description: "AI-generated illustrative billing-workflow scene of colleagues reviewing an organized workflow; not a client photo" },
  { path: "/images/trupaid-hero-team.jpg", remote: "", description: "Healthcare revenue operations team reviewing reports in a bright clinic office" },
  { path: "/images/trupaid-clinic.jpg", remote: "", description: "Physician and patient speaking in a bright modern clinic" },
  { path: "/images/trupaid-analytics.jpg", remote: "", description: "Revenue analyst reviewing healthcare financial reports" },
  { path: "/brand/trupaid-logo-official.png", remote: "https://res.cloudinary.com/bxagjx0k/image/upload/v1798038034/Analysis_output_1.png", description: "Official full-color TruPaid logo lockup, blue and orange on transparent background" },
  { path: "/brand/trupaid-logo-dark.png", remote: "", description: "Supplied TruPaid Billing Services logo in dark ink on transparent background" },
  { path: "/brand/trupaid-logo-white.png", remote: "", description: "Supplied TruPaid Billing Services logo in white on transparent background" },
  { path: "/images/trupaid-revenue-team.jpg", remote: "", description: "A medical revenue operations team reviewing de-identified workflow charts" },
  { path: "/images/trupaid-credentialing.jpg", remote: "", description: "Provider and credentialing specialist reviewing enrollment paperwork in a modern clinic" },
  { path: "/images/trupaid-helpdesk.jpg", remote: "", description: "Patient billing support specialist listening at a quiet office desk" },
  { path: "/images/trupaid-cardiology.jpg", remote: "", description: "Cardiologist speaking with an adult patient in a bright exam room" },
  { path: "/images/trupaid-orthopedics.jpg", remote: "", description: "Orthopedic physician consulting with an adult patient" },
  { path: "/images/trupaid-behavioral-health.jpg", remote: "", description: "Behavioral health clinician and client in a private counseling room" },
  { path: "/images/trupaid-technology.jpg", remote: "", description: "Modern laptop and abstract healthcare revenue dashboard in a clinic office" },
  { path: "/images/trupaid-pediatrics.jpg", remote: "", description: "Pediatric clinician speaking with a child and parent in a welcoming clinic" },
  { path: "/images/trupaid-dermatology.jpg", remote: "", description: "Dermatology clinician discussing care with an adult patient" },
  { path: "/images/trupaid-therapy.jpg", remote: "", description: "Physical therapist guiding a patient through a mobility exercise" },
  // ---------------------------------------------------------------- imagery
  { path: "/images/hero-clinic.jpg", remote: pexels(6627866), description: "Care team reviewing revenue performance in a bright clinic office" },
  { path: "/images/clinic-interior.jpg", remote: pexels(6627900), description: "Clinician at the front desk of a modern medical practice" },
  { path: "/images/reception.jpg", remote: pexels(4269274), description: "Medical staff at a modern clinic reception" },
  { path: "/images/physician-portrait.jpg", remote: pexels(19957222), description: "Physician holding a tablet and taking notes" },
  { path: "/images/doctor-tablet.jpg", remote: pexels(5234511), description: "Doctor reviewing patient information on a tablet" },
  { path: "/images/provider-consult.jpg", remote: pexels(4269941), description: "Provider consulting with a patient in a clinical setting" },
  { path: "/images/doctor-patient.jpg", remote: pexels(39192386), description: "Doctor explaining results to a patient" },
  { path: "/images/care-team.jpg", remote: pexels(7477715), description: "Two colleagues reconciling claims at a desk" },
  { path: "/images/front-desk.jpg", remote: pexels(7731330), description: "Practice manager reviewing an agreement with a specialist" },
  { path: "/images/finance-team.jpg", remote: pexels(7433837), description: "Revenue cycle specialists reviewing a performance report" },
  { path: "/images/review-finance.jpg", remote: pexels(12944726), description: "Team comparing financial charts and a laptop" },
  { path: "/images/charts.jpg", remote: pexels(7693243), description: "Analyst reviewing claim and payment reports" },
  { path: "/images/meeting.jpg", remote: pexels(7698819), description: "Practice leaders reviewing figures at a meeting table" },
  { path: "/images/workspace.jpg", remote: pexels(8927688), description: "Clean desk with laptop and audit documents" },
  { path: "/images/consultation.jpg", remote: pexels(7433837), description: "Billing team consultation" },
  { path: "/images/specialist.jpg", remote: pexels(17829429), description: "Smiling physician in a white coat" },
  { path: "/images/billing-team.jpg", remote: pexels(6129142), description: "Medical billing team collaborating at a hospital workstation" },
  { path: "/images/claim-review.jpg", remote: pexels(6129037), description: "Specialist reviewing a claim on a keyboard at a clinical workstation" },
  { path: "/images/team-collab.jpg", remote: pexels(8468513), description: "Revenue cycle team working through documents together" },
  { path: "/images/analysis-desk.jpg", remote: pexels(7413856), description: "Analyst reviewing financial charts and notes beside a laptop" },
  { path: "/images/analytics-meeting.jpg", remote: pexels(7793118), description: "Professionals comparing performance charts on laptops" },
  { path: "/images/charts-desk.jpg", remote: pexels(7698713), description: "Desk with laptop and printed performance reports" },
  { path: "/images/clinic-consult.jpg", remote: pexels(7579823), description: "Physician consulting a patient in a modern clinic office" },
  { path: "/images/patient-visit.jpg", remote: pexels(8313175), description: "Practitioner consulting a patient in a bright clinic room" },
  { path: "/images/doctor-docs.jpg", remote: pexels(30313813), description: "Clinician completing patient documentation" },
  { path: "/images/clinic-reception.jpg", remote: pexels(6129147), description: "Care team in discussion at a hospital reception desk" },
  { path: "/images/care-team-wide.jpg", remote: pexels(6129159), description: "Clinicians and nurses collaborating at a modern practice" },
  { path: "/images/consult-room.jpg", remote: pexels(7579831), description: "Doctor and patient in a positive consultation" },

  // ---------------------------------------------------------------- brand
  { path: "/brand/logo-dark.png", remote: ORIGINAL_LOGO, description: "TruPaid Billing Services logo — full lockup, dark ink (for light backgrounds)" },
  { path: "/brand/logo-white.png", remote: ORIGINAL_LOGO, description: "TruPaid Billing Services logo — full lockup, white (for dark backgrounds)" },
  { path: "/brand/mark-dark.png", remote: ORIGINAL_LOGO, description: "TruPaid TP monogram — dark ink" },
  { path: "/brand/mark-white.png", remote: ORIGINAL_LOGO, description: "TruPaid TP monogram — white" },
  { path: "/og-trupaid.jpg", remote: "", description: "Social share (Open Graph) image" },
];

/** Lookup table: local path -> remote fallback URL. */
export const remoteFallbacks: Record<string, string> = Object.fromEntries(
  assetManifest.filter((entry) => entry.remote).map((entry) => [entry.path, entry.remote]),
);

/** Returns the remote fallback for a local asset path, if one exists. */
export function remoteFallback(src?: string | null): string | undefined {
  if (!src) return undefined;
  if (remoteFallbacks[src]) return remoteFallbacks[src];
  const match = assetManifest.find((entry) => src.endsWith(entry.path));
  return match?.remote || undefined;
}

/** Every local asset path referenced by the manifest. */
export const allAssetPaths = assetManifest.map((entry) => entry.path);
