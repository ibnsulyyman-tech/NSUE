"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { getButtonClasses, useToast } from "@/components/ui";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { slugifyTitle, type PublicPostRecord } from "@/lib/public/site-data";

type PostKind = "news" | "blog" | "event" | "help";

export function ProPublishingStudio({ workspaceId }: { workspaceId: string }) {
  const { showToast } = useToast();
  const [kind, setKind] = useState<PostKind>("news");
  const [posts, setPosts] = useState<PublicPostRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Composer state
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState("Union Update");
  const [body, setBody] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);

  const loadPosts = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase
        .from("public_posts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("kind", kind)
        .order("published_at", { ascending: false });
      setPosts((data ?? []) as PublicPostRecord[]);
    } finally {
      setLoading(false);
    }
  }, [workspaceId, kind]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !isSupabaseConfigured() || saving) return;
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("public_posts").insert({
        workspace_id: workspaceId,
        kind,
        slug: slugifyTitle(title),
        title: title.trim(),
        tagline: tagline.trim(),
        category: category.trim() || "General",
        body: body.trim(),
        event_date: kind === "event" && eventDate ? eventDate : null,
        location: kind === "event" && location ? location.trim() : null,
        is_published: true,
        published_at: new Date().toISOString(),
      });
      if (error) throw error;
      setTitle("");
      setTagline("");
      setBody("");
      setEventDate("");
      setLocation("");
      showToast("Published to NSUE public site");
      await loadPosts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("public_posts").delete().eq("id", id);
    if (error) {
      showToast(error.message);
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    showToast("Post removed");
  };

  return (
    <section className="mt-8 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Megaphone size={17} className="text-[var(--ds-text-active)]" />
          <h3
            className="m-0 text-[16px] font-medium text-[var(--ds-text-primary)]"
            style={{ fontFamily: "var(--ds-font-display)" }}
          >
            Website Posts &amp; Events
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "news", label: "News" },
              { id: "blog", label: "Blog" },
              { id: "event", label: "Events" },
              { id: "help", label: "Help" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setKind(t.id)}
              className={`h-[30px] px-3 rounded-full text-[12px] font-medium cursor-pointer border transition-colors ${
                kind === t.id
                  ? "bg-[var(--ds-btn-secondary-bg)] text-[var(--ds-text-active)] border-[#008751]/30"
                  : "bg-transparent text-[var(--ds-text-muted)] border-transparent hover:bg-[var(--ds-bg-hover)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handlePublish} className="space-y-3">
          <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
            Write a new {kind} post
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline..."
            className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Short summary..."
              className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            />
          </div>
          {kind === "event" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Venue / Campus..."
                className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
          ) : null}
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write the full update or announcement..."
            className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
          />
          <button
            type="submit"
            disabled={saving}
            className={getButtonClasses({ variant: "primary", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            <Plus size={15} />
            <span>{saving ? "Posting..." : "Post to website"}</span>
          </button>
        </form>

        <div className="space-y-2.5">
          <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
            Posted {kind} ({posts.length})
          </div>
          {loading ? (
            <div className="text-[13px] text-[var(--ds-text-muted)]">
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div className="p-4 rounded-[12px] border border-dashed border-[var(--ds-border-hairline)] text-[13px] text-[var(--ds-text-muted)]">
              No published {kind} entries yet.
            </div>
          ) : (
            <ul className="m-0 p-0 list-none divide-y divide-[var(--ds-border-hairline)] max-h-[320px] overflow-y-auto border border-[var(--ds-border-hairline)] rounded-[12px]">
              {posts.map((p) => (
                <li
                  key={p.id}
                  className="p-3 flex items-center justify-between gap-2 text-[13px]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--ds-text-primary)] truncate">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-[var(--ds-text-muted)]">
                      {p.category} ·{" "}
                      {new Date(p.published_at).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(p.id)}
                    aria-label={`Delete ${p.title}`}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center border-0 bg-transparent text-[#b01601] hover:bg-[#fdd3cd]/40 cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
