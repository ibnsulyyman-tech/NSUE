import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { updateRecordPropertyInSupabase } from "./content-repository";
import type {
  DatabaseRowRecord,
  DatabaseSchema,
  FileRefValue,
} from "./phase4-types";

export function getTransactionReceipts(row: DatabaseRowRecord): FileRefValue[] {
  const raw = row.values["Supporting Receipt"];
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is FileRefValue =>
      Boolean(item) &&
      typeof item === "object" &&
      "storagePath" in item &&
      typeof item.storagePath === "string"
  );
}

export async function uploadTransactionReceipt(
  workspaceId: string,
  row: DatabaseRowRecord,
  schema: DatabaseSchema | undefined,
  file: File
): Promise<FileRefValue> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured");
  }
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("You must be signed in to upload a receipt");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${workspaceId}/receipts/${row.id}/${Date.now()}-${safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from("nsue-attachments")
    .upload(storagePath, file, { upsert: true });
  if (uploadErr) throw uploadErr;

  const receiptProp = schema?.properties.find(
    (p) => p.name === "Supporting Receipt"
  );

  const { error: fileMetaErr } = await supabase.from("files").insert({
    workspace_id: workspaceId,
    page_id: row.pageId || null,
    record_id: row.id,
    property_id: receiptProp?.id ?? null,
    uploaded_by: user.id,
    storage_bucket: "nsue-attachments",
    storage_path: storagePath,
    filename: file.name,
    mime_type: file.type || "application/octet-stream",
    size_bytes: file.size,
  });
  if (fileMetaErr) throw fileMetaErr;

  const fileRef: FileRefValue = {
    storagePath,
    filename: file.name,
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
  };

  if (receiptProp) {
    const existing = getTransactionReceipts(row);
    const nextRefs = [...existing, fileRef];
    await updateRecordPropertyInSupabase(
      row.id,
      row.pageId,
      workspaceId,
      receiptProp,
      nextRefs
    );
  }

  return fileRef;
}

export async function getReceiptSignedUrl(
  storagePath: string
): Promise<string> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured");
  }
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from("nsue-attachments")
    .createSignedUrl(storagePath, 300);
  if (error || !data?.signedUrl) {
    throw new Error(error?.message || "Could not open receipt preview");
  }
  return data.signedUrl;
}
