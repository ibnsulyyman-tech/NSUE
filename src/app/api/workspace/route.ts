import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  createPage,
  createWorkspace,
  duplicatePage,
  getSnapshot,
  movePage,
  permanentlyDeletePage,
  recordVisit,
  restorePage,
  softDeletePage,
  updatePage,
} from "@/lib/workspace/server-store";

function devStoreDisabledResponse() {
  return NextResponse.json(
    { error: "Local dev store is disabled when Supabase is configured." },
    { status: 403 }
  );
}

export async function GET(req: NextRequest) {
  if (isSupabaseConfigured()) return devStoreDisabledResponse();
  const workspaceId = req.nextUrl.searchParams.get("workspaceId") ?? undefined;
  const snapshot = getSnapshot(workspaceId);
  return NextResponse.json({
    ...snapshot,
    backendMode: "dev-server-store",
  });
}

export async function POST(req: NextRequest) {
  if (isSupabaseConfigured()) return devStoreDisabledResponse();
  try {
    const body = await req.json();
    switch (body.action) {
      case "createPage": {
        const page = createPage(body.input);
        return NextResponse.json({ page });
      }
      case "updatePage": {
        const page = updatePage(body.id, body.patch);
        if (!page) {
          return NextResponse.json({ error: "Page not found" }, { status: 404 });
        }
        return NextResponse.json({ page });
      }
      case "duplicatePage": {
        const page = duplicatePage(body.id);
        if (!page) {
          return NextResponse.json({ error: "Page not found" }, { status: 404 });
        }
        return NextResponse.json({ page });
      }
      case "movePage": {
        const page = movePage(body.id, body.targetParentId ?? null, body.targetSection);
        if (!page) {
          return NextResponse.json({ error: "Page not found" }, { status: 404 });
        }
        return NextResponse.json({ page });
      }
      case "softDeletePage": {
        const deleted = softDeletePage(body.id);
        return NextResponse.json({ deleted });
      }
      case "restorePage": {
        const page = restorePage(body.id);
        if (!page) {
          return NextResponse.json({ error: "Page not found" }, { status: 404 });
        }
        return NextResponse.json({ page });
      }
      case "permanentlyDeletePage": {
        const deletedIds = permanentlyDeletePage(body.id);
        return NextResponse.json({ deletedIds });
      }
      case "recordVisit": {
        recordVisit(body.id);
        return NextResponse.json({ ok: true });
      }
      case "createWorkspace": {
        const workspace = createWorkspace(body.name, body.icon);
        return NextResponse.json({ workspace });
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Operation failed" },
      { status: 400 }
    );
  }
}
