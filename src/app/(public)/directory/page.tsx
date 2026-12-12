"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PublicShell } from "@/components/public/PublicShell";

interface DirectoryListing {
  id: string;
  business_name: string;
  owner_name: string;
  category: string;
  city_or_campus: string;
  description: string;
  whatsapp_or_phone: string;
  instagram_or_website: string | null;
}

const CATEGORIES = [
  "Food & Catering",
  "Fashion & Tailoring",
  "Logistics & Errands",
  "Tech & Design",
  "Tutoring & Translation",
  "Housing & Services",
  "Other",
];

const CITIES = ["Cairo", "Nasr City", "Mansoura", "Alexandria", "Zagazig", "Tanta", "Assiut", "Other"];

export default function BusinessDirectoryPage() {
  const [listings, setListings] = useState<DirectoryListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("ALL");
  const [city, setCity] = useState("ALL");
  const [showForm, setShowForm] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [newCategory, setNewCategory] = useState("Food & Catering");
  const [newCity, setNewCity] = useState("Cairo");
  const [whatsappOrPhone, setWhatsappOrPhone] = useState("");
  const [instagramOrWebsite, setInstagramOrWebsite] = useState("");
  const [instapayReference, setInstapayReference] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set("q", q.trim());
      if (category !== "ALL") qs.set("category", category);
      if (city !== "ALL") qs.set("city", city);
      const res = await fetch(`/api/public/directory?${qs.toString()}`);
      const json = await res.json();
      setListings(json.listings ?? []);
    } finally {
      setLoading(false);
    }
  }, [q, category, city]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/public/directory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          ownerName,
          category: newCategory,
          cityOrCampus: newCity,
          whatsappOrPhone,
          instagramOrWebsite,
          instapayReference,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit listing");
      setFeedback(json.message);
      setBusinessName("");
      setOwnerName("");
      setWhatsappOrPhone("");
      setInstagramOrWebsite("");
      setInstapayReference("");
      setDescription("");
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
            <span className="inline-block px-3 py-1 rounded-full bg-[#eef2ff] text-[#294575] text-[12px] font-medium">
              NSUE Commerce &amp; Student Enterprise · 100 EGP/month
            </span>
            <h1 className="m-0 text-[32px] sm:text-[40px] font-bold tracking-tight text-black">
              Nigerian Student Business Directory
            </h1>
            <p className="m-0 text-[15px] text-[#78736f]">
              Discover trusted Nigerian student-run kitchens, tailors, logistics services, tech
              studios, and tutors across Egypt.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="h-[40px] px-5 rounded-full bg-[#111111] text-white text-[13px] font-medium border-0 cursor-pointer hover:opacity-90"
          >
            {showForm ? "Close Listing Form" : "+ List Your Business (100 EGP/mo)"}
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
              Submit Business Directory Listing (100 EGP / Month)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Naija Kitchen Cairo"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Student Owner Name *
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Owner full name"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Category *
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  City / Campus Area *
                </label>
                <select
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  WhatsApp / Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsappOrPhone}
                  onChange={(e) => setWhatsappOrPhone(e.target.value)}
                  placeholder="+20 1..."
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Instagram / Website
                </label>
                <input
                  type="text"
                  value={instagramOrWebsite}
                  onChange={(e) => setInstagramOrWebsite(e.target.value)}
                  placeholder="@handle or https://..."
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  InstaPay Reference (100 EGP/mo Transfer)
                </label>
                <input
                  type="text"
                  value={instapayReference}
                  onChange={(e) => setInstapayReference(e.target.value)}
                  placeholder="Optional now — verified by Treasurer before publishing"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Business Description *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Products, delivery areas, opening hours..."
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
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
              {submitting ? "Submitting..." : "Submit Business for Verification"}
            </button>
          </form>
        ) : null}

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search businesses, dishes, tutors..."
            className="h-[38px] w-full sm:w-[260px] rounded-full border border-[#d6d4d0] bg-white px-4 text-[13px]"
          />
          <select
            aria-label="Filter directory by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-[38px] rounded-full border border-[#d6d4d0] bg-white px-3.5 text-[13px]"
          >
            <option value="ALL">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter directory by city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-[38px] rounded-full border border-[#d6d4d0] bg-white px-3.5 text-[13px]"
          >
            <option value="ALL">All cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-[14px] text-[#78736f] py-6">Loading directory...</div>
        ) : listings.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#d6d4d0] bg-white p-10 text-center space-y-2">
            <div className="text-[16px] font-semibold text-black">
              No active student businesses match your filter yet
            </div>
            <p className="m-0 text-[13px] text-[#78736f]">
              Own a Nigerian student business in Egypt? Submit your listing for 100 EGP/month to be
              featured here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((item) => (
              <div
                key={item.id}
                className="rounded-[16px] border border-[#e3e2e0] bg-white p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#eef2ff] text-[#294575] font-medium">
                    {item.category}
                  </span>
                  <span className="text-[#78736f]">{item.city_or_campus}</span>
                </div>
                <div className="text-[17px] font-semibold text-black">{item.business_name}</div>
                <div className="text-[12px] text-[#78736f]">By {item.owner_name}</div>
                <p className="m-0 text-[13px] text-[#2c2c2b] line-clamp-3">{item.description}</p>
                <div className="pt-2 border-t border-[#eceae6] text-[12px] space-y-1">
                  <div>
                    <strong>Contact:</strong> {item.whatsapp_or_phone}
                  </div>
                  {item.instagram_or_website ? (
                    <div className="text-[#097fe8] truncate">{item.instagram_or_website}</div>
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
