"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PublicShell } from "@/components/public/PublicShell";

interface FreelanceProfile {
  id: string;
  full_name: string;
  headline: string;
  skill_category: string;
  skills: string[];
  university: string;
  rate_egp_or_note: string | null;
  availability: string;
  portfolio_url: string | null;
  contact_whatsapp_or_email: string;
  bio: string;
}

const SKILL_CATEGORIES = [
  "Software & Web",
  "Graphic Design & Video",
  "Translation & Arabic/English",
  "Academic Editing & Research",
  "Photography & Media",
  "Digital Marketing",
  "Other",
];

export default function FreelanceHubPage() {
  const [profiles, setProfiles] = useState<FreelanceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("ALL");
  const [showForm, setShowForm] = useState(false);

  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [skillCategory, setSkillCategory] = useState("Software & Web");
  const [skillsText, setSkillsText] = useState("");
  const [university, setUniversity] = useState("Al-Azhar University");
  const [rateEgpOrNote, setRateEgpOrNote] = useState("");
  const [availability, setAvailability] = useState("Available for Gigs");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [contactWhatsappOrEmail, setContactWhatsappOrEmail] = useState("");
  const [bio, setBio] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set("q", q.trim());
      if (category !== "ALL") qs.set("category", category);
      const res = await fetch(`/api/public/freelance?${qs.toString()}`);
      const json = await res.json();
      setProfiles(json.profiles ?? []);
    } finally {
      setLoading(false);
    }
  }, [q, category]);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/public/freelance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          headline,
          skillCategory,
          skills: skillsText,
          university,
          rateEgpOrNote,
          availability,
          portfolioUrl,
          contactWhatsappOrEmail,
          bio,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit profile");
      setFeedback(json.message);
      setFullName("");
      setHeadline("");
      setSkillsText("");
      setRateEgpOrNote("");
      setPortfolioUrl("");
      setContactWhatsappOrEmail("");
      setBio("");
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicShell theme="notion-neue">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-[660px]">
            <span className="inline-block px-3 py-1 rounded-full bg-[#eef9f5] text-[#134e4a] text-[12px] font-medium">
              NSUE Student Talent &amp; Freelancing Hub
            </span>
            <h1 className="m-0 text-[32px] sm:text-[40px] font-bold tracking-tight text-black">
              Nigerian Student Freelancing Hub
            </h1>
            <p className="m-0 text-[15px] text-[#78736f]">
              Hire skilled Nigerian students in Egypt for software engineering, Arabic/English
              translation, graphic design, video editing, academic formatting, and media coverage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="h-[40px] px-5 rounded-full bg-[#111111] text-white text-[13px] font-medium border-0 cursor-pointer hover:opacity-90"
          >
            {showForm ? "Close Form" : "+ Join as a Freelancer"}
          </button>
        </div>

        {feedback ? (
          <div className="p-4 rounded-[12px] bg-[#eef9f5] border border-[#2a9d8f]/30 text-[#134e4a] text-[14px]">
            {feedback}
          </div>
        ) : null}

        {showForm ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-[16px] border border-[#e3e2e0] bg-white p-6 space-y-4"
          >
            <div className="text-[16px] font-semibold text-black">
              Create Student Freelancer Profile
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Headline / Specialty *
                </label>
                <input
                  type="text"
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., Arabic-English Translator & Editor"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Skill Category *
                </label>
                <select
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  University *
                </label>
                <input
                  type="text"
                  required
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Key Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Next.js, Figma, Video Editing"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Typical Rate / Pricing
                </label>
                <input
                  type="text"
                  value={rateEgpOrNote}
                  onChange={(e) => setRateEgpOrNote(e.target.value)}
                  placeholder="e.g., From 300 EGP / project"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Availability
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
                >
                  <option value="Available for Gigs">Available for Gigs</option>
                  <option value="Part-Time / Weekends">Part-Time / Weekends</option>
                  <option value="Booked Currently">Booked Currently</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Portfolio / LinkedIn / GitHub
                </label>
                <input
                  type="text"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  WhatsApp / Email Contact *
                </label>
                <input
                  type="text"
                  required
                  value={contactWhatsappOrEmail}
                  onChange={(e) => setContactWhatsappOrEmail(e.target.value)}
                  placeholder="+20 1... or email"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                Experience &amp; Services Bio *
              </label>
              <textarea
                rows={3}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Describe past projects, turnaround times, and languages..."
                className="w-full rounded-[10px] border border-[#d6d4d0] p-3 text-[14px]"
              />
            </div>
            {error ? (
              <div className="p-3 rounded-[8px] bg-[#fdeceb] text-[#b01601] text-[13px]">
                {error}
              </div>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="h-[40px] px-6 rounded-full bg-[#111111] text-white text-[13px] font-medium border-0 cursor-pointer"
            >
              {submitting ? "Submitting..." : "Submit Freelancer Profile"}
            </button>
          </form>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search skills, names, universities..."
            className="h-[38px] w-full sm:w-[260px] rounded-full border border-[#d6d4d0] bg-white px-4 text-[13px]"
          />
          <select
            aria-label="Filter freelancers by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-[38px] rounded-full border border-[#d6d4d0] bg-white px-3.5 text-[13px]"
          >
            <option value="ALL">All skill categories</option>
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-[14px] text-[#78736f] py-6">Loading talent profiles...</div>
        ) : profiles.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#d6d4d0] bg-white p-10 text-center space-y-2">
            <div className="text-[16px] font-semibold text-black">
              No approved freelancer profiles match your search yet
            </div>
            <p className="m-0 text-[13px] text-[#78736f]">
              Have a digital, translation, media, or tutoring skill? Submit your profile above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((p) => (
              <div
                key={p.id}
                className="rounded-[16px] border border-[#e3e2e0] bg-white p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#eef9f5] text-[#134e4a] font-medium">
                    {p.skill_category}
                  </span>
                  <span className="text-[#78736f]">{p.availability}</span>
                </div>
                <div className="text-[17px] font-semibold text-black">{p.full_name}</div>
                <div className="text-[13px] font-medium text-[#294575]">{p.headline}</div>
                <div className="text-[12px] text-[#78736f]">{p.university}</div>
                <p className="m-0 text-[13px] text-[#2c2c2b] line-clamp-3">{p.bio}</p>
                {p.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {p.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-full bg-[#f6f5f4] text-[#2c2c2b] text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="pt-2 border-t border-[#eceae6] text-[12px] space-y-1">
                  {p.rate_egp_or_note ? (
                    <div>
                      <strong>Rate:</strong> {p.rate_egp_or_note}
                    </div>
                  ) : null}
                  <div>
                    <strong>Contact:</strong> {p.contact_whatsapp_or_email}
                  </div>
                  {p.portfolio_url ? (
                    <div className="text-[#097fe8] truncate">{p.portfolio_url}</div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
