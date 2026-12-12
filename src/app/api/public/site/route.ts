import { NextResponse } from "next/server";
import { getPublicSiteConfig } from "@/lib/public/server-data";

export async function GET() {
  try {
    const config = await getPublicSiteConfig();
    return NextResponse.json(config, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load site config" },
      { status: 500 }
    );
  }
}
