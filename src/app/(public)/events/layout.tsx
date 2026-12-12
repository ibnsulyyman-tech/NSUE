import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Events & Student Gatherings",
  description:
    "Explore upcoming and past NSUE events, cultural days, freshers' welcomes, and student conferences across Egypt.",
  alternates: { canonical: "/events" },
  openGraph: {
    title: "Events & Student Gatherings | NSUE",
    description:
      "Upcoming and past NSUE events, cultural days, freshers' welcomes, and student conferences across Egypt.",
    url: "/events",
    type: "website",
  },
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
