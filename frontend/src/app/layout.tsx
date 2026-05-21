import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

// Self-hosted fonts (bundled in src/app/fonts) — no network fetch at build/dev time.
const inter = localFont({
  src: "./fonts/Inter.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
  fallback: ["system-ui", "sans-serif"],
});
const fraunces = localFont({
  src: "./fonts/Fraunces.woff2",
  variable: "--font-fraunces",
  display: "swap",
  weight: "100 900",
  fallback: ["Georgia", "serif"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#fbfaf8",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nyumba — Find your next home in Kenya",
    template: "%s · Nyumba",
  },
  description:
    "Nyumba is a curated property marketplace. Browse bedsitters, 1, 2 & 3 bedroom homes with photos, video tours, verified locations and direct contact to trusted agents.",
  keywords: [
    "houses for rent Kenya",
    "bedsitter",
    "1 bedroom",
    "2 bedroom",
    "apartments Nairobi",
    "property rentals",
    "real estate agents Kenya",
  ],
  openGraph: {
    type: "website",
    siteName: "Nyumba",
    title: "Nyumba — Find your next home",
    description:
      "A curated marketplace for rentals across Kenya. Photos, video tours, map locations and direct agent contact.",
    url: siteUrl,
  },
  twitter: { card: "summary_large_image", title: "Nyumba", description: "Find your next home." },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "Nyumba",
    url: siteUrl,
    description: "A curated property marketplace for rentals across Kenya.",
    areaServed: "KE",
  };

  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
