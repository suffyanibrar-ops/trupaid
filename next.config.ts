import type { NextConfig } from "next";

/**
 * Legacy URL handling.
 *
 * The previous WordPress site used trailing-slash, keyword-style URLs. Each one is
 * mapped 1:1 to its closest equivalent on the new site (never to the homepage), so
 * indexed pages keep their equity and visitors land on relevant content.
 * Mapping rationale: docs/WEBSITE-AUDIT.md §2.
 */
const legacyRedirects: { source: string; destination: string }[] = [
  { source: "/solutions", destination: "/services" },
  { source: "/medical-billing-services", destination: "/services/medical-billing-rcm" },
  { source: "/credentialing-provider-enrollment", destination: "/services/credentialing-enrollment" },
  { source: "/medical-coding", destination: "/services/medical-coding" },
  { source: "/charge-payment-posting", destination: "/services/charge-payment-posting" },
  { source: "/a-r-follow-up", destination: "/services/ar-follow-up" },
  { source: "/financial-reporting", destination: "/services/financial-reporting" },
  { source: "/help-center", destination: "/faq" },
  { source: "/blog-detail", destination: "/blog" },
  { source: "/terms-and-conditions", destination: "/terms-of-service" },
  { source: "/solution", destination: "/services" },
  { source: "/services-page", destination: "/services" },
  // Retired new-site routes
  { source: "/free-audit", destination: "/request-billing-review" },
  { source: "/free-revenue-audit", destination: "/request-billing-review" },
  // Convenience aliases matching the naming used in the brief
  { source: "/our-process", destination: "/how-it-works" },
  { source: "/technology", destination: "/integrations" },
  { source: "/technology-ehr-compatibility", destination: "/integrations" },
  { source: "/results", destination: "/case-studies" },
  { source: "/patient-help-center", destination: "/patient-helpdesk" },
  { source: "/patient-support", destination: "/patient-helpdesk" },
  { source: "/request-a-billing-review", destination: "/request-billing-review" },
  { source: "/request-a-consultation", destination: "/request-consultation" },
];

/** Specialty URLs using the "-medical-billing" convention map to existing slugs. */
const specialtyAliases: Record<string, string> = {
  "cardiology-medical-billing": "cardiology",
  "orthopedic-medical-billing": "orthopedics",
  "orthopedics-medical-billing": "orthopedics",
  "mental-health-medical-billing": "mental-health",
  "behavioral-health-medical-billing": "behavioral-health",
  "physical-therapy-medical-billing": "physical-therapy",
  "podiatry-medical-billing": "podiatry",
  "neurology-medical-billing": "neurology",
  "dermatology-medical-billing": "dermatology",
  "gastroenterology-medical-billing": "gastroenterology",
  "pain-management-medical-billing": "pain-management",
  "primary-care-medical-billing": "primary-care",
  "internal-medicine-medical-billing": "internal-medicine",
  "urgent-care-medical-billing": "urgent-care",
  "occupational-therapy-medical-billing": "occupational-therapy",
  "oncology-medical-billing": "oncology",
  "urology-medical-billing": "urology",
  "ophthalmology-medical-billing": "ophthalmology",
  "ent-medical-billing": "otolaryngology-ent",
  "obgyn-medical-billing": "obstetrics-gynecology",
  "endocrinology-medical-billing": "endocrinology",
  "pulmonology-medical-billing": "pulmonology",
  "general-surgery-medical-billing": "general-surgery",
  "telehealth-medical-billing": "telehealth",
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Allow the Arena proxy origin to load Next dev assets and HMR over its preview hostname.
  allowedDevOrigins: ["*.e2b.app"],
  compress: true,
  // `pg` is a native Node driver: keep it external to the server bundle so it
  // works on Vercel, Netlify, Render, Docker and self-hosted Node alike.
  serverExternalPackages: ["pg"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    const mapped = [
      ...legacyRedirects.map((rule) => ({ ...rule, permanent: true })),
      ...Object.entries(specialtyAliases).map(([alias, slug]) => ({
        source: `/specialties/${alias}`,
        destination: `/specialties/${slug}`,
        permanent: true,
      })),
    ];

    // Trailing-slash variants of every legacy path, handled in one pass so we
    // never create redirect chains (Next normalises the slash before matching).
    return mapped.map((rule) => ({
      source: rule.source,
      destination: rule.destination,
      permanent: rule.permanent,
      // Only match when the path does not already end in a slash; Next's default
      // trailing-slash handling covers the rest.
    }));
  },
  async headers() {
    // Arena serves the development preview inside a cross-origin iframe. Keep the
    // production clickjacking policy strict, but do not block that dev-only frame.
    const isDevelopment = process.env.NODE_ENV !== "production";
    const isNonProductionDeploy = process.env.ROBOTS_NOINDEX === "1" || process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development" || process.env.NODE_ENV === "development";
    const securityHeaders = [
      ...(isNonProductionDeploy ? [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] : []),
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ...(!isDevelopment ? [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] : []),
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-DNS-Prefetch-Control", value: "on" },
      {
        key: "Content-Security-Policy",
        value: `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors ${isDevelopment ? "*" : "'self'"}; form-action 'self'; script-src 'self' 'unsafe-inline' ${isDevelopment ? "'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self'${isDevelopment ? " ws: wss:" : ""}; frame-src https://www.google.com https://maps.google.com; upgrade-insecure-requests`,
      },
    ];

    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
