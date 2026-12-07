import type { Metadata } from "next";
import { HelpDocsShell } from "@/components/public/HelpDocsShell";
import { DOC_ARTICLES } from "@/data/help-docs";

export const metadata: Metadata = {
  title: "NSUE Handbook & Documentation | Nigerian Students' Union in Egypt",
  description:
    "Complete static guide to applying for university in Egypt, Ain Shams & Egyptian universities, Nigerian Embassy in Cairo, student residency, housing, and NSUE governance.",
};

export default function HelpDocsIndexPage() {
  const overview = DOC_ARTICLES[0];
  return <HelpDocsShell article={overview} />;
}
