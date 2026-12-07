"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";

type GiftAmount = "100" | "200" | "500" | "custom";

const LEFT_CARDS = [
  {
    name: "Friend",
    price: "Any amount",
    desc: "For anyone who wants to help a student.",
    cta: "Give now",
    amount: "custom" as GiftAmount,
    primary: false,
    features: ["General fund", "Union updates"],
  },
  {
    name: "Supporter",
    price: "EGP 200",
    desc: "For students and alumni who care deeply.",
    cta: "Support a student",
    amount: "200" as GiftAmount,
    primary: false,
    features: ["Welcome packs", "Impact updates"],
  },
];

const RIGHT_CARDS = [
  {
    name: "Champion",
    recommended: true,
    price: "EGP 500",
    desc: "For committed backers of urgent student welfare.",
    cta: "Become a Champion",
    amount: "500" as GiftAmount,
    primary: true,
    features: ["Urgent welfare", "Impact reports", "Optional name listing"],
  },
  {
    name: "Partner",
    recommended: false,
    price: "Custom amount",
    desc: "For organisations that want to sponsor our community.",
    cta: "Contact us",
    amount: "custom" as GiftAmount,
    primary: false,
    features: ["Event sponsorship", "Programme support", "Partner updates"],
  },
];

const WHERE_GIFT_GOES = [
  {
    title: "Welfare",
    desc: "Medical emergencies, urgent housing and food support.",
    iconBg: "bg-[#fff5ed] text-[#dd5b00]",
  },
  {
    title: "Academics",
    desc: "Study materials, tutorials and conferences.",
    iconBg: "bg-[#e6f3fe] text-[#0075de]",
  },
  {
    title: "New students",
    desc: "Airport pickup, welcome packs and orientation.",
    iconBg: "bg-[#f0faf2] text-[#14832b]",
  },
  {
    title: "Community",
    desc: "Independence Day, cultural days and visitations.",
    iconBg: "bg-[#fff5fc] text-[#d13f9d]",
  },
];

const COMMUNITY_PHOTOS = [
  {
    title: "Independence Day",
    gradient: "linear-gradient(135deg, #092e20 0%, #008751 55%, #24a86e 100%)",
  },
  {
    title: "Cultural Day",
    gradient: "linear-gradient(135deg, #2d1457 0%, #6328b8 55%, #8f54e8 100%)",
  },
  {
    title: "Student Conference",
    gradient: "linear-gradient(135deg, #0b2447 0%, #194f92 55%, #2b74cc 100%)",
  },
];

const FAQS = [
  {
    q: "Where does my money go?",
    a: "To student welfare, academics, new students and community programmes.",
  },
  {
    q: "How do donation pledges work?",
    a: "Submit your pledge using the form above. Our Financial Secretary receives it immediately in the NSUE Finance workspace and reaches out via email with official transfer instructions.",
  },
  {
    q: "Will I get a receipt?",
    a: "Yes. Once your pledge is fulfilled, the Financial Secretary records the transaction in the union ledger and sends an official confirmation receipt to your email.",
  },
  {
    q: "Can I give monthly or sponsor an event?",
    a: "Yes. Choose the Partner tier or leave a note in your pledge, and the Financial Secretary will coordinate recurring or programme-specific support.",
  },
  {
    q: "Can I donate from Nigeria?",
    a: "Yes. Submit a pledge and our Financial Secretary will share both Egyptian (EGP) and Nigerian transfer options.",
  },
  {
    q: "Who manages the funds?",
    a: "All funds are managed by the elected Financial Secretary with oversight from the President and General Secretary.",
  },
];

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-[rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <path d="M3.5 8.2L6.5 11.2L12.5 4.8" />
    </svg>
  );
}

export default function DonatePage() {
  const [selectedAmount, setSelectedAmount] = useState<GiftAmount>("200");
  const [customAmount, setCustomAmount] = useState("");
  const [cause, setCause] = useState("Where needed most");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [openFaqs, setOpenFaqs] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pledgeSuccess, setPledgeSuccess] = useState<{
    id: string;
    amount_egp: number;
    cause: string;
  } | null>(null);

  const handleSubmitPledge = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const amountEgp =
      selectedAmount === "custom" ? Number(customAmount) : Number(selectedAmount);
    if (!Number.isFinite(amountEgp) || amountEgp <= 0) {
      setSubmitError("Please select or enter a valid amount in EGP.");
      return;
    }
    if (!email.trim()) {
      setSubmitError("Please enter your email address so we can send transfer instructions.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountEgp,
          cause,
          donorName: name.trim(),
          donorEmail: email.trim(),
          isAnonymous: anonymous,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to submit pledge");
      }
      setPledgeSuccess(json.pledge);
      setCustomAmount("");
      setName("");
      setEmail("");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit pledge");
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToForm = (amount?: GiftAmount) => {
    if (amount) setSelectedAmount(amount);
    const el = document.getElementById("make-your-gift");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqs((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <PublicShell theme="notion-neue" minimalFooter>
      <div
        className="mx-auto max-w-[1252px] px-5 pt-12 md:pt-[72px] pb-10 overflow-x-clip"
        style={{ fontFamily: "var(--ds-font-display)" }}
      >
        {/* HEADER */}
        <header className="text-center flex flex-col items-center">
          <h1 className="m-0 max-w-[960px] text-[40px] md:text-[80px] leading-[1.0] font-medium tracking-normal text-[rgba(0,0,0,0.95)]">
            One gift to lift a student.
          </h1>
          <p className="mt-5 mb-0 text-[16px] md:text-[18px] leading-[24px] text-[rgba(0,0,0,0.898)]">
            Supporting Nigerian students across Egypt
          </p>
          <p className="mt-1.5 mb-0 text-[13px] leading-[18px] text-[#78736f]">
            Amounts in EGP
          </p>
        </header>

        {/* 1. PRICING CARDS (2 equal-height panels, aligned Includes lists) */}
        <section className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Panel */}
          <div className="rounded-[12px] bg-[#f9f9f8] border border-black/8 p-6 sm:p-8 flex flex-col">
            <h2 className="m-0 text-[16px] font-medium text-[rgba(0,0,0,0.898)]">
              Simple ways to support students.
            </h2>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">
              {LEFT_CARDS.map((card) => (
                <div key={card.name} className="flex flex-col">
                  {/* Top block with consistent min-height so Includes lists align */}
                  <div className="sm:min-h-[188px] flex flex-col justify-between">
                    <div>
                      <h3 className="m-0 text-[22px] font-bold leading-[28px] text-[#000000]">
                        {card.name}
                      </h3>
                      <div className="mt-1.5 text-[22px] font-bold leading-[28px] text-[#000000]">
                        {card.price}
                      </div>
                      <p className="mt-2 mb-0 text-[14px] leading-[20px] text-[#615d59]">
                        {card.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToForm(card.amount)}
                      className="mt-5 w-full inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-[9999.01px] bg-[#ffffff] hover:bg-[#eef6f1] text-[#006837] text-[15px] font-medium cursor-pointer transition-colors border border-[#008751]/30"
                    >
                      {card.cta}
                    </button>
                  </div>

                  <div className="mt-6 pt-5 border-t border-black/8">
                    <div className="text-[13px] font-semibold text-[#000000] mb-2.5">
                      Includes:
                    </div>
                    <ul className="list-none p-0 m-0 space-y-2 text-[14px] leading-[20px] text-[rgba(0,0,0,0.85)]">
                      {card.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <CheckIcon />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel */}
          <div className="rounded-[12px] bg-[#f9f9f8] border border-black/8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[rgba(0,0,0,0.898)]">
                Bigger support for students who need it.
              </h2>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {RIGHT_CARDS.map((card) => (
                  <div key={card.name} className="flex flex-col">
                    <div className="sm:min-h-[188px] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="m-0 text-[22px] font-bold leading-[28px] text-[#000000]">
                            {card.name}
                          </h3>
                          {card.recommended ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-[9999.01px] bg-[#008751] text-[#ffffff] text-[11px] font-semibold leading-[16px]">
                              Recommended
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1.5 text-[22px] font-bold leading-[28px] text-[#000000]">
                          {card.price}
                        </div>
                        <p className="mt-2 mb-0 text-[14px] leading-[20px] text-[#615d59]">
                          {card.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToForm(card.amount)}
                        className={`mt-5 w-full inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-[9999.01px] text-[15px] font-medium cursor-pointer transition-colors ${
                          card.primary
                            ? "bg-[#008751] hover:bg-[#006b3f] text-[#ffffff]"
                            : "bg-[#ffffff] hover:bg-[#eef6f1] text-[#006837] border border-[#008751]/30"
                        }`}
                      >
                        {card.cta}
                      </button>
                    </div>

                    <div className="mt-6 pt-5 border-t border-black/8">
                      <div className="text-[13px] font-semibold text-[#000000] mb-2.5">
                        Includes:
                      </div>
                      <ul className="list-none p-0 m-0 space-y-2 text-[14px] leading-[20px] text-[rgba(0,0,0,0.85)]">
                        {card.features.map((feat) => (
                          <li key={feat} className="flex items-center gap-2">
                            <CheckIcon />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Give in kind */}
            <div className="mt-6 pt-5 border-t border-black/8">
              <div className="text-[14px] font-bold text-[#000000]">
                Give in kind
              </div>
              <p className="mt-1 mb-0 text-[14px] leading-[20px] text-[#615d59]">
                Donate books, bedding or your time to students who need them.{" "}
                <Link
                  href="/give-in-kind"
                  className="text-[#000000] font-medium underline hover:opacity-75"
                >
                  Learn how →
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* 2. DONATION FORM */}
        <section
          id="make-your-gift"
          className="mt-16 md:mt-[96px] mx-auto max-w-[640px] scroll-mt-24"
        >
          <div className="rounded-[16px] border border-black/10 bg-[#ffffff] shadow-[0_0.7px_1.462px_rgba(0,0,0,0.016),0_3px_9px_rgba(0,0,0,0.03)] p-6 sm:p-8">
            <h2 className="m-0 text-[28px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#000000]">
              Make your gift
            </h2>

            <form
              onSubmit={handleSubmitPledge}
              className="mt-6 space-y-5"
            >
              {/* Amount buttons */}
              <div>
                <label className="block text-[13px] font-medium text-[#615d59] mb-2">
                  Select amount (EGP)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(
                    [
                      { value: "100", label: "EGP 100" },
                      { value: "200", label: "EGP 200" },
                      { value: "500", label: "EGP 500" },
                      { value: "custom", label: "Custom" },
                    ] as const
                  ).map((opt) => {
                    const active = selectedAmount === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedAmount(opt.value)}
                        className={`h-[42px] px-3 rounded-[9999.01px] text-[14px] font-medium cursor-pointer transition-colors ${
                          active
                            ? "bg-[#008751] text-[#ffffff]"
                            : "bg-[#ffffff] text-[#006837] border border-[#008751]/25 hover:bg-[#eef6f1]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {selectedAmount === "custom" ? (
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter amount in EGP"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    aria-label="Custom amount in EGP"
                    className="mt-3 w-full h-[42px] px-3.5 rounded-[10px] border border-black/15 bg-[#ffffff] text-[14px] text-[#000000] focus:outline-none focus:border-black"
                  />
                ) : null}
              </div>

              {/* Cause dropdown */}
              <div>
                <label
                  htmlFor="donate-cause"
                  className="block text-[13px] font-medium text-[#615d59] mb-2"
                >
                  Cause
                </label>
                <select
                  id="donate-cause"
                  value={cause}
                  onChange={(e) => setCause(e.target.value)}
                  className="w-full h-[42px] px-3.5 rounded-[10px] border border-black/15 bg-[#ffffff] text-[14px] text-[#000000] focus:outline-none focus:border-black"
                >
                  <option value="Where needed most">Where needed most</option>
                  <option value="Welfare">Welfare</option>
                  <option value="Academics">Academics</option>
                  <option value="New students">New students</option>
                  <option value="Community">Community</option>
                </select>
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="donate-name"
                    className="block text-[13px] font-medium text-[#615d59] mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="donate-name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={anonymous}
                    className="w-full h-[42px] px-3.5 rounded-[10px] border border-black/15 bg-[#ffffff] text-[14px] text-[#000000] disabled:bg-[#f6f5f4] disabled:text-[#78736f] focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label
                    htmlFor="donate-email"
                    className="block text-[13px] font-medium text-[#615d59] mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="donate-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-[42px] px-3.5 rounded-[10px] border border-black/15 bg-[#ffffff] text-[14px] text-[#000000] focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Give anonymously */}
              <label className="inline-flex items-center gap-2.5 text-[14px] text-[#191918] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#000000]"
                />
                <span>Give anonymously</span>
              </label>

              {submitError ? (
                <div className="p-3 rounded-[8px] bg-[#fdf2f2] border border-[#cf5148]/30 text-[13px] text-[#b01601]">
                  {submitError}
                </div>
              ) : null}

              {pledgeSuccess ? (
                <div className="p-4 rounded-[10px] bg-[#eef6f1] border border-[#008751]/30 text-[14px] text-[#004d2c] space-y-1">
                  <div className="font-semibold">Thank you! Your pledge has been recorded.</div>
                  <div>
                    Reference: <span className="font-mono">{pledgeSuccess.id.slice(0, 8)}</span> · EGP{" "}
                    {Number(pledgeSuccess.amount_egp).toLocaleString()} ({pledgeSuccess.cause})
                  </div>
                  <div className="text-[13px] text-[#006837]">
                    Our Financial Secretary will contact you shortly with official transfer details.
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[46px] rounded-[9999.01px] bg-[#008751] hover:bg-[#006b3f] text-[#ffffff] text-[15px] font-medium cursor-pointer transition-colors disabled:opacity-60"
              >
                {submitting ? "Recording Pledge..." : "Submit Donation Pledge"}
              </button>
            </form>
          </div>
        </section>

        {/* 3. WHERE YOUR GIFT GOES (4 cards) */}
        <section className="mt-20 md:mt-[120px]">
          <h2 className="m-0 text-[32px] md:text-[54px] leading-[1.06] font-medium tracking-[-0.02em] text-[rgba(0,0,0,0.95)]">
            Where your gift goes
          </h2>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHERE_GIFT_GOES.map((item) => (
              <div
                key={item.title}
                className="rounded-[12px] bg-[#f9f9f8] border border-black/8 p-6 flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-[8px] text-[14px] font-semibold ${item.iconBg}`}
                    aria-hidden="true"
                  >
                    <CheckIcon />
                  </span>
                  <h3 className="mt-4 mb-0 text-[18px] font-semibold text-[#000000]">
                    {item.title}
                  </h3>
                  <p className="mt-2 mb-0 text-[14px] leading-[21px] text-[#615d59]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. OUR COMMUNITY IN ACTION (3 photo placeholders) */}
        <section className="mt-20 md:mt-[120px]">
          <h2 className="m-0 text-[32px] md:text-[54px] leading-[1.06] font-medium tracking-[-0.02em] text-[rgba(0,0,0,0.95)]">
            Our community in action
          </h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {COMMUNITY_PHOTOS.map((photo) => (
              <div
                key={photo.title}
                className="rounded-[16px] overflow-hidden border border-black/10 aspect-[4/3] flex flex-col items-center justify-center text-white p-6 text-center"
                style={{ background: photo.gradient }}
              >
                <div className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center mb-3">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <circle cx="8.5" cy="10.5" r="1.5" />
                    <path d="M21 16l-5-4.5-6.5 6.5" />
                  </svg>
                </div>
                <div className="text-[18px] font-semibold">{photo.title}</div>
                <div className="mt-1 text-[12px] text-white/80">
                  Photo placeholder
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. QUESTIONS & ANSWERS (FAQ with + icons and divider lines) */}
        <section className="mt-20 md:mt-[120px]">
          <h2 className="m-0 text-[32px] md:text-[54px] leading-[1.06] font-medium tracking-[-0.02em] text-[rgba(0,0,0,0.95)]">
            Questions &amp; answers
          </h2>

          <div className="mt-8 border-t border-black/10">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqs.includes(idx);
              return (
                <div key={item.q} className="border-b border-black/10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left bg-transparent border-0 cursor-pointer"
                  >
                    <span className="text-[16px] font-semibold leading-[24px] text-[#000000]">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`shrink-0 w-5 h-5 flex items-center justify-center text-[20px] font-normal text-[#615d59] transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                  {isOpen ? (
                    <div className="pb-5 pr-8 text-[15px] leading-[22px] text-[#615d59]">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <p className="mt-6 mb-0 text-[14px] text-[#615d59]">
            Still have more questions?{" "}
            <Link
              href="/#how-to"
              className="text-[#000000] font-medium underline hover:opacity-75"
            >
              Contact the union.
            </Link>
          </p>
        </section>

        {/* 6. FINAL SECTION */}
        <section className="mt-20 md:mt-[120px] pt-8 pb-8 text-center flex flex-col items-center">
          <h2 className="m-0 max-w-[960px] text-[40px] md:text-[64px] leading-[1.05] font-medium tracking-[-0.02em] text-[rgba(0,0,0,0.95)]">
            Every gift helps a student stay.
          </h2>
          <div className="mt-7 flex flex-col min-[375px]:flex-row items-stretch min-[375px]:items-center justify-center gap-2.5 w-full min-[375px]:w-auto">
            <button
              type="button"
              onClick={() => scrollToForm()}
              className="inline-flex items-center justify-center h-[44px] px-[23px] rounded-[9999.01px] bg-[#008751] hover:bg-[#006b3f] text-[#ffffff] text-[16px] font-medium cursor-pointer transition-colors"
            >
              Donate now
            </button>
            <Link
              href="/#how-to"
              className="inline-flex items-center justify-center h-[44px] px-[23px] rounded-[9999.01px] bg-[#ffffff] hover:bg-[#eef6f1] text-[#006837] border border-[#008751]/30 text-[16px] font-medium transition-colors"
            >
              Contact the union
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
