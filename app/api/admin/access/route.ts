import { NextRequest, NextResponse } from "next/server";
import { verifySession, sessionErrorStatus } from "@/lib/server/verify-session";
import { isAdminDid, verifyAdminToken } from "@/lib/server/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const verified = await verifySession(body?.session);
    if (!isAdminDid(verified.did)) {
      return NextResponse.json({ error: "Page introuvable." }, { status: 404 });
    }
    if (!verifyAdminToken(request.cookies.get("instance_admin_session")?.value, verified.did)) {
      return NextResponse.json({ error: "Authentification administrateur requise.", needsTwoFactor: true }, { status: 401 });
    }
    return NextResponse.json({ authorized: true, did: verified.did, handle: verified.handle }, {
      headers: { "Cache-Control": "no-store, private", Pragma: "no-cache" },
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Accès administrateur refusé." }, { status: sessionErrorStatus(error) });
  }
}