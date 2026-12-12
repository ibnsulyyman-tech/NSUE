import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Donate & Support a Student",
  description:
    "Support Nigerian students in Egypt through NSUE welfare funds, emergency assistance, and educational scholarships.",
  alternates: { canonical: "/donate" },
  openGraph: {
    title: "Donate & Support a Student | NSUE",
    description:
      "Support Nigerian students in Egypt through NSUE welfare funds, emergency assistance, and educational scholarships.",
    url: "/donate",
    type: "website",
  },
};

export default function DonateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
