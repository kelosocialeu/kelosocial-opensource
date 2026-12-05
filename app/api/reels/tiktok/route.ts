import { NextResponse } from "next/server";
import { listTikTokVideos } from "@/lib/reels/tiktok";

export const runtime = "nodejs";

export async function GET() {
  try {
    const videos = await listTikTokVideos();
    return NextResponse.json({ videos }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("[reels/tiktok] lecture impossible", error);
    return NextResponse.json({ videos: [], warning: "TikTok temporairement indisponible." }, { status: 200 });
  }
}
