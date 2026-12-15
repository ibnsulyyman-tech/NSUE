import React from "react";
import { LetterEditorView } from "@/components/workspace/letters/LetterEditorView";

export default async function WorkspaceLetterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LetterEditorView letterId={id} />;
}
