import React from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceProvider";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/workspace/login");
    }

    // Automatically link invited/listed NSUE executives to their office & NSUE HQ on login
    await supabase.rpc("claim_executive_assignment");
  }

  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}
