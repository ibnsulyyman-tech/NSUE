import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact NSUE Secretariat & Support",
  description:
    "Reach the Nigerian Students' Union in Egypt (NSUE) Secretariat, submit a student welfare or academic support request, or connect with union executives.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact NSUE Secretariat & Support",
    description:
      "Reach the Nigerian Students' Union in Egypt (NSUE) Secretariat or submit a student welfare and academic support request.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
