import { NextRequest, NextResponse } from "next/server";
import { verifySession, sessionErrorStatus } from "@/lib/server/verify-session";

export const runtime = "nodejs";

function isConfiguredAdmin(did: string) {
  return (process.env.ADMIN_DIDS || "").split(",").map((value) => value.trim()).filter(Boolean).includes(did);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const verified = await verifySession(body?.session);
    if (!isConfiguredAdmin(verified.did)) {
      return NextResponse.json({ error: "Page introuvable." }, { status: 404 });
    }
    return NextResponse.json({ authorized: true, did: verified.did, handle: verified.handle }, {
      headers: { "Cache-Control": "no-store, private", Pragma: "no-cache" },
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Accès administrateur refusé." }, { status: sessionErrorStatus(error) });
  }
}