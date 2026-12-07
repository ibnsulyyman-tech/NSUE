import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nsue-egypt.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NSUE — Nigerian Students' Union in Egypt",
    template: "%s | NSUE",
  },
  description:
    "Official student portal and Digital Administration Headquarters for the Nigerian Students' Union in Egypt (NSUE).",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "NSUE — Nigerian Students' Union in Egypt",
    title: "NSUE — Nigerian Students' Union in Egypt",
    description:
      "Official student portal, welfare support, events, news, and Digital Administration Headquarters for Nigerian students across Egypt.",
    images: [{ url: "/assets/website/nsue-logo.png", alt: "NSUE Logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NSUE — Nigerian Students' Union in Egypt",
    description:
      "Official student portal, welfare support, events, and news for Nigerian students across Egypt.",
    images: ["/assets/website/nsue-logo.png"],
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Nigerian Students' Union in Egypt (NSUE)",
  alternateName: "NSUE",
  url: siteUrl,
  logo: `${siteUrl}/assets/website/nsue-logo.png`,
  email: "nsue.secretariat@gmail.com",
  sameAs: [
    "https://twitter.com/nsue_egypt",
    "https://www.instagram.com/nsue_egypt",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
