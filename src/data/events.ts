export type EventStatus = "Upcoming" | "Done";

export interface NsueEventCard {
  id: string;
  title: string;
  status: EventStatus;
  highlights: string[];
  team: string[];
  /** Real-life event photo URL */
  photoUrl: string;
  gradient: string;
  isSample: boolean;
}

export const NSUE_EVENTS: NsueEventCard[] = [
  {
    id: "freshers-welcome",
    title: "Freshers' Welcome",
    status: "Upcoming",
    highlights: ["Campus orientation", "Meet your seniors", "Housing guidance"],
    team: ["Welfare", "Socials", "Volunteers"],
    gradient: "linear-gradient(135deg, #0b1e16 0%, #145338 55%, #1e7a52 100%)",
    photoUrl: "/assets/events/real-freshers-welcome.jpg",
    isSample: true,
  },
  {
    id: "donation-drive",
    title: "Donation Drive",
    status: "Upcoming",
    highlights: ["Student welfare", "Medical support", "Welcome packs"],
    team: ["Welfare", "Finance", "Volunteers"],
    gradient: "linear-gradient(135deg, #2a1810 0%, #7a3c1a 55%, #b8622a 100%)",
    photoUrl: "/assets/events/real-donation-drive.jpg",
    isSample: true,
  },
  {
    id: "independence-day",
    title: "Independence Day",
    status: "Done",
    highlights: ["National anthem", "Traditional attire", "Nigerian food"],
    team: ["Executives", "Socials", "Media"],
    gradient: "linear-gradient(135deg, #092e20 0%, #008751 55%, #24a86e 100%)",
    photoUrl: "/assets/events/real-independence-day.jpg",
    isSample: true,
  },
  {
    id: "university-cultural-day",
    title: "University Cultural Day",
    status: "Done",
    highlights: ["Cultural dance", "Food stand", "Attire showcase"],
    team: ["Culture", "Socials", "Media"],
    gradient: "linear-gradient(135deg, #2d1457 0%, #6328b8 55%, #8f54e8 100%)",
    photoUrl: "/assets/events/real-university-cultural-day.jpg",
    isSample: true,
  },
  {
    id: "cairo-university-cultural-day",
    title: "Cairo University Cultural Day",
    status: "Done",
    highlights: ["Nigerian exhibition", "Performances", "New friendships"],
    team: ["Culture", "Volunteers", "Media"],
    gradient: "linear-gradient(135deg, #3c4814 0%, #7c9328 55%, #a8c148 100%)",
    photoUrl: "/assets/events/real-cairo-university-cultural-day.jpg",
    isSample: true,
  },
  {
    id: "museum-cultural-day",
    title: "Museum Cultural Day",
    status: "Done",
    highlights: ["Cultural display", "Guided tour", "Group photos"],
    team: ["Culture", "Logistics", "Media"],
    gradient: "linear-gradient(135deg, #2b2927 0%, #615b55 55%, #948c84 100%)",
    photoUrl: "/assets/events/real-museum-cultural-day.jpg",
    isSample: true,
  },
  {
    id: "student-conference",
    title: "Student Conference",
    status: "Done",
    highlights: ["Guest speakers", "Panel session", "Networking"],
    team: ["Academics", "Protocol", "Media"],
    gradient: "linear-gradient(135deg, #0b2447 0%, #194f92 55%, #2b74cc 100%)",
    photoUrl: "/assets/events/real-student-conference.jpg",
    isSample: true,
  },
  {
    id: "official-visitation",
    title: "Official Visitation",
    status: "Done",
    highlights: ["Courtesy call", "Student concerns", "Partnership talks"],
    team: ["Executives", "Protocol", "Media"],
    gradient: "linear-gradient(135deg, #3f1829 0%, #832c52 55%, #b54574 100%)",
    photoUrl: "/assets/events/real-official-visitation.jpg",
    isSample: true,
  },
];
