"use client";

import React, { useState } from "react";

export function SupportIntakeForm() {
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [university, setUniversity] = useState("Al-Azhar University");
  const [category, setCategory] = useState("Academic / University Issue");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [isPoliceArrest, setIsPoliceArrest] = useState(false);
  const [isWomenPrivate, setIsWomenPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResultMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/public/support-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          studentEmail,
          studentPhone,
          university,
          category,
          subject,
          details,
          isPoliceArrest,
          isWomenPrivate,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Submission failed");

      setResultMsg(
        isPoliceArrest
          ? "Urgent alert sent to the President, General Secretary, and Nigerian Embassy Liaison Team."
          : "Your request has been logged and routed to your Campus Representative and NSUE Secretariat."
      );
      setSubject("");
      setDetails("");
      setIsPoliceArrest(false);
      setIsWomenPrivate(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not submit form");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[16px] border border-[#e3e2e0] bg-white p-6 md:p-8 space-y-4"
    >
      <div>
        <h2 className="m-0 text-[22px] font-bold text-black">
          Student Feedback &amp; Support Intake
        </h2>
        <p className="mt-1 mb-0 text-[14px] text-[#78736f]">
          Routine campus issues route to your University Representative first. Confirmed police
          arrests immediately alert the President, General Secretary, and Embassy Liaison Team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Your full name"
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
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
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
            value={studentPhone}
            onChange={(e) => setStudentPhone(e.target.value)}
            placeholder="+20 ..."
            className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
            University / Secondary School *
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
            <option value="Secondary School">Secondary School</option>
            <option value="Other Egyptian Institution">Other Egyptian Institution</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px] bg-white"
          >
            <option value="Academic / University Issue">Academic / University Issue</option>
            <option value="Residency / Iqama & Embassy">Residency / Iqama &amp; Embassy</option>
            <option value="Accommodation & Welfare">Accommodation &amp; Welfare</option>
            <option value="Union Feedback / Suggestion">Union Feedback / Suggestion</option>
            <option value="Police Arrest / Detention">Police Arrest / Detention</option>
          </select>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
            Subject *
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of the issue or feedback"
            className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-[#2c2c2b] mb-1">
          Details *
        </label>
        <textarea
          rows={4}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Provide relevant details, location, or urgency..."
          className="w-full rounded-[8px] border border-[#d6d4d0] px-3 py-2 text-[14px]"
        />
      </div>

      <div className="flex flex-wrap gap-4 text-[13px] text-[#2c2c2b]">
        <label className="flex items-center gap-2 cursor-pointer font-medium text-[#b01601]">
          <input
            type="checkbox"
            checked={isPoliceArrest}
            onChange={(e) => setIsPoliceArrest(e.target.checked)}
          />
          Urgent: Confirmed Police Arrest / Detention (Alerts Embassy Liaison)
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isWomenPrivate}
            onChange={(e) => setIsWomenPrivate(e.target.checked)}
          />
          Confidential Women&apos;s Affairs Welfare Case
        </label>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-[8px] bg-[#fef3f2] text-[#b01601] text-[13px]">
          {errorMsg}
        </div>
      )}
      {resultMsg && (
        <div className="p-3 rounded-[8px] bg-[#d0f4d8] text-[#0f6220] text-[13px]">
          {resultMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center rounded-[8px] bg-black text-white px-5 py-2.5 text-[14px] font-semibold hover:bg-[#2c2c2b] disabled:opacity-50 cursor-pointer"
      >
        {submitting ? "Submitting..." : "Submit to NSUE Secretariat"}
      </button>
    </form>
  );
}
