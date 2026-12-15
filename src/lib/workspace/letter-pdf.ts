"use client";

import { PDFDocument } from "pdf-lib";
import { A4_HEIGHT, A4_WIDTH } from "@/components/workspace/letters/LetterheadSheet";
import {
  formatOfficialLetterDate,
  type OfficialLetterRecord,
} from "@/lib/workspace/letters-types";

async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

interface TextRun {
  text: string;
  bold: boolean;
  italic: boolean;
}

interface BodyParagraph {
  runs: TextRun[];
  isBullet?: boolean;
}

function extractBodyParagraphs(html: string): BodyParagraph[] {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html || "";
  const paragraphs: BodyParagraph[] = [];

  function collectRuns(
    node: Node,
    bold: boolean,
    italic: boolean,
    out: TextRun[]
  ) {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.textContent ?? "";
      if (txt) out.push({ text: txt, bold, italic });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === "br") {
      out.push({ text: "\n", bold, italic });
      return;
    }
    const nextBold = bold || tag === "strong" || tag === "b";
    const nextItalic = italic || tag === "em" || tag === "i";
    el.childNodes.forEach((child) =>
      collectRuns(child, nextBold, nextItalic, out)
    );
  }

  wrapper.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent ?? "").trim();
      if (txt) paragraphs.push({ runs: [{ text: txt, bold: false, italic: false }] });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === "ul" || tag === "ol") {
      el.querySelectorAll("li").forEach((li, i) => {
        const runs: TextRun[] = [];
        const prefix = tag === "ol" ? `${i + 1}. ` : "• ";
        runs.push({ text: prefix, bold: true, italic: false });
        collectRuns(li, false, false, runs);
        paragraphs.push({ runs, isBullet: true });
      });
    } else {
      const runs: TextRun[] = [];
      collectRuns(el, false, false, runs);
      paragraphs.push({ runs });
    }
  });

  return paragraphs;
}

function drawStampOnCanvas(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-11 * Math.PI) / 180);
  ctx.globalAlpha = 0.84;
  ctx.strokeStyle = "#0f6220";
  ctx.fillStyle = "#0f6220";

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.font = "700 8.5px Inter, Arial, sans-serif";
  ctx.fillText("NSUE", 0, -2);
  ctx.font = "700 4.8px Inter, Arial, sans-serif";
  ctx.fillText("OFFICIAL SEAL", 0, 7);
  ctx.font = "600 4.2px Inter, Arial, sans-serif";
  ctx.fillText("GENERAL SECRETARY", 0, 14);
  ctx.restore();
}

export async function generateOfficialLetterPdfBlob(
  letter: OfficialLetterRecord
): Promise<Blob> {
  const DPI_SCALE = 3; // 1788 x 2526 crisp A4
  const bgImg = await loadImageElement("/Letterhead/Blank%20lettehead.svg");
  const presSigImg = letter.presidentApprovedAt
    ? await loadImageElement("/Letterhead/President%20Signature.svg").catch(
        () => null
      )
    : null;
  const gsSigImg = letter.gsApprovedAt
    ? await loadImageElement(
        "/Letterhead/General%20secretary%20signature.svg"
      ).catch(() => null)
    : null;

  const paragraphs = extractBodyParagraphs(letter.bodyHtml);
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d")!;

  interface RenderedLine {
    runs: Array<{ text: string; bold: boolean; italic: boolean }>;
    extraGapAfter: number;
  }

  const allLines: RenderedLine[] = [];
  const MAX_BODY_W = 516;

  for (const p of paragraphs) {
    const tokens: Array<{ text: string; bold: boolean; italic: boolean }> = [];
    for (const r of p.runs) {
      const parts = r.text.split(/(\n|\s+)/);
      for (const part of parts) {
        if (!part) continue;
        tokens.push({ text: part, bold: r.bold, italic: r.italic });
      }
    }

    let currentLine: typeof tokens = [];
    let currentWidth = 0;

    for (const tok of tokens) {
      if (tok.text === "\n") {
        allLines.push({ runs: currentLine, extraGapAfter: 0 });
        currentLine = [];
        currentWidth = 0;
        continue;
      }
      mCtx.font = `${tok.italic ? "italic " : ""}${tok.bold ? "700" : "400"} 10.6px Inter, Arial, sans-serif`;
      const w = mCtx.measureText(tok.text).width;
      if (currentLine.length > 0 && currentWidth + w > MAX_BODY_W && tok.text.trim()) {
        allLines.push({ runs: currentLine, extraGapAfter: 0 });
        currentLine = [tok];
        currentWidth = w;
      } else {
        currentLine.push(tok);
        currentWidth += w;
      }
    }
    if (currentLine.length > 0) {
      allLines.push({ runs: currentLine, extraGapAfter: p.isBullet ? 3 : 8.5 });
    }
  }

  const LINE_H = 15.6;
  const pagesLines: RenderedLine[][] = [];
  let curPage: RenderedLine[] = [];
  let y = 276;

  for (const line of allLines) {
    const maxY = pagesLines.length === 0 ? 690 : 690;
    if (curPage.length > 0 && y + LINE_H > maxY) {
      pagesLines.push(curPage);
      curPage = [line];
      y = 178 + LINE_H + line.extraGapAfter;
    } else {
      curPage.push(line);
      y += LINE_H + line.extraGapAfter;
    }
  }
  if (curPage.length > 0 || pagesLines.length === 0) {
    // If last page exceeds signature safe zone (575), push a clean final page
    if (curPage.length > 1 && y > 575) {
      const last = curPage.pop()!;
      pagesLines.push(curPage);
      pagesLines.push([last]);
    } else {
      pagesLines.push(curPage);
    }
  }

  const pdfDoc = await PDFDocument.create();
  const totalPages = pagesLines.length;

  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = A4_WIDTH * DPI_SCALE;
    canvas.height = A4_HEIGHT * DPI_SCALE;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(DPI_SCALE, DPI_SCALE);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);
    ctx.drawImage(bgImg, 0, 0, A4_WIDTH, A4_HEIGHT);

    // Ref & Date
    ctx.fillStyle = "#141414";
    ctx.font = "500 10.5px Inter, Arial, sans-serif";
    ctx.fillText(letter.referenceNumber, 59, 136);
    ctx.font = "500 10.2px Inter, Arial, sans-serif";
    ctx.fillText(formatOfficialLetterDate(letter.letterDate), 456, 136);

    if (pIdx === 0) {
      // Freeform Recipient Block (no auto-prepended labels)
      const recipientParas = extractBodyParagraphs(letter.recipientName || "");
      let recY = 186;
      ctx.fillStyle = "#141414";
      for (const rp of recipientParas.slice(0, 3)) {
        let rx = 40;
        for (const run of rp.runs) {
          ctx.font = `${run.italic ? "italic " : ""}${run.bold ? "700" : "400"} 10.6px Inter, Arial, sans-serif`;
          ctx.fillText(run.text, rx, recY);
          rx += ctx.measureText(run.text).width;
        }
        recY += 15.5;
      }

      // Subject
      ctx.font = "700 12px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#111111";
      ctx.fillText(
        (letter.subject || "OFFICIAL CORRESPONDENCE").toUpperCase(),
        A4_WIDTH / 2,
        244
      );
      ctx.textAlign = "left";
    }

    // Body lines
    let lineY = pIdx === 0 ? 276 : 180;
    ctx.fillStyle = "#181818";
    for (const line of pagesLines[pIdx]) {
      let x = 40;
      for (const run of line.runs) {
        ctx.font = `${run.italic ? "italic " : ""}${run.bold ? "700" : "400"} 10.6px Inter, Arial, sans-serif`;
        ctx.fillText(run.text, x, lineY);
        x += ctx.measureText(run.text).width;
      }
      lineY += LINE_H + line.extraGapAfter;
    }

    // Signatures & Stamp on final page
    if (pIdx === totalPages - 1) {
      if (letter.includeStamp) {
        drawStampOnCanvas(ctx, 232, 632);
      }
      if (presSigImg) {
        ctx.drawImage(presSigImg, 84, 598, 74, 70);
      }
      if (gsSigImg) {
        ctx.drawImage(gsSigImg, 279, 612, 85, 50);
      }

      ctx.fillStyle = "#141414";
      ctx.font = "700 10.5px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(letter.presidentName, 121, 684);
      ctx.fillText(letter.generalSecretaryName, 321, 684);
      ctx.textAlign = "left";
    }

    if (totalPages > 1) {
      ctx.fillStyle = "#5c5c5a";
      ctx.font = "500 8.5px Inter, Arial, sans-serif";
      ctx.fillText(`Page ${pIdx + 1} of ${totalPages}`, 40, A4_HEIGHT - 24);
    }

    const pngBytes = await new Promise<ArrayBuffer>((resolve) =>
      canvas.toBlob((blob) => resolve(blob!.arrayBuffer()), "image/png")
    );
    const embedded = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width: 595.28,
      height: 841.89,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes as unknown as BlobPart], {
    type: "application/pdf",
  });
}
