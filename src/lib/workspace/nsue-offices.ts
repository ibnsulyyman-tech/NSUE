// Canonical 9-Office NSUE Structure from docs/nsue-migration/executive-offices.md

export interface NsueOfficeDefinition {
  officeName: string;
  icon: string;
  positions: string[];
  defaultRole: "general_secretary" | "president" | "executive";
}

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
    positions: ["Education Secretary 1", "Education Secretary 2"],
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
    positions: ["Financial Secretary"],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the International Affairs Secretary",
    icon: "globe",
    positions: ["International Affairs Secretary"],
    defaultRole: "executive",
  },
  {
    officeName: "Office of the Women Affairs Secretary",
    icon: "users-round",
    positions: ["Women Affairs Secretary"],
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
    positions: ["Sports Secretary"],
    defaultRole: "executive",
  },
];

export const ALL_NSUE_POSITIONS = NSUE_OFFICES.flatMap((o) =>
  o.positions.map((pos) => ({
    position: pos,
    officeName: o.officeName,
    icon: o.icon,
    role: pos === "General Secretary" ? ("general_secretary" as const) : pos === "President" ? ("president" as const) : ("executive" as const),
  }))
);
