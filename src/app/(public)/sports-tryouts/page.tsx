"use client";

import React, { useState } from "react";
import { PublicShell } from "@/components/public/PublicShell";

export default function SportsTryoutsPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [university, setUniversity] = useState("Al-Azhar University");
  const [sport, setSport] = useState("Football");
  const [positionOrEvent, setPositionOrEvent] = useState("");
  const [experienceNote, setExperienceNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);
    try {
      const res = await fetch("/api/public/tryouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          university,
          sport,
          positionOrEvent,
          experienceNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      setSuccess(
        `Registered for ${sport} tryouts! The NSUE Sports Secretary and Scouting Committee will contact you with trial dates.`
      );
      setFullName("");
      setEmail("");
      setPhone("");
      setPositionOrEvent("");
      setExperienceNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit form");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicShell theme="notion-neue">
      <div className="mx-auto max-w-[780px] px-4 sm:px-6 py-12 space-y-6">
        <div className="space-y-2">
          <h1 className="m-0 text-[32px] sm:text-[40px] font-bold tracking-tight text-black">
            NSUE Sports &amp; Athletics Tryouts
          </h1>
          <p className="m-0 text-[15px] text-[#78736f]">
            Register to represent Nigerian students in Egypt across inter-university football
            tournaments, basketball, volleyball, track &amp; field, and indoor games.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[16px] border border-[#e3e2e0] bg-white p-6 md:p-8 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                Email *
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
                WhatsApp / Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20 ..."
                className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                University / Campus *
              </label>
              <select
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
              >
                <option value="Al-Azhar University">Al-Azhar University</option>
                <option value="Cairo University">Cairo University</option>
                <option value="Ain Shams University">Ain Shams University</option>
                <option value="Alexandria University">Alexandria University</option>
                <option value="Mansoura University">Mansoura University</option>
                <option value="Zagazig University">Zagazig University</option>
                <option value="Assiut University">Assiut University</option>
                <option value="Other Egyptian Institution">Other Egyptian Institution</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                Sport *
              </label>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
              >
                <option value="Football">Football</option>
                <option value="Basketball">Basketball</option>
                <option value="Volleyball">Volleyball</option>
                <option value="Athletics / Track">Athletics / Track</option>
                <option value="Table Tennis">Table Tennis</option>
                <option value="Badminton">Badminton</option>
                <option value="Chess / Scrabble">Chess / Scrabble</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
                Position / Event
              </label>
              <input
                type="text"
                value={positionOrEvent}
                onChange={(e) => setPositionOrEvent(e.target.value)}
                placeholder="e.g., Striker, Center Back, 100m"
                className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
              Previous Experience / Notes
            </label>
            <textarea
              rows={3}
              value={experienceNote}
              onChange={(e) => setExperienceNote(e.target.value)}
              placeholder="Any prior club, faculty, or inter-university experience..."
              className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
            />
          </div>

          {error ? (
            <div className="p-3 rounded-[8px] bg-[#fef3f2] text-[#b01601] text-[13px]">
              {error}
            </div>
          ) : null}
          {success ? (
            <div className="p-3 rounded-[8px] bg-[#d0f4d8] text-[#0f6220] text-[13px]">
              {success}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-[8px] bg-black text-white px-5 py-2.5 text-[14px] font-semibold hover:bg-[#2c2c2b] disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Submitting..." : "Register for Tryouts"}
          </button>
        </form>
      </div>
    </PublicShell>
  );
}
