export type PageFontStyle = "default" | "serif" | "mono";
export type PageSection = "private" | "shared";
export type ThemePreference = "light" | "dark" | "system";

export interface PageAppearance {
  font: PageFontStyle;
  smallText: boolean;
  fullWidth: boolean;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  icon: string;
  slug: string;
  planTier: "free" | "plus" | "business" | "enterprise";
  ownerId: string;
  createdAt: string;
}

export interface PageRecord {
  id: string;
  workspaceId: string;
  parentId: string | null;
  teamspaceId?: string | null;
  isDatabaseRecord?: boolean;
  section: PageSection;
  title: string;
  icon: string;
  cover: string | null;
  appearance: PageAppearance;
  isFavorite: boolean;
  isLocked: boolean;
  isArchived: boolean;
  position: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  lastVisitedAt: string | null;
  deletedAt: string | null;
}

export interface PageTreeNode extends PageRecord {
  children: PageTreeNode[];
}

export interface WorkspaceSnapshot {
  workspaces: WorkspaceSummary[];
  pages: PageRecord[];
  backendMode: "supabase" | "dev-server-store";
}

export interface CreatePageInput {
  workspaceId: string;
  parentId?: string | null;
  section?: PageSection;
  title?: string;
  icon?: string;
}

export interface UpdatePageInput {
  title?: string;
  icon?: string;
  cover?: string | null;
  section?: PageSection;
  appearance?: Partial<PageAppearance>;
  isFavorite?: boolean;
  isLocked?: boolean;
  isArchived?: boolean;
}
