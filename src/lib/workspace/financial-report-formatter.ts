import { readField } from "./executive-repository";
import type { DatabaseRowRecord } from "./phase4-types";

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function threeDigitsToWords(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} Hundred`);
  }
  if (rem > 0) {
    if (hundreds > 0) parts.push("and");
    if (rem < 20) {
      parts.push(ONES[rem]);
    } else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      parts.push(o > 0 ? `${TENS[t]}-${ONES[o]}` : TENS[t]);
    }
  }
  return parts.join(" ");
}

export function numberToWords(amount: number): string {
  if (!Number.isFinite(amount)) return "Zero";
  const rounded = Math.round(Math.abs(amount));
  if (rounded === 0) return "Zero";

  const scales: Array<[number, string]> = [
    [1_000_000_000, "Billion"],
    [1_000_000, "Million"],
    [1_000, "Thousand"],
  ];

  let remaining = rounded;
  const chunks: string[] = [];

  for (const [value, label] of scales) {
    if (remaining >= value) {
      const count = Math.floor(remaining / value);
      remaining %= value;
      chunks.push(`${threeDigitsToWords(count)} ${label}`);
    }
  }

  if (remaining > 0) {
    if (chunks.length > 0 && remaining < 100) {
      chunks.push(`and ${threeDigitsToWords(remaining)}`);
    } else {
      chunks.push(threeDigitsToWords(remaining));
    }
  }

  return chunks.join(", ");
}

export function currencyUnitName(currency: string, amount: number): string {
  const plural = Math.round(Math.abs(amount)) !== 1;
  switch (currency.toUpperCase()) {
    case "EGP":
      return plural ? "Egyptian Pounds" : "Egyptian Pound";
    case "USD":
      return plural ? "US Dollars" : "US Dollar";
    case "NGN":
      return "Nigerian Naira";
    case "EUR":
      return plural ? "Euros" : "Euro";
    default:
      return currency.toUpperCase();
  }
}

export function formatAmountWithWords(amount: number, currency = "EGP"): string {
  const formattedNum = Number(amount || 0).toLocaleString();
  const words = numberToWords(amount);
  const unit = currencyUnitName(currency, amount);
  return `${currency.toUpperCase()} ${formattedNum} (${words} ${unit})`;
}

export function formatOrdinalDate(isoDate: string): string {
  if (!isoDate) return "Date TBD";
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const dateObj = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(isoDate);
  if (Number.isNaN(dateObj.getTime())) return isoDate;

  const day = dateObj.getDate();
  const mod100 = day % 100;
  const suffix =
    mod100 >= 11 && mod100 <= 13
      ? "th"
      : day % 10 === 1
        ? "st"
        : day % 10 === 2
          ? "nd"
          : day % 10 === 3
            ? "rd"
            : "th";
  const month = dateObj.toLocaleString("en-GB", { month: "long" });
  const year = dateObj.getFullYear();
  return `${day}${suffix} ${month} ${year}`;
}

export function parseTransactionNotes(rawNotes: string): {
  counterparty: string;
  cleanNotes: string;
} {
  const lines = (rawNotes || "").split(/\r?\n/);
  let counterparty = "";
  const rest: string[] = [];

  for (const line of lines) {
    const m = line.match(/^(?:Received From|Paid To|From|To):\s*(.+)$/i);
    if (m && !counterparty) {
      counterparty = m[1].trim();
    } else {
      rest.push(line);
    }
  }

  return {
    counterparty,
    cleanNotes: rest.join("\n").trim(),
  };
}

export function formatNotesWithCounterparty(
  counterparty: string,
  incomeOrExpenditure: string,
  notes: string
): string {
  const cp = counterparty.trim();
  const body = notes.trim();
  if (!cp) return body;
  const prefix =
    incomeOrExpenditure === "Income"
      ? `Received From: ${cp}`
      : `Paid To: ${cp}`;
  return body ? `${prefix}\n${body}` : prefix;
}

export interface FinancialReportConfig {
  title: string;
  reportDate: string;
  openingStatement: string;
  closingStatement: string;
  submittedBy: string;
  transactions: DatabaseRowRecord[];
}

export function buildFinancialReportText(config: FinancialReportConfig): string {
  const title = config.title.trim() || "FINANCIAL REPORT";
  const formattedDate = formatOrdinalDate(config.reportDate);
  const opening = config.openingStatement.trim();
  const closing = config.closingStatement.trim();
  const submittedBy = config.submittedBy.trim() || "Financial Secretary";

  // Sort chronologically ascending so numbered entries read naturally
  const sorted = [...config.transactions].sort((a, b) => {
    const da = readField(a, "Date") || a.createdAt.slice(0, 10);
    const db = readField(b, "Date") || b.createdAt.slice(0, 10);
    return da.localeCompare(db);
  });

  const lines: string[] = [
    title.toUpperCase(),
    `*Date: ${formattedDate}*`,
    "",
  ];

  if (opening) {
    lines.push(opening, "");
  }

  const incomeBySource = new Map<string, { amount: number; currency: string }>();
  const expenseByRecipient = new Map<string, { amount: number; currency: string }>();
  let totalIncome = 0;
  let totalSpent = 0;
  let primaryCurrency = "EGP";

  sorted.forEach((tx, idx) => {
    const kind = readField(tx, "Income / Expenditure") || "Expenditure";
    const desc = readField(tx, "Transaction Description") || "Transaction";
    const amt = Number(readField(tx, "Amount") || 0);
    const cur = (readField(tx, "Currency") || "EGP").toUpperCase();
    primaryCurrency = cur;
    const rawDate = readField(tx, "Date") || tx.createdAt.slice(0, 10);
    const dateLabel = formatOrdinalDate(rawDate);
    const { counterparty, cleanNotes } = parseTransactionNotes(
      readField(tx, "Financial Notes")
    );
    const amountStr = `*${formatAmountWithWords(amt, cur)}*`;

    let sentence = "";
    if (kind === "Income") {
      totalIncome += amt;
      const srcLabel = counterparty || desc;
      const prev = incomeBySource.get(srcLabel) ?? { amount: 0, currency: cur };
      incomeBySource.set(srcLabel, {
        amount: prev.amount + amt,
        currency: cur,
      });

      const fromClause = counterparty ? ` from ${counterparty}` : "";
      const detail = cleanNotes || desc;
      sentence = `${idx + 1}. *${dateLabel}:* Received the sum of ${amountStr}${fromClause}. ${detail}${detail.endsWith(".") ? "" : "."}`;
    } else {
      totalSpent += amt;
      const toLabel = counterparty || readField(tx, "Category") || desc;
      const prev = expenseByRecipient.get(toLabel) ?? {
        amount: 0,
        currency: cur,
      };
      expenseByRecipient.set(toLabel, {
        amount: prev.amount + amt,
        currency: cur,
      });

      const toClause = counterparty ? ` to ${counterparty}` : "";
      const detail = cleanNotes || desc;
      sentence = `${idx + 1}. *${dateLabel}:* Disbursed the sum of ${amountStr}${toClause} for ${detail}${detail.endsWith(".") ? "" : "."}`;
    }

    lines.push(sentence, "");
  });

  lines.push("Financial Summary", "");

  if (incomeBySource.size > 0) {
    for (const [src, info] of incomeBySource.entries()) {
      lines.push(
        `- Amount received from ${src}: ${info.currency} ${info.amount.toLocaleString()}`
      );
    }
    lines.push(
      "",
      `*Total Funds Received: ${formatAmountWithWords(totalIncome, primaryCurrency)}.*`,
      ""
    );
  }

  if (expenseByRecipient.size > 0) {
    for (const [rec, info] of expenseByRecipient.entries()) {
      lines.push(
        `- Amount disbursed (${rec}): ${info.currency} ${info.amount.toLocaleString()}`
      );
    }
    lines.push(
      "",
      `*Total Expenditure: ${formatAmountWithWords(totalSpent, primaryCurrency)}.*`,
      ""
    );
  }

  if (incomeBySource.size > 0 && expenseByRecipient.size > 0) {
    const net = totalIncome - totalSpent;
    lines.push(
      `*Net Balance: ${formatAmountWithWords(net, primaryCurrency)}.*`,
      ""
    );
  }

  if (closing) {
    lines.push(closing, "");
  }

  lines.push("*Submitted by:*", submittedBy);

  return lines.join("\n");
}
