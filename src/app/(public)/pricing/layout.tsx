import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Union Chapters & Membership",
  description:
    "Explore NSUE chapters, membership benefits, and student support tiers across Egyptian universities.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Union Chapters & Membership | NSUE",
    description:
      "Explore NSUE chapters, membership benefits, and student support across Egyptian universities.",
    url: "/pricing",
    type: "website",
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
