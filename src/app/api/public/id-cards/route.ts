import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_PROOF_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_PROOF_BYTES = 8 * 1024 * 1024;

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "proof";
}

function generateReferenceCode(): string {
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `NSUE-ID-${token}`;
}

export async function GET(req: NextRequest) {
  try {
    const ref = req.nextUrl.searchParams.get("ref")?.trim() ?? "";
    const email = req.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";

    if (!ref || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Both your Reference Code and application Email are required." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("lookup_nsue_id_card_application", {
      p_reference_code: ref,
      p_email: email,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const match = Array.isArray(data) ? data[0] : data;
    if (!match) {
      return NextResponse.json(
        { error: "No matching ID card application found for that Reference Code and Email." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, application: match });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not look up ID card status" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let action = "apply";
    let fullName = "";
    let email = "";
    let phone = "";
    let university = "";
    let facultyOrLevel = "";
    let passportLast4 = "";
    let paymentMode = "pay_later";
    let instapayReference = "";
    let referenceCode = "";
    let proofFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      action = String(form.get("action") ?? "apply");
      fullName = String(form.get("fullName") ?? "").trim();
      email = String(form.get("email") ?? "").trim().toLowerCase();
      phone = String(form.get("phone") ?? "").trim();
      university = String(form.get("university") ?? "").trim();
      facultyOrLevel = String(form.get("facultyOrLevel") ?? "").trim();
      passportLast4 = String(form.get("passportLast4") ?? "").trim();
      paymentMode = String(form.get("paymentMode") ?? "pay_later");
      instapayReference = String(form.get("instapayReference") ?? "").trim();
      referenceCode = String(form.get("referenceCode") ?? "").trim().toUpperCase();
      const maybeFile = form.get("proofFile");
      if (maybeFile instanceof File && maybeFile.size > 0) {
        proofFile = maybeFile;
      }
    } else {
      const body = await req.json();
      action = String(body.action ?? "apply");
      fullName = String(body.fullName ?? "").trim();
      email = String(body.email ?? "").trim().toLowerCase();
      phone = String(body.phone ?? "").trim();
      university = String(body.university ?? "").trim();
      facultyOrLevel = String(body.facultyOrLevel ?? "").trim();
      passportLast4 = String(body.passportLast4 ?? "").trim();
      paymentMode = String(body.paymentMode ?? "pay_later");
      instapayReference = String(body.instapayReference ?? "").trim();
      referenceCode = String(body.referenceCode ?? "").trim().toUpperCase();
    }

    if (proofFile) {
      if (proofFile.size > MAX_PROOF_BYTES) {
        return NextResponse.json(
          { error: "Receipt file must be 8 MB or smaller." },
          { status: 400 }
        );
      }
      if (proofFile.type && !ALLOWED_PROOF_TYPES.has(proofFile.type)) {
        return NextResponse.json(
          { error: "Only JPG, PNG, WebP, or PDF payment proofs are accepted." },
          { status: 400 }
        );
      }
    }

    const supabase = await createSupabaseServerClient();
    const { data: ws } = await supabase
      .from("public_site_settings")
      .select("workspace_id")
      .limit(1)
      .maybeSingle();

    if (!ws?.workspace_id) {
      return NextResponse.json(
        { error: "NSUE workspace configuration not found." },
        { status: 500 }
      );
    }

    let proofStoragePath = "";
    if (proofFile) {
      const path = `${ws.workspace_id}/applications/${crypto.randomUUID()}-${sanitizeFileName(proofFile.name)}`;
      const buffer = new Uint8Array(await proofFile.arrayBuffer());
      const { error: uploadErr } = await supabase.storage
        .from("nsue-id-proofs")
        .upload(path, buffer, {
          contentType: proofFile.type || "image/jpeg",
          upsert: false,
        });
      if (uploadErr) {
        return NextResponse.json(
          { error: `Could not upload receipt proof: ${uploadErr.message}` },
          { status: 400 }
        );
      }
      proofStoragePath = path;
    }

    if (action === "upload_proof") {
      if (!referenceCode || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { error: "Reference Code and Email are required to upload payment proof." },
          { status: 400 }
        );
      }
      if (!instapayReference && !proofStoragePath) {
        return NextResponse.json(
          { error: "Please attach your InstaPay screenshot/PDF or enter the InstaPay reference." },
          { status: 400 }
        );
      }

      const { data, error } = await supabase.rpc("submit_nsue_id_card_proof", {
        p_reference_code: referenceCode,
        p_email: email,
        p_instapay_reference: instapayReference,
        p_proof_storage_path: proofStoragePath,
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      const updated = Array.isArray(data) ? data[0] : data;
      if (!updated) {
        return NextResponse.json(
          {
            error:
              "Application not found for that Reference Code and Email (or already verified by Treasurer).",
          },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, application: updated });
    }

    // Default action: apply
    if (fullName.length < 2) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    if (!university) {
      return NextResponse.json({ error: "University / Institution is required." }, { status: 400 });
    }

    const newRef = generateReferenceCode();
    const { data, error } = await supabase.rpc("create_nsue_id_card_application", {
      p_workspace_id: ws.workspace_id,
      p_reference_code: newRef,
      p_full_name: fullName,
      p_email: email,
      p_phone: phone,
      p_university: university,
      p_faculty_or_level: facultyOrLevel,
      p_passport_or_iqama_last4: passportLast4,
      p_payment_mode: paymentMode,
      p_instapay_reference: instapayReference,
      p_proof_storage_path: proofStoragePath,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const application = Array.isArray(data) ? data[0] : data;
    return NextResponse.json({ ok: true, application }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not process ID card request" },
      { status: 500 }
    );
  }
}
