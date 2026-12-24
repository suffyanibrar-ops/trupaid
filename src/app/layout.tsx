import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PageTransition, ScrollUtilities, SmoothScroll } from "@/components/motion";
import { AnalyticsTracker } from "@/components/analytics";
import { ExitIntent } from "@/components/exit-intent";
import { PreferencesProvider, preferencesBootstrapScript } from "@/components/preferences";
import { MobileActionBar } from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SitewideSpotlight } from "@/components/sitewide-spotlight";
import { SitewideScrollMotion } from "@/components/sitewide-scroll-motion";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { company } from "@/lib/content";
import { jsonLd, localBusinessNode, organizationNode, websiteNode } from "@/lib/seo";
import "./globals.css";

const siteUrl = "https://trupaidbilling.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TruPaid Billing | Medical Billing & Revenue Cycle Management",
    template: "%s | TruPaid Billing",
  },
  description:
    "TruPaid Billing provides medical billing and revenue cycle management services for healthcare practices, including claims, coding, credentialing, denial management, accounts receivable follow-up and reporting.",
  keywords: [
    "medical billing company",
    "revenue cycle management",
    "RCM services",
    "medical coding",
    "credentialing and enrollment",
    "denial management",
    "A/R follow-up",
    "patient helpdesk",
    "TruPaid Billing",
  ],
  authors: [{ name: company.name }],
  creator: company.name,
  icons: {
    icon: [
      { url: "/favicon.svg?v=trupaid-brand-1", type: "image/svg+xml" },
      { url: "/favicon-32x32.png?v=trupaid-brand-1", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico?v=trupaid-brand-1", sizes: "any" },
    ],
    shortcut: [{ url: "/favicon.ico?v=trupaid-brand-1" }],
    apple: [{ url: "/apple-touch-icon.png?v=trupaid-brand-1", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: company.name,
    title: "TruPaid Billing | Your partner in revenue integrity",
    description:
      "Medical billing and revenue cycle management for healthcare practices, with services scoped to the practice's systems, payer mix and agreed workflows.",
    images: [{ url: "/og-trupaid.jpg", alt: "TruPaid Billing — your partner in revenue integrity" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TruPaid Billing | Medical Billing & RCM",
    description:
      "Medical billing and revenue cycle support scoped to your practice. Request a conversation with TruPaid Billing.",
    images: ["/og-trupaid.jpg"],
  },
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "Healthcare revenue cycle management",
};

export const viewport: Viewport = {
  themeColor: "#172b45",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Applies the stored theme / motion / text-size before first paint: no flash. */}
        <script dangerouslySetInnerHTML={{ __html: preferencesBootstrapScript }} />
      </head>
      <body className="bg-cream text-body antialiased">
        <PreferencesProvider>
        <SmoothScroll />
        <AnalyticsTracker />
        <ScrollUtilities />
        <SitewideScrollMotion />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-evergreen focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader />
        <SitewideSpotlight />
        <main id="main" className="pb-16 md:pb-0">
          <PageTransition>{children}</PageTransition>
        </main>
        <SiteFooter />
        <WhatsAppFloat />
        <aside aria-label="Quick contact actions">
          <MobileActionBar />
        </aside>
        <ExitIntent />
        {/* Site-wide entity graph. Page-level schema (Service, FAQPage, BlogPosting,
            BreadcrumbList) is emitted only on pages where that content is visible. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd([organizationNode(), websiteNode(), localBusinessNode()])}
        />
        </PreferencesProvider>
      </body>
    </html>
  );
}
