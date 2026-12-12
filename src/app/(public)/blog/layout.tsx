import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog & Student Stories",
  description:
    "Read student stories, campus guides, and community reflections from Nigerian students across Egypt.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog & Student Stories | NSUE",
    description:
      "Student stories, campus guides, and community reflections from Nigerian students across Egypt.",
    url: "/blog",
    type: "website",
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
