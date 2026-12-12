import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News & Announcements",
  description:
    "Latest official updates, announcements, and releases from the Nigerian Students' Union in Egypt (NSUE).",
  alternates: { canonical: "/news" },
  openGraph: {
    title: "News & Announcements | NSUE",
    description:
      "Latest official updates, announcements, and releases from the Nigerian Students' Union in Egypt (NSUE).",
    url: "/news",
    type: "website",
  },
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
