import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PageTransition, ScrollUtilities, SmoothScroll } from "@/components/motion";
import { AnalyticsTracker } from "@/components/analytics";
import { ExitIntent } from "@/components/exit-intent";
import { PreferencesProvider, preferencesBootstrapScript } from "@/components/preferences";
import { MobileActionBar } from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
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
  icons: { icon: "/brand/mark-dark.png" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: company.name,
    title: "TruPaid Billing | Your partner in revenue integrity",
    description:
      "Medical billing and revenue cycle management for US healthcare practices: claims, coding, credentialing, denial management, A/R follow-up and reporting. Onboarding can typically begin within 48–72 hours after required documents and EHR access are received; this is not a go-live deadline.",
    images: [{ url: "/og-trupaid.jpg", alt: "TruPaid Billing — your partner in revenue integrity" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TruPaid Billing | Medical Billing & RCM",
    description:
      "Cleaner claims, faster payments, transparent reporting. Request a Billing Review from TruPaid Billing.",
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
  themeColor: "#1d4f98",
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
        <header>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-evergreen focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
          >
            Skip to content
          </a>
          <SiteHeader />
        </header>
        <main id="main" className="pb-16 md:pb-0">
          <PageTransition>{children}</PageTransition>
        </main>
        <SiteFooter />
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
