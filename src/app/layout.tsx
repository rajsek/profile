import { Analytics } from "@vercel/analytics/react"
// import { GoogleTagManager } from '@next/third-parties/google' 
import { GoogleAnalytics } from '@next/third-parties/google' 

import Navbar from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Inter as FontSans } from "next/font/google";
import "./globals.css";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

// Structured data for search engines and AI assistants: one Person record built
// from the same DATA the page renders, so it cannot drift from the site.
const siteUrl = "https://rajasekardurairaj.in";
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Raja Sekar D",
  alternateName: DATA.name,
  url: siteUrl,
  image: `${siteUrl}${DATA.avatarUrl}`,
  jobTitle: DATA.work[0].title,
  worksFor: { "@type": "Organization", name: DATA.work[0].company },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressCountry: "IN",
  },
  email: `mailto:${DATA.contact.email}`,
  sameAs: [
    DATA.contact.social.GitHub.url,
    DATA.contact.social.LinkedIn.url,
    DATA.contact.social.Medium.url,
  ],
  knowsAbout: DATA.skills.filter((skill) => !skill.includes("(learning)")),
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: DATA.education[0].school,
    url: DATA.education[0].href,
  },
  award: DATA.awards.map((award) => `${award.title} (${award.dates})`),
};

export const metadata: Metadata = {
  metadataBase: new URL(DATA.url),
  title: {
    default: DATA.name,
    template: `%s | ${DATA.name}`,
  },
  description: DATA.description,
  openGraph: {
    title: `${DATA.name}`,
    description: DATA.description,
    url: DATA.url,
    siteName: `${DATA.name}`,
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    title: `${DATA.name}`,
    card: "summary_large_image",
  },
  verification: {
    google: "",
    yandex: "",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KZDPPC36"
      height="0" width="0" style={{ display: "none", visibility: "hidden" }}></iframe></noscript> */}
      {/* <GoogleTagManager gtmId="GTM-KZDPPC36" /> */}
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased max-w-2xl mx-auto py-12 sm:py-24 px-6",
          fontSans.variable
        )}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeProvider attribute="class" defaultTheme="light">
          <TooltipProvider delayDuration={0}>
            {children}
            <Navbar />
          </TooltipProvider>
        </ThemeProvider>
        <Analytics />
      </body>
      <GoogleAnalytics gaId="AW-1016144362" />
    </html>
  );
}
