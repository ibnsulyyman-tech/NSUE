import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NSUE Digital Administration & Portal",
  description:
    "Learn about NSUE's digital administration infrastructure, student portal, and executive workspace.",
  alternates: { canonical: "/product/dev" },
  openGraph: {
    title: "NSUE Digital Administration & Portal",
    description:
      "Learn about NSUE's digital administration infrastructure, student portal, and executive workspace.",
    url: "/product/dev",
    type: "website",
  },
};

export default function ProductDevLayout({ children }: { children: React.ReactNode }) {
  return children;
}
