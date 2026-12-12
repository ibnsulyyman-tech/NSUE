import type { Metadata } from "next";
import { HelpDocsShell } from "@/components/public/HelpDocsShell";
import { DOC_ARTICLES } from "@/data/help-docs";

export const metadata: Metadata = {
  title: "NSUE Handbook & Documentation",
  description:
    "Complete guide to applying for university in Egypt, Ain Shams & Egyptian universities, Nigerian Embassy in Cairo, student residency, housing, and NSUE governance.",
  alternates: {
    canonical: "/help",
  },
  openGraph: {
    title: "NSUE Handbook & Documentation",
    description:
      "Complete guide for Nigerian students in Egypt: university admissions, residency, Nigerian Embassy in Cairo, housing, and NSUE governance.",
    url: "/help",
    type: "website",
  },
};

export default function HelpDocsIndexPage() {
  const overview = DOC_ARTICLES[0];
  return <HelpDocsShell article={overview} />;
}
