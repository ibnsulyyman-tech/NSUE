"use client";

import React, { useState } from "react";
import { PublicShell } from "@/components/public/PublicShell";

interface TrackedCard {
  id: string;
  reference_code: string;
  full_name: string;
  university: string;
  card_fee_egp: number;
  payment_mode: string;
  instapay_reference: string | null;
  payment_status: string;
  card_status: string;
  created_at: string;
}

const UNIVERSITIES = [
  "Al-Azhar University",
  "Cairo University",
  "Ain Shams University",
  "Alexandria University",
  "Mansoura University",
  "Zagazig University",
  "Tanta University",
  "Helwan University",
  "Assiut University",
  "Benha University",
  "Other Egyptian University / Secondary School",
];

export default function IdCardPortalPage() {
  const [mode, setMode] = useState<"apply" | "track">("apply");

  // Apply form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [university, setUniversity] = useState("Al-Azhar University");
  const [facultyOrLevel, setFacultyOrLevel] = useState("");
  const [passportLast4, setPassportLast4] = useState("");
  const [paymentMode, setPaymentMode] = useState<"pay_later" | "pay_now_instapay">("pay_later");
  const [instapayReference, setInstapayReference] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCard, setCreatedCard] = useState<TrackedCard | null>(null);

  // Track & Upload Proof state
  const [lookupRef, setLookupRef] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [trackedCard, setTrackedCard] = useState<TrackedCard | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [uploadRef, setUploadRef] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setCreatedCard(null);
    try {
      const fd = new FormData();
      fd.set("action", "apply");
      fd.set("fullName", fullName);
      fd.set("email", email);
      fd.set("phone", phone);
      fd.set("university", university);
      fd.set("facultyOrLevel", facultyOrLevel);
      fd.set("passportLast4", passportLast4);
      fd.set("paymentMode", paymentMode);
      fd.set("instapayReference", instapayReference);
      if (proofFile) {
        fd.set("proofFile", proofFile);
      }

      const res = await fetch("/api/public/id-cards", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Application failed");
      setCreatedCard(json.application as TrackedCard);
      setLookupRef(json.application?.reference_code || "");
      setLookupEmail(email);
      setFullName("");
      setPhone("");
      setFacultyOrLevel("");
      setPassportLast4("");
      setInstapayReference("");
      setProofFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit ID card application");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackLoading(true);
    setTrackError(null);
    setUploadSuccess(null);
    setTrackedCard(null);
    try {
      const qs = new URLSearchParams({
        ref: lookupRef.trim(),
        email: lookupEmail.trim(),
      });
      const res = await fetch(`/api/public/id-cards?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Application not found");
      setTrackedCard(json.application as TrackedCard);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setTrackLoading(false);
    }
  };

  const handleUploadLaterProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackedCard) return;
    setTrackLoading(true);
    setTrackError(null);
    setUploadSuccess(null);
    try {
      const fd = new FormData();
      fd.set("action", "upload_proof");
      fd.set("referenceCode", trackedCard.reference_code);
      fd.set("email", lookupEmail.trim());
      fd.set("instapayReference", uploadRef);
      if (uploadFile) fd.set("proofFile", uploadFile);

      const res = await fetch("/api/public/id-cards", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Proof upload failed");
      setTrackedCard({
        ...trackedCard,
        payment_status: json.application.payment_status,
        card_status: json.application.card_status,
      });
      setUploadSuccess("InstaPay proof submitted! Pending Treasurer verification.");
      setUploadRef("");
      setUploadFile(null);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : "Could not upload proof");
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <PublicShell theme="notion-neue">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 py-12 space-y-6">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#eef2ff] text-[#294575] text-[12px] font-medium">
            NSUE Identity Card Committee · Official Registration
          </span>
          <h1 className="m-0 text-[32px] sm:text-[40px] font-bold tracking-tight text-black">
            Nigerian Student Identity Card Portal
          </h1>
          <p className="m-0 text-[15px] text-[#78736f]">
            Apply online in minutes — choose <strong>Apply &amp; Pay Later</strong> to reserve your
            reference code right away, or upload your <strong>InstaPay</strong> payment proof
            (150 EGP fee) for Treasurer verification before printing.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("apply")}
            className={`h-[38px] px-4 rounded-full text-[13px] font-medium border cursor-pointer transition-colors ${
              mode === "apply"
                ? "bg-[#111111] text-white border-[#111111]"
                : "bg-white text-[#2c2c2b] border-[#d6d4d0] hover:bg-[#f6f5f4]"
            }`}
          >
            New ID Card Application
          </button>
          <button
            type="button"
            onClick={() => setMode("track")}
            className={`h-[38px] px-4 rounded-full text-[13px] font-medium border cursor-pointer transition-colors ${
              mode === "track"
                ? "bg-[#111111] text-white border-[#111111]"
                : "bg-white text-[#2c2c2b] border-[#d6d4d0] hover:bg-[#f6f5f4]"
            }`}
          >
            Track Status / Upload InstaPay Proof
          </button>
        </div>

        {mode === "apply" ? (
          <form
            onSubmit={handleApply}
            className="rounded-[16px] border border-[#e3e2e0] bg-white p-6 md:p-8 space-y-4"
          >
            {createdCard ? (
              <div className="rounded-[12px] border border-[#2a9d8f]/30 bg-[#eef9f5] p-4 space-y-2">
                <div className="text-[14px] font-semibold text-[#134e4a]">
                  Application Registered — Save Your Reference Code
                </div>
                <div className="text-[22px] font-bold tracking-wide text-black">
                  {createdCard.reference_code}
                </div>
                <p className="m-0 text-[13px] text-[#2c2c2b]">
                  Payment status: <strong>{createdCard.payment_status}</strong> · Card stage:{" "}
                  <strong>{createdCard.card_status}</strong>. Use your Reference Code and Email in
                  the <em>Track Status / Upload InstaPay Proof</em> tab anytime.
                </p>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                  Full Name (as on Passport) *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full legal name"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                  WhatsApp / Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+20 1..."
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                  University / Institution *
                </label>
                <select
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
                >
                  {UNIVERSITIES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                  Faculty &amp; Academic Level
                </label>
                <input
                  type="text"
                  value={facultyOrLevel}
                  onChange={(e) => setFacultyOrLevel(e.target.value)}
                  placeholder="e.g., Medicine Year 3 / Arabic Institute"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                  Last 4 Characters of Passport / Iqama
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={passportLast4}
                  onChange={(e) => setPassportLast4(e.target.value)}
                  placeholder="e.g., 4821"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#eceae6] space-y-3">
              <div className="text-[13px] font-semibold text-[#2c2c2b]">
                Payment Option (150 EGP Standard Student ID Card)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-start gap-2.5 p-3 rounded-[10px] border border-[#d6d4d0] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={paymentMode === "pay_later"}
                    onChange={() => setPaymentMode("pay_later")}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-black">Apply &amp; Pay Later</div>
                    <div className="text-[12px] text-[#78736f]">
                      Reserve your reference code today and upload your InstaPay receipt later.
                    </div>
                  </div>
                </label>
                <label className="flex items-start gap-2.5 p-3 rounded-[10px] border border-[#d6d4d0] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={paymentMode === "pay_now_instapay"}
                    onChange={() => setPaymentMode("pay_now_instapay")}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-black">
                      Pay Now via InstaPay
                    </div>
                    <div className="text-[12px] text-[#78736f]">
                      Attach your InstaPay screenshot/PDF now for faster Treasurer verification.
                    </div>
                  </div>
                </label>
              </div>

              {paymentMode === "pay_now_instapay" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[12px] bg-[#f8f7f5] p-4 border border-[#e3e2e0]">
                  <div>
                    <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                      InstaPay Reference / Sender Handle
                    </label>
                    <input
                      type="text"
                      value={instapayReference}
                      onChange={(e) => setInstapayReference(e.target.value)}
                      placeholder="e.g., IPA-882910 or @handle"
                      className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[13px] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                      Upload InstaPay Screenshot or PDF (max 8 MB)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                      className="w-full text-[13px]"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {error ? (
              <div className="p-3 rounded-[8px] bg-[#fdeceb] text-[#b01601] text-[13px]">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="h-[42px] px-6 rounded-full bg-[#111111] text-white text-[14px] font-medium border-0 cursor-pointer hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? "Submitting application..." : "Submit ID Card Application"}
            </button>
          </form>
        ) : (
          <div className="rounded-[16px] border border-[#e3e2e0] bg-white p-6 md:p-8 space-y-5">
            <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Reference Code *
                </label>
                <input
                  type="text"
                  required
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder="NSUE-ID-XXXXXX"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2c2c2b] mb-1">
                  Application Email *
                </label>
                <input
                  type="email"
                  required
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
                />
              </div>
              <button
                type="submit"
                disabled={trackLoading}
                className="h-[40px] px-5 rounded-full bg-[#111111] text-white text-[13px] font-medium border-0 cursor-pointer"
              >
                {trackLoading ? "Checking..." : "Check Status"}
              </button>
            </form>

            {trackError ? (
              <div className="p-3 rounded-[8px] bg-[#fdeceb] text-[#b01601] text-[13px]">
                {trackError}
              </div>
            ) : null}
            {uploadSuccess ? (
              <div className="p-3 rounded-[8px] bg-[#eef9f5] text-[#134e4a] text-[13px]">
                {uploadSuccess}
              </div>
            ) : null}

            {trackedCard ? (
              <div className="rounded-[12px] border border-[#e3e2e0] bg-[#faf9f7] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[12px] text-[#78736f]">{trackedCard.reference_code}</div>
                    <div className="text-[17px] font-semibold text-black">
                      {trackedCard.full_name} — {trackedCard.university}
                    </div>
                  </div>
                  <div className="flex gap-2 text-[12px]">
                    <span className="px-2.5 py-1 rounded-full bg-[#eef2ff] text-[#294575] font-medium">
                      Payment: {trackedCard.payment_status}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#e8f5e9] text-[#1b5e20] font-medium">
                      Card: {trackedCard.card_status}
                    </span>
                  </div>
                </div>

                {trackedCard.payment_status !== "Verified by Treasurer" ? (
                  <form
                    onSubmit={handleUploadLaterProof}
                    className="pt-3 border-t border-[#e3e2e0] space-y-3"
                  >
                    <div className="text-[13px] font-medium text-black">
                      Upload / Update InstaPay Payment Proof
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={uploadRef}
                        onChange={(e) => setUploadRef(e.target.value)}
                        placeholder="InstaPay reference / handle"
                        className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[13px] bg-white"
                      />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                        className="w-full text-[13px]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={trackLoading}
                      className="h-[36px] px-4 rounded-full bg-[#097fe8] text-white text-[13px] font-medium border-0 cursor-pointer"
                    >
                      Submit Payment Proof
                    </button>
                  </form>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
