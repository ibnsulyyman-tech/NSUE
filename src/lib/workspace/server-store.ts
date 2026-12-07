import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  CreatePageInput,
  PageRecord,
  PageSection,
  UpdatePageInput,
  WorkspaceSummary,
} from "./types";

interface DevStoreState {
  workspaces: WorkspaceSummary[];
  pages: PageRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "workspace-dev-store.json");
const DEV_OWNER_ID = "00000000-0000-0000-0000-000000000001";

function createInitialState(): DevStoreState {
  const now = new Date().toISOString();
  const wsPrimary = "ws-personal";
  const wsTeam = "ws-sandbox";

  return {
    workspaces: [
      {
        id: wsPrimary,
        name: "Personal Workspace",
        icon: "🏠",
        slug: "personal-workspace",
        planTier: "free",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
      },
      {
        id: wsTeam,
        name: "Team Sandbox",
        icon: "🚀",
        slug: "team-sandbox",
        planTier: "plus",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
      },
    ],
    pages: [
      {
        id: "page-welcome",
        workspaceId: wsPrimary,
        parentId: null,
        section: "private",
        title: "Welcome to Notion",
        icon: "👋",
        cover: "linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)",
        appearance: { font: "default", smallText: false, fullWidth: false },
        isFavorite: false,
        isLocked: false,
        isArchived: false,
        position: "a0",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
        updatedAt: now,
        lastVisitedAt: now,
        deletedAt: null,
      },
      {
        id: "page-getting-started",
        workspaceId: wsPrimary,
        parentId: "page-welcome",
        section: "private",
        title: "Getting Started Guide",
        icon: "📘",
        cover: null,
        appearance: { font: "default", smallText: false, fullWidth: false },
        isFavorite: false,
        isLocked: false,
        isArchived: false,
        position: "a0",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
        updatedAt: now,
        lastVisitedAt: now,
        deletedAt: null,
      },
      {
        id: "page-tasks",
        workspaceId: wsPrimary,
        parentId: null,
        section: "private",
        title: "To Do List",
        icon: "✅",
        cover: null,
        appearance: { font: "default", smallText: false, fullWidth: false },
        isFavorite: true,
        isLocked: false,
        isArchived: false,
        position: "a1",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
        updatedAt: now,
        lastVisitedAt: now,
        deletedAt: null,
      },
      {
        id: "page-shared-handbook",
        workspaceId: wsPrimary,
        parentId: null,
        section: "shared",
        title: "Team Handbook",
        icon: "📚",
        cover: "linear-gradient(120deg, #fccb90 0%, #d57eeb 100%)",
        appearance: { font: "default", smallText: false, fullWidth: false },
        isFavorite: false,
        isLocked: false,
        isArchived: false,
        position: "a0",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
        updatedAt: now,
        lastVisitedAt: null,
        deletedAt: null,
      },
      {
        id: "page-sandbox-overview",
        workspaceId: wsTeam,
        parentId: null,
        section: "shared",
        title: "Sandbox Overview",
        icon: "🧪",
        cover: null,
        appearance: { font: "default", smallText: false, fullWidth: false },
        isFavorite: false,
        isLocked: false,
        isArchived: false,
        position: "a0",
        ownerId: DEV_OWNER_ID,
        createdAt: now,
        updatedAt: now,
        lastVisitedAt: now,
        deletedAt: null,
      },
    ],
  };
}

function readStore(): DevStoreState {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const init = createInitialState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(init, null, 2), "utf-8");
    return init;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf-8");
  return JSON.parse(raw) as DevStoreState;
}

function writeStore(state: DevStoreState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), "utf-8");
}

function collectDescendantIds(pages: PageRecord[], rootId: string): Set<string> {
  const result = new Set<string>([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of pages) {
      if (p.parentId && result.has(p.parentId) && !result.has(p.id)) {
        result.add(p.id);
        changed = true;
      }
    }
  }
  return result;
}

export function getSnapshot(workspaceId?: string): DevStoreState {
  const store = readStore();
  if (!workspaceId) return store;
  return {
    workspaces: store.workspaces,
    pages: store.pages.filter((p) => p.workspaceId === workspaceId),
  };
}

export function createPage(input: CreatePageInput): PageRecord {
  const store = readStore();
  const now = new Date().toISOString();
  const parent = input.parentId
    ? store.pages.find((p) => p.id === input.parentId)
    : undefined;

  const page: PageRecord = {
    id: `page-${crypto.randomUUID().slice(0, 8)}`,
    workspaceId: input.workspaceId,
    parentId: input.parentId ?? null,
    section: parent?.section ?? input.section ?? "private",
    title: input.title?.trim() || "Untitled",
    icon: input.icon || "📄",
    cover: null,
    appearance: { font: "default", smallText: false, fullWidth: false },
    isFavorite: false,
    isLocked: false,
    isArchived: false,
    position: `z${Date.now()}`,
    ownerId: DEV_OWNER_ID,
    createdAt: now,
    updatedAt: now,
    lastVisitedAt: now,
    deletedAt: null,
  };
  store.pages.push(page);
  writeStore(store);
  return page;
}

export function updatePage(id: string, patch: UpdatePageInput): PageRecord | null {
  const store = readStore();
  const idx = store.pages.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const current = store.pages[idx];
  const updated: PageRecord = {
    ...current,
    ...patch,
    appearance: patch.appearance
      ? { ...current.appearance, ...patch.appearance }
      : current.appearance,
    updatedAt: new Date().toISOString(),
  };
  store.pages[idx] = updated;
  writeStore(store);
  return updated;
}

export function duplicatePage(id: string): PageRecord | null {
  const store = readStore();
  const src = store.pages.find((p) => p.id === id);
  if (!src) return null;

  const now = new Date().toISOString();
  const copy: PageRecord = {
    ...src,
    id: `page-${crypto.randomUUID().slice(0, 8)}`,
    title: `${src.title} (Copy)`,
    isFavorite: false,
    position: `z${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    lastVisitedAt: now,
    deletedAt: null,
  };
  store.pages.push(copy);
  writeStore(store);
  return copy;
}

export function movePage(
  id: string,
  targetParentId: string | null,
  targetSection?: PageSection
): PageRecord | null {
  const store = readStore();
  const idx = store.pages.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  // Prevent cycles
  if (targetParentId) {
    const descendants = collectDescendantIds(store.pages, id);
    if (descendants.has(targetParentId)) {
      throw new Error("Cannot move a page into itself or its own descendant.");
    }
  }

  const parent = targetParentId
    ? store.pages.find((p) => p.id === targetParentId)
    : undefined;
  const nextSection = parent?.section ?? targetSection ?? store.pages[idx].section;

  const descendants = collectDescendantIds(store.pages, id);
  const now = new Date().toISOString();
  store.pages = store.pages.map((p) => {
    if (p.id === id) {
      return {
        ...p,
        parentId: targetParentId,
        section: nextSection,
        updatedAt: now,
      };
    }
    if (descendants.has(p.id)) {
      return { ...p, section: nextSection, updatedAt: now };
    }
    return p;
  });

  writeStore(store);
  return store.pages.find((p) => p.id === id) ?? null;
}

export function softDeletePage(id: string): PageRecord[] {
  const store = readStore();
  const descendants = collectDescendantIds(store.pages, id);
  const now = new Date().toISOString();
  store.pages = store.pages.map((p) =>
    descendants.has(p.id) ? { ...p, deletedAt: now, updatedAt: now } : p
  );
  writeStore(store);
  return store.pages.filter((p) => descendants.has(p.id));
}

export function restorePage(id: string): PageRecord | null {
  const store = readStore();
  const target = store.pages.find((p) => p.id === id);
  if (!target) return null;

  // If parent is also deleted, detach restored page to root so it doesn't vanish
  const parent = target.parentId
    ? store.pages.find((p) => p.id === target.parentId)
    : undefined;
  const nextParentId = parent && !parent.deletedAt ? target.parentId : null;

  const descendants = collectDescendantIds(store.pages, id);
  const now = new Date().toISOString();
  store.pages = store.pages.map((p) => {
    if (p.id === id) {
      return { ...p, parentId: nextParentId, deletedAt: null, updatedAt: now };
    }
    if (descendants.has(p.id)) {
      return { ...p, deletedAt: null, updatedAt: now };
    }
    return p;
  });

  writeStore(store);
  return store.pages.find((p) => p.id === id) ?? null;
}

export function permanentlyDeletePage(id: string): string[] {
  const store = readStore();
  const descendants = collectDescendantIds(store.pages, id);
  store.pages = store.pages.filter((p) => !descendants.has(p.id));
  writeStore(store);
  return Array.from(descendants);
}

export function recordVisit(id: string): void {
  const store = readStore();
  const idx = store.pages.findIndex((p) => p.id === id);
  if (idx === -1) return;
  store.pages[idx] = {
    ...store.pages[idx],
    lastVisitedAt: new Date().toISOString(),
  };
  writeStore(store);
}

export function createWorkspace(name: string, icon = "🏢"): WorkspaceSummary {
  const store = readStore();
  const now = new Date().toISOString();
  const ws: WorkspaceSummary = {
    id: `ws-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim() || "New Workspace",
    icon,
    slug: `ws-${Date.now()}`,
    planTier: "free",
    ownerId: DEV_OWNER_ID,
    createdAt: now,
  };
  store.workspaces.push(ws);
  writeStore(store);
  return ws;
}
