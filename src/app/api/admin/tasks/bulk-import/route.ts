import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface BulkTaskInput {
  title: string;
  office?: string;
  committee?: string;
  priority?: string;
  dueDate?: string;
  status?: string;
  notes?: string;
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const workspaceId = String(body.workspaceId ?? "").trim();
    const tasks = Array.isArray(body.tasks) ? (body.tasks as BulkTaskInput[]) : [];

    if (!workspaceId || tasks.length === 0) {
      return NextResponse.json(
        { error: "workspaceId and a non-empty tasks array are required." },
        { status: 400 }
      );
    }

    if (tasks.length > 150) {
      return NextResponse.json(
        { error: "Maximum 150 tasks per bulk import batch." },
        { status: 400 }
      );
    }

    const { data: isOversight } = await supabase.rpc("is_oversight_executive", {
      ws_id: workspaceId,
    });
    if (!isOversight) {
      return NextResponse.json(
        { error: "Only Oversight Executives (President, VP, General Secretary) can bulk import tasks." },
        { status: 403 }
      );
    }

    const { data: db } = await supabase
      .from("databases")
      .select("id")
      .eq("workspace_id", workspaceId)
      .eq("title", "Executive Task Register")
      .is("deleted_at", null)
      .limit(1)
      .maybeSingle();

    if (!db) {
      return NextResponse.json(
        { error: "Executive Task Register database not found." },
        { status: 404 }
      );
    }

    const { data: existingProps } = await supabase
      .from("database_properties")
      .select("id, name, type")
      .eq("database_id", db.id)
      .is("deleted_at", null);

    const propByName = new Map(
      (existingProps ?? []).map((p) => [p.name, p])
    );

    const titleProp =
      (existingProps ?? []).find((p) => p.type === "title") ??
      propByName.get("Task Title") ??
      propByName.get("Task Name");

    const notesProp =
      propByName.get("Task Description") ??
      propByName.get("Progress Notes") ??
      propByName.get("Notes");

    // Ensure "Committees" property exists on Executive Task Register
    if (!propByName.has("Committees")) {
      const { data: createdProp } = await supabase
        .from("database_properties")
        .insert({
          database_id: db.id,
          workspace_id: workspaceId,
          name: "Committees",
          slug: "committees",
          type: "multi_select",
          position: "z1",
        })
        .select("id, name, type")
        .maybeSingle();
      if (createdProp) {
        propByName.set("Committees", createdProp);
      }
    }

    let imported = 0;
    const errors: string[] = [];

    for (let i = 0; i < tasks.length; i += 1) {
      const item = tasks[i];
      const title = String(item?.title ?? "").trim();
      if (!title) continue;

      const pageId = crypto.randomUUID();
      const recId = crypto.randomUUID();

      const { error: pageErr } = await supabase.from("pages").insert({
        id: pageId,
        workspace_id: workspaceId,
        database_id: db.id,
        section: "shared",
        visibility: "workspace",
        title,
        icon: "file",
        created_by: user.id,
        last_edited_by: user.id,
      });

      if (pageErr) {
        errors.push(`Row ${i + 1}: ${pageErr.message}`);
        continue;
      }

      const { error: recErr } = await supabase.from("database_records").insert({
        id: recId,
        database_id: db.id,
        page_id: pageId,
        workspace_id: workspaceId,
        created_by: user.id,
        position: `b${Date.now()}-${String(i).padStart(4, "0")}`,
      });

      if (recErr) {
        errors.push(`Row ${i + 1}: ${recErr.message}`);
        continue;
      }

      const valuesToInsert: Array<Record<string, unknown>> = [];
      const addTextProp = (prop: { id: string } | undefined, val?: string) => {
        if (prop && val?.trim()) {
          valuesToInsert.push({
            record_id: recId,
            property_id: prop.id,
            workspace_id: workspaceId,
            value_text: val.trim(),
          });
        }
      };

      addTextProp(titleProp, title);
      addTextProp(propByName.get("Department / Office"), item.office);
      addTextProp(propByName.get("Priority"), item.priority || "Medium");
      addTextProp(propByName.get("Status"), item.status || "Not Started");
      addTextProp(propByName.get("Approval Status"), "Approved");
      addTextProp(notesProp, item.notes);

      const commProp = propByName.get("Committees");
      if (commProp && item.committee?.trim()) {
        const list = item.committee
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);
        if (list.length > 0) {
          valuesToInsert.push({
            record_id: recId,
            property_id: commProp.id,
            workspace_id: workspaceId,
            value_json: list,
          });
        }
      }

      const dueProp = propByName.get("Due Date");
      if (dueProp && item.dueDate?.trim()) {
        const parsed = new Date(item.dueDate.trim());
        if (!Number.isNaN(parsed.getTime())) {
          valuesToInsert.push({
            record_id: recId,
            property_id: dueProp.id,
            workspace_id: workspaceId,
            value_date_start: parsed.toISOString(),
          });
        }
      }

      if (valuesToInsert.length > 0) {
        await supabase.from("property_values").upsert(valuesToInsert, {
          onConflict: "record_id,property_id",
        });
      }

      imported += 1;
    }

    return NextResponse.json({ ok: true, imported, errors });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk import failed" },
      { status: 500 }
    );
  }
}
