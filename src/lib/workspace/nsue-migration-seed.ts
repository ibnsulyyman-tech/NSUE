import fs from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NSUE_OFFICES } from "./nsue-offices";

export interface ExecutiveSeedProfile {
  name: string;
  position: string;
  office: string;
  email: string;
  icon: string;
  roleDescription: string;
  responsibilities: string;
}

export const NSUE_EXECUTIVE_PROFILES: ExecutiveSeedProfile[] = [
  {
    name: "Musami Umar Musami",
    position: "President",
    office: "Office of the Presidency",
    email: "Musamiannur@gmail.com",
    icon: "landmark",
    roleDescription: "Executive head of NSUE providing strategic leadership, final approvals, and institutional representation.",
    responsibilities: "Overall union leadership, presiding over Executive Council meetings, approving resolutions and major expenditures.",
  },
  {
    name: "Abdul Quadri Olayanju",
    position: "Vice President",
    office: "Office of the Presidency",
    email: "abdulquadriolayanju001@gmail.com",
    icon: "landmark",
    roleDescription: "Supports the President in executive coordination, committee oversight, and student representation.",
    responsibilities: "Assisting the President, deputizing in council meetings, coordinating cross-office initiatives.",
  },
  {
    name: "Adam Ayinde Sulaiman",
    position: "General Secretary",
    office: "Office of the General Secretary",
    email: "adamolanrewajusulaimansulaiman@gmail.com",
    icon: "file-text",
    roleDescription: "Chief administrative officer managing NSUE secretariat, records, meetings, quick capture triage, and workspace administration.",
    responsibilities: "Secretariat administration, official minutes, decisions register, quick capture triage, handover continuity, and executive access.",
  },
  {
    name: "Education Secretary 1",
    position: "Education Secretary 1",
    office: "Office of the Education Secretary",
    email: "musabshehu527@gmail.com",
    icon: "graduation-cap",
    roleDescription: "Leads NSUE academic welfare, university mapping, and scholarship/academic briefings.",
    responsibilities: "University representation mapping, academic welfare support, scholarship and academic guidance.",
  },
  {
    name: "Aliyu Abdulkabir",
    position: "Education Secretary 2",
    office: "Office of the Education Secretary",
    email: "aliyuabdulkabir@gmail.com",
    icon: "graduation-cap",
    roleDescription: "Co-executive in the Office of the Education Secretary supporting university mapping and academic welfare.",
    responsibilities: "Co-leading university mapping, academic welfare support, university representative liaison, and scholarship/academic briefings within the Education Office.",
  },
  {
    name: "AbdulQahhar Sulaiman",
    position: "PRO 1",
    office: "Office of the Public Relations Officer (PRO)",
    email: "abdulqahharsulaiman@gmail.com",
    icon: "megaphone",
    roleDescription: "Leads NSUE public communications, official announcements, social media channels, and press releases.",
    responsibilities: "Managing official announcements, media calendar, press releases, and student communication channels.",
  },
  {
    name: "Adam Oluwapelumi Luqman",
    position: "Financial Secretary",
    office: "Office of the Financial Secretary",
    email: "adamibnluqmanikeoluwa@gmail.com",
    icon: "wallet",
    roleDescription: "Manages NSUE financial records, budgets, income/expenditure tracking, and financial verification.",
    responsibilities: "Maintaining Finance and Budget Records, verifying receipts, preparing financial reports and budgets.",
  },
  {
    name: "Oshoala Muhammed Soibul Fathi",
    position: "International Affairs Secretary",
    office: "Office of the International Affairs Secretary",
    email: "",
    icon: "globe",
    roleDescription: "Coordinates external diplomatic, consular, and institutional relations for NSUE.",
    responsibilities: "Managing institutional contacts, diplomatic/consular liaison, and external partnerships.",
  },
  {
    name: "Aisha Adams",
    position: "Women Affairs Secretary",
    office: "Office of the Women Affairs Secretary",
    email: "ametoradams12@gmail.com",
    icon: "users-round",
    roleDescription: "Advocates for female Nigerian students' welfare, empowerment programmes, and community support.",
    responsibilities: "Women welfare programmes, student outreach, and coordinating sensitive welfare referrals via Student Enquiries and Support.",
  },
  {
    name: "Social Secretary",
    position: "Social Secretary",
    office: "Office of the Social Secretary",
    email: "muhsinjaafardahir@gmail.com",
    icon: "calendar-heart",
    roleDescription: "Organizes NSUE cultural, social, and community engagement events.",
    responsibilities: "Planning social and cultural programmes, student community events, and logistics.",
  },
  {
    name: "LabeeB Olamilekan Bello",
    position: "Sports Secretary",
    office: "Office of the Sports Secretary",
    email: "labeebolamilekan@gmail.com",
    icon: "trophy",
    roleDescription: "Coordinates NSUE sports, athletic, and recreational programmes, inter-university tournaments, and student sports engagement.",
    responsibilities: "Planning and coordinating NSUE sporting events, tournaments, student athletics engagement, sports equipment/venue logistics, and post-event reporting.",
  },
];

interface SchemaMappingFile {
  databases: Record<
    string,
    {
      notion_db_url: string;
      collection_url: string;
      parent: [string, string] | null;
      row_count: number;
      properties: Record<
        string,
        {
          notion_type: string;
          options?: string[];
          target_collection?: string;
        }
      >;
      views: Array<{
        name: string;
        type: string;
        url: string;
        has_filter?: boolean;
        has_sort?: boolean;
        has_group_by?: boolean;
      }>;
    }
  >;
}

export function loadNsueDatabaseMapping(): SchemaMappingFile {
  const filePath = path.join(
    process.cwd(),
    "docs",
    "nsue-migration",
    "database-schema-mapping.json"
  );
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as SchemaMappingFile;
}

export async function seedNsueWorkspaceToSupabase(
  supabase: SupabaseClient,
  userId: string
) {
  const slug = "nsue";
  const { data: existingWs } = await supabase
    .from("workspaces")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  let workspaceId = existingWs?.id as string | undefined;
  if (!workspaceId) {
    const { data: ws, error: wsErr } = await supabase
      .from("workspaces")
      .insert({
        name: "NSUE",
        icon: "building-2",
        slug,
        plan_tier: "free",
        created_by: userId,
      })
      .select("id")
      .single();
    if (wsErr) throw wsErr;
    workspaceId = ws.id;

    await supabase.from("workspace_members").insert({
      workspace_id: workspaceId,
      user_id: userId,
      role: "owner",
    });
  }

  // 1. Create NSUE HQ Teamspace
  const { data: ts } = await supabase
    .from("teamspaces")
    .insert({
      workspace_id: workspaceId,
      name: "NSUE HQ",
      icon: "building-2",
      description: "Nigerian Students' Union in Egypt — Digital Administration Headquarters",
      access_level: "open",
      created_by: userId,
    })
    .select("id")
    .single();

  if (ts) {
    await supabase.from("teamspace_members").insert({
      teamspace_id: ts.id,
      user_id: userId,
      role: "owner",
    });
  }

  // 2. Create Core Shared HQ Hierarchy
  const createPage = async (opts: {
    title: string;
    icon: string;
    parentId?: string | null;
    section?: "private" | "shared";
    visibility?: "private" | "workspace" | "shared_explicit";
    teamspaceId?: string | null;
    isTemplate?: boolean;
    position?: string;
  }) => {
    const { data, error } = await supabase
      .from("pages")
      .insert({
        workspace_id: workspaceId,
        parent_id: opts.parentId ?? null,
        teamspace_id: opts.teamspaceId ?? null,
        section: opts.section ?? "shared",
        visibility: opts.visibility ?? "workspace",
        title: opts.title,
        icon: opts.icon,
        is_template: opts.isTemplate ?? false,
        position: opts.position ?? "a0",
        created_by: userId,
      })
      .select("id, title")
      .single();
    if (error) throw error;
    return data;
  };

  const teamspaceHome = await createPage({
    title: "Teamspace Home",
    icon: "building-2",
    teamspaceId: ts?.id ?? null,
    position: "a0",
  });

  const hqPage = await createPage({
    title: "NSUE — Digital Administration Headquarters",
    icon: "building-2",
    parentId: teamspaceHome.id,
    teamspaceId: ts?.id ?? null,
    position: "a1",
  });

  await createPage({
    title: "NSUE Executive Onboarding",
    icon: "book-open",
    parentId: hqPage.id,
    teamspaceId: ts?.id ?? null,
    position: "a0",
  });

  const templatesRoot = await createPage({
    title: "Operational Templates",
    icon: "folder-kanban",
    parentId: hqPage.id,
    teamspaceId: ts?.id ?? null,
    position: "a1",
  });

  for (const [idx, tpl] of [
    { title: "Template: Official Meeting Minutes", icon: "clipboard-list" },
    { title: "Template: Project Brief", icon: "pin" },
    { title: "Template: Weekly Executive Report", icon: "bar-chart-3" },
  ].entries()) {
    await createPage({
      title: tpl.title,
      icon: tpl.icon,
      parentId: templatesRoot.id,
      teamspaceId: ts?.id ?? null,
      isTemplate: true,
      position: `a${idx}`,
    });
  }

  await createPage({
    title: "Secretariat Duty Roster & Operating Hours",
    icon: "calendar-clock",
    parentId: hqPage.id,
    teamspaceId: ts?.id ?? null,
    position: "a2",
  });

  const systemAreas = await createPage({
    title: "System Areas & Core Databases",
    icon: "database",
    parentId: hqPage.id,
    teamspaceId: ts?.id ?? null,
    position: "a3",
  });

  const institutionalMemory = await createPage({
    title: "NSUE Institutional Memory and Continuity",
    icon: "archive",
    parentId: systemAreas.id,
    teamspaceId: ts?.id ?? null,
    position: "a0",
  });

  await createPage({
    title: "Quick Capture Workflow Guide",
    icon: "zap",
    parentId: systemAreas.id,
    teamspaceId: ts?.id ?? null,
    position: "a1",
  });

  // 3. Create 9 Isolated Executive Office Pages + 2 Restricted Pages + 2 Dashboards
  const officePageIds: Record<string, string> = {};
  for (const [idx, office] of NSUE_OFFICES.entries()) {
    const officePage = await createPage({
      title: office.officeName,
      icon: office.icon,
      section: "private",
      visibility: "shared_explicit",
      position: `b${idx}`,
    });
    officePageIds[office.officeName] = officePage.id;

    // Isolation Rule callout block
    await supabase.from("blocks").insert({
      workspace_id: workspaceId,
      page_id: officePage.id,
      type: "callout",
      position: "a0",
      content: {
        icon: "lock",
        runs: [
          {
            text: "Isolation Rule: This top-level executive office page is isolated from other offices. Access is restricted to assigned office holders and the General Secretary.",
          },
        ],
      },
      format: { backgroundColor: "gray_bg" },
      search_text: "Isolation Rule",
      created_by: userId,
    });

    if (office.officeName === "Office of the General Secretary") {
      await createPage({
        title: "System Architecture & Build Documentation",
        icon: "compass",
        parentId: officePage.id,
        section: "private",
        visibility: "shared_explicit",
        position: "a0",
      });
    }
  }

  const financePage = await createPage({
    title: "Finance and Budget",
    icon: "wallet",
    section: "private",
    visibility: "shared_explicit",
    position: "c0",
  });

  const enquiriesPage = await createPage({
    title: "Student Enquiries and Support",
    icon: "messages-square",
    section: "private",
    visibility: "shared_explicit",
    position: "c1",
  });

  await createPage({
    title: "President Dashboard",
    icon: "layout-dashboard",
    section: "private",
    visibility: "shared_explicit",
    position: "d0",
  });

  await createPage({
    title: "General Secretary Dashboard",
    icon: "layout-dashboard",
    section: "private",
    visibility: "shared_explicit",
    position: "d1",
  });

  // 4. Create all 13 Databases, 200 Properties, and 83 Views from database-schema-mapping.json
  const mapping = loadNsueDatabaseMapping();
  const dbIdByCollection: Record<string, string> = {};
  const dbIdByName: Record<string, string> = {};

  for (const [dbName, dbMeta] of Object.entries(mapping.databases)) {
    const parentTitle = dbMeta.parent?.[1] ?? "";
    const hostPageId =
      parentTitle === "Finance and Budget"
        ? financePage.id
        : parentTitle === "Student Enquiries and Support"
        ? enquiriesPage.id
        : parentTitle === "Office of the General Secretary"
        ? officePageIds["Office of the General Secretary"] ?? systemAreas.id
        : parentTitle === "NSUE Institutional Memory and Continuity"
        ? institutionalMemory.id
        : systemAreas.id;

    const { data: createdDb, error: dbErr } = await supabase
      .from("databases")
      .insert({
        workspace_id: workspaceId,
        host_page_id: hostPageId,
        title: dbName,
        icon: "database",
        auto_id_prefix: dbName === "Student Enquiries and Support Cases" ? "CASE-" : null,
        created_by: userId,
      })
      .select("id")
      .single();
    if (dbErr) throw dbErr;

    dbIdByCollection[dbMeta.collection_url] = createdDb.id;
    dbIdByName[dbName] = createdDb.id;

    const propEntries = Object.entries(dbMeta.properties);
    for (const [pIdx, [propName, propMeta]] of propEntries.entries()) {
      const slug = propName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");
      await supabase.from("database_properties").insert({
        database_id: createdDb.id,
        workspace_id: workspaceId,
        name: propName,
        slug: `${slug}_${pIdx}`,
        type: propMeta.notion_type,
        position: `a${String(pIdx).padStart(3, "0")}`,
        config: {
          options: (propMeta.options ?? []).map((name) => ({ name })),
          targetCollection: propMeta.target_collection ?? null,
        },
      });
    }

    for (const [vIdx, viewMeta] of dbMeta.views.entries()) {
      await supabase.from("database_views").insert({
        database_id: createdDb.id,
        workspace_id: workspaceId,
        name: viewMeta.name,
        layout: viewMeta.type as "table" | "board" | "calendar" | "timeline" | "list",
        position: `a${String(vIdx).padStart(3, "0")}`,
      });
    }
  }

  // 5. Seed the 11 Executive Directory Profiles
  const execDbId = dbIdByName["Executive Directory"];
  if (execDbId) {
    for (const [idx, exec] of NSUE_EXECUTIVE_PROFILES.entries()) {
      const rowPage = await createPage({
        title: exec.name,
        icon: exec.icon,
        parentId: null,
        section: "shared",
        visibility: "workspace",
        position: `e${idx}`,
      });

      const { data: rec } = await supabase
        .from("database_records")
        .insert({
          database_id: execDbId,
          page_id: rowPage.id,
          workspace_id: workspaceId,
          position: `a${String(idx).padStart(3, "0")}`,
          created_by: userId,
        })
        .select("id")
        .single();

      if (rec) {
        await supabase.from("blocks").insert({
          workspace_id: workspaceId,
          page_id: rowPage.id,
          type: "text",
          position: "a0",
          content: {
            runs: [{ text: `${exec.position} — ${exec.roleDescription}` }],
          },
          search_text: `${exec.name} ${exec.position} ${exec.roleDescription}`,
          created_by: userId,
        });
      }
    }
  }

  return {
    workspaceId,
    officesSeeded: Object.keys(officePageIds).length,
    databasesSeeded: Object.keys(dbIdByName).length,
    executivesSeeded: NSUE_EXECUTIVE_PROFILES.length,
  };
}
