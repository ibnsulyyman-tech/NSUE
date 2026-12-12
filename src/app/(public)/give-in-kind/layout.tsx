import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Give in Kind — Student Welfare Donations",
  description:
    "Contribute books, supplies, housing support, or non-monetary resources to Nigerian students in Egypt via NSUE.",
  alternates: { canonical: "/give-in-kind" },
  openGraph: {
    title: "Give in Kind | NSUE",
    description:
      "Contribute books, supplies, and non-monetary resources to Nigerian students in Egypt via NSUE.",
    url: "/give-in-kind",
    type: "website",
  },
};

export default function GiveInKindLayout({ children }: { children: React.ReactNode }) {
  return children;
}
