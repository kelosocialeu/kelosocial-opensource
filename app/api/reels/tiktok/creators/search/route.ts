import { NextRequest, NextResponse } from "next/server";
import { searchAuthorizedTikTokCreators } from "@/lib/reels/tiktok";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") || "").trim().replace(/^@+/, "").toLowerCase();
  if (query.length < 2) return NextResponse.json({ items: [] });
  try {
    const items = await searchAuthorizedTikTokCreators(query);
    return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=45" } });
  } catch (error) {
    console.error("[api/reels/tiktok/creators/search]", error);
    return NextResponse.json({ error: "La recherche des créateurs TikTok est temporairement indisponible.", items: [] }, { status: 502 });
  }
}
