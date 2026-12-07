"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui";
import type { WorkspaceDesignSystem } from "@/lib/theme/theme-registry";
import { getWorkspaceRepository } from "@/lib/workspace/repository";
import {
  loadCurrentExecutive,
  loadOfficeDirectory,
  type CurrentExecutiveProfile,
  type OfficeDirectoryEntry,
} from "@/lib/workspace/content-repository";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  CreatePageInput,
  PageRecord,
  PageSection,
  PageTreeNode,
  ThemePreference,
  UpdatePageInput,
  WorkspaceSummary,
} from "@/lib/workspace/types";

interface WorkspaceContextValue {
  workspaces: WorkspaceSummary[];
  activeWorkspace: WorkspaceSummary | null;
  pages: PageRecord[];
  activePages: PageRecord[];
  trashedPages: PageRecord[];
  favoritePages: PageRecord[];
  backendMode: "supabase" | "dev-server-store";
  currentExecutive: CurrentExecutiveProfile | null;
  officeDirectory: OfficeDirectoryEntry[];
  signOut: () => Promise<void>;
  loading: boolean;
  error: string | null;
  themePreference: ThemePreference;
  resolvedTheme: WorkspaceDesignSystem;
  setThemePreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  switchWorkspace: (workspaceId: string) => void;
  createWorkspace: (name: string, icon?: string) => Promise<void>;
  getPageById: (id: string) => PageRecord | undefined;
  getBreadcrumbs: (pageId: string) => PageRecord[];
  getTree: (section: PageSection) => PageTreeNode[];
  createPage: (input: Omit<CreatePageInput, "workspaceId">) => Promise<PageRecord | null>;
  updatePage: (id: string, patch: UpdatePageInput) => Promise<void>;
  duplicatePage: (id: string) => Promise<void>;
  movePage: (id: string, targetParentId: string | null, targetSection?: PageSection) => Promise<void>;
  moveToTrash: (id: string, activePageId?: string) => Promise<void>;
  restoreFromTrash: (id: string) => Promise<void>;
  permanentlyDelete: (id: string, activePageId?: string) => Promise<void>;
  recordVisit: (id: string) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { showToast } = useToast();
  const repo = useMemo(() => getWorkspaceRepository(), []);

  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>("");
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [backendMode, setBackendMode] = useState<"supabase" | "dev-server-store">(
    "dev-server-store"
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [themePreference, setThemePreference] = useState<ThemePreference>("light");
  const [systemDark, setSystemDark] = useState(false);
  const [currentExecutive, setCurrentExecutive] =
    useState<CurrentExecutiveProfile | null>(null);
  const [officeDirectory, setOfficeDirectory] = useState<OfficeDirectoryEntry[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolvedTheme: WorkspaceDesignSystem =
    themePreference === "dark" || (themePreference === "system" && systemDark)
      ? "workspace-dark"
      : "workspace-light";

  const toggleTheme = useCallback(() => {
    setThemePreference((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const refresh = useCallback(
    async (wsId?: string) => {
      try {
        const snap = await repo.getSnapshot();
        setWorkspaces(snap.workspaces);
        setPages(snap.pages);
        setBackendMode(snap.backendMode);
        setActiveWorkspaceId((curr) => {
          if (wsId && snap.workspaces.some((w) => w.id === wsId)) return wsId;
          if (curr && snap.workspaces.some((w) => w.id === curr)) return curr;
          return snap.workspaces[0]?.id ?? "";
        });
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load workspace");
      } finally {
        setLoading(false);
      }
    },
    [repo]
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null,
    [workspaces, activeWorkspaceId]
  );

  useEffect(() => {
    if (!activeWorkspace?.id) return;
    void loadCurrentExecutive(activeWorkspace.id).then(setCurrentExecutive);
    void loadOfficeDirectory(activeWorkspace.id).then(setOfficeDirectory);
  }, [activeWorkspace?.id]);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    router.push("/workspace/login");
    router.refresh();
  }, [router]);

  const wsPages = useMemo(
    () => pages.filter((p) => p.workspaceId === activeWorkspace?.id),
    [pages, activeWorkspace]
  );

  const activePages = useMemo(
    () => wsPages.filter((p) => !p.deletedAt && !p.isArchived),
    [wsPages]
  );

  const trashedPages = useMemo(
    () => wsPages.filter((p) => Boolean(p.deletedAt)),
    [wsPages]
  );

  const favoritePages = useMemo(
    () => activePages.filter((p) => p.isFavorite),
    [activePages]
  );

  const getPageById = useCallback(
    (id: string) => pages.find((p) => p.id === id),
    [pages]
  );

  const getBreadcrumbs = useCallback(
    (pageId: string): PageRecord[] => {
      const chain: PageRecord[] = [];
      const seen = new Set<string>();
      let curr = pages.find((p) => p.id === pageId);
      while (curr && !seen.has(curr.id)) {
        seen.add(curr.id);
        chain.unshift(curr);
        curr = curr.parentId ? pages.find((p) => p.id === curr!.parentId) : undefined;
      }
      return chain;
    },
    [pages]
  );

  const getTree = useCallback(
    (section: PageSection): PageTreeNode[] => {
      const scoped = activePages.filter(
        (p) => p.section === section && !p.isDatabaseRecord
      );
      const map = new Map<string, PageTreeNode>();
      for (const p of scoped) {
        map.set(p.id, { ...p, children: [] });
      }
      const roots: PageTreeNode[] = [];
      for (const node of map.values()) {
        if (node.parentId && map.has(node.parentId)) {
          map.get(node.parentId)!.children.push(node);
        } else {
          roots.push(node);
        }
      }
      return roots;
    },
    [activePages]
  );

  const switchWorkspace = useCallback(
    (workspaceId: string) => {
      setActiveWorkspaceId(workspaceId);
      router.push("/workspace");
    },
    [router]
  );

  const createWorkspace = useCallback(
    async (name: string, icon?: string) => {
      const ws = await repo.createWorkspace(name, icon);
      await refresh(ws.id);
      showToast(`Created workspace "${ws.name}"`);
      router.push("/workspace");
    },
    [repo, refresh, router, showToast]
  );

  const createPage = useCallback(
    async (input: Omit<CreatePageInput, "workspaceId">) => {
      if (!activeWorkspace) {
        showToast("Workspace is still loading. Please try again.");
        return null;
      }
      try {
        const created = await repo.createPage({
          ...input,
          workspaceId: activeWorkspace.id,
        });
        await refresh();
        router.push(`/workspace/${created.id}`);
        return created;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not create page");
        return null;
      }
    },
    [activeWorkspace, repo, refresh, router, showToast]
  );

  const updatePage = useCallback(
    async (id: string, patch: UpdatePageInput) => {
      try {
        const updated = await repo.updatePage(id, patch);
        setPages((prev) => prev.map((p) => (p.id === id ? updated : p)));
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not update page");
      }
    },
    [repo, showToast]
  );

  const duplicatePage = useCallback(
    async (id: string) => {
      try {
        const copy = await repo.duplicatePage(id);
        await refresh();
        showToast(`Created copy "${copy.title}"`);
        router.push(`/workspace/${copy.id}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not copy page");
      }
    },
    [repo, refresh, router, showToast]
  );

  const movePage = useCallback(
    async (
      id: string,
      targetParentId: string | null,
      targetSection?: PageSection
    ) => {
      await repo.movePage(id, targetParentId, targetSection);
      await refresh();
      showToast("Page moved");
    },
    [repo, refresh, showToast]
  );

  const moveToTrash = useCallback(
    async (id: string, activePageId?: string) => {
      try {
        await repo.softDeletePage(id);
        await refresh();
        showToast("Moved to Trash");
        if (activePageId === id) {
          router.push("/workspace");
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not move to Trash");
      }
    },
    [repo, refresh, router, showToast]
  );

  const restoreFromTrash = useCallback(
    async (id: string) => {
      const restored = await repo.restorePage(id);
      await refresh();
      showToast(`Restored "${restored.title}"`);
    },
    [repo, refresh, showToast]
  );

  const permanentlyDelete = useCallback(
    async (id: string, activePageId?: string) => {
      await repo.permanentlyDeletePage(id);
      await refresh();
      showToast("Permanently deleted");
      if (activePageId === id) {
        router.push("/workspace");
      }
    },
    [repo, refresh, router, showToast]
  );

  const recordVisit = useCallback(
    async (id: string) => {
      await repo.recordVisit(id);
    },
    [repo]
  );

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        pages,
        activePages,
        trashedPages,
        favoritePages,
        backendMode,
        currentExecutive,
        officeDirectory,
        signOut,
        loading,
        error,
        themePreference,
        resolvedTheme,
        setThemePreference,
        toggleTheme,
        switchWorkspace,
        createWorkspace,
        getPageById,
        getBreadcrumbs,
        getTree,
        createPage,
        updatePage,
        duplicatePage,
        movePage,
        moveToTrash,
        restoreFromTrash,
        permanentlyDelete,
        recordVisit,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
