// Canonical 9-Office, 18-Executive NSUE Structure + Shared Committees

export interface NsueOfficeDefinition {
  officeName: string;
  icon: string;
  positions: string[];
  defaultRole: "general_secretary" | "president" | "executive";
}

export const NSUE_COMMITTEES = [
  "Identity Card Committee",
  "Media and Content Production Committee",
  "Institutional Visitation Committee",
  "July Conference Planning Committee",
  "Sports Scouting and Tournament Committee",
  "Nigerian Embassy Liaison",
] as const;

export type NsueCommittee = (typeof NSUE_COMMITTEES)[number];

export const NSUE_OFFICES: NsueOfficeDefinition[] = [
  {
    officeName: "Office of the Presidency",
    icon: "landmark",
    positions: ["President", "Vice President"],
    defaultRole: "president",
  },
  {
    officeName: "Office of the General Secretary",
    icon: "file-text",
    positions: ["General Secretary", "Assistant General Secretary"],
    defaultRole: "general_secretary",
  },
  {
    officeName: "Office of the Education Secretary",
    icon: "graduation-cap",
    positions: [
      "Education Secretary 1",
      "Education Secretary 2",
      "Assistant Educational Secretary",
    ],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the Public Relations Officer (PRO)",
    icon: "megaphone",
    positions: ["PRO 1", "PRO 2"],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the Financial Secretary",
    icon: "wallet",
    positions: ["Financial Secretary", "Treasurer"],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the International Affairs Secretary",
    icon: "globe",
    positions: [
      "International Affairs Secretary",
      "Assistant International Affairs Secretary",
    ],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the Women Affairs Secretary",
    icon: "users-round",
    positions: [
      "Women Affairs Secretary",
      "Assistant Women Affairs Secretary",
    ],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the Social Secretary",
    icon: "calendar-heart",
    positions: ["Social Secretary"],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the Sports Secretary",
    icon: "trophy",
    positions: ["Sports Secretary", "Assistant Sports Secretary"],
    defaultRole: "executive",
  },
];

export const ALL_NSUE_POSITIONS = NSUE_OFFICES.flatMap((o) =>
  o.positions.map((pos) => ({
    position: pos,
    officeName: o.officeName,
    icon: o.icon,
    role:
      pos === "General Secretary"
        ? ("general_secretary" as const)
        : pos === "President"
        ? ("president" as const)
        : ("executive" as const),
  }))
);
