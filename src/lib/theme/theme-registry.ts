export type PublicDesignSystem =
  | "notion-neue"
  | "classic-editorial"
  | "developer-cobalt";

export type WorkspaceDesignSystem = "workspace-light" | "workspace-dark";

export type DesignSystemId = PublicDesignSystem | WorkspaceDesignSystem;

export interface ThemeMeta {
  id: DesignSystemId;
  label: string;
  scope: "public" | "workspace";
  ctaRadius: string;
  primaryAccent: string;
  canvasBg: string;
  description: string;
}

export const DESIGN_SYSTEM_REGISTRY: Record<DesignSystemId, ThemeMeta> = {
  "notion-neue": {
    id: "notion-neue",
    label: "Notion Neue",
    scope: "public",
    ctaRadius: "9999.01px",
    primaryAccent: "#000000",
    canvasBg: "#ffffff",
    description:
      "Tatami / notionNeue marketing system with Die Grotesk display scale (80px/54px), #000/#f6f5f4 pill CTAs, and 1252px CSS subgrid.",
  },
  "classic-editorial": {
    id: "classic-editorial",
    label: "Classic Editorial",
    scope: "public",
    ctaRadius: "8px",
    primaryAccent: "#097fe8",
    canvasBg: "#ffffff",
    description:
      "Classic Notion marketing pages (/pricing, /enterprise, /product/ai, /templates) with #097fe8 rounded-rect CTAs and #e6f3fe secondary tint.",
  },
  "developer-cobalt": {
    id: "developer-cobalt",
    label: "Developer Cobalt Blueprint",
    scope: "public",
    ctaRadius: "6px",
    primaryAccent: "#1118a8",
    canvasBg: "#1118a8",
    description:
      "Developer platform (/product/dev) cobalt blueprint theme with high-contrast white on cobalt, bracketed sub-nav, and monospace CLI blocks.",
  },
  "workspace-light": {
    id: "workspace-light",
    label: "Workspace Light",
    scope: "workspace",
    ctaRadius: "6px",
    primaryAccent: "#2783de",
    canvasBg: "#ffffff",
    description:
      "Authenticated Notion workspace light theme (.notion-light-theme) with #f9f8f7 270px sidebar, #2c2c2b ink, and 44px topbar.",
  },
  "workspace-dark": {
    id: "workspace-dark",
    label: "Workspace Dark",
    scope: "workspace",
    ctaRadius: "6px",
    primaryAccent: "#2383e2",
    canvasBg: "#191919",
    description:
      "Authenticated Notion workspace dark theme (.notion-dark-theme) with #191919 canvas, #202020 sidebar, and #f0efed ink.",
  },
};
