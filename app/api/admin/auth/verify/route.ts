import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/server/verify-session";
import { createAdminToken, isAdminDid, verifyAdminPassword, verifyAdminTotp, verifyAdminToken } from "@/lib/server/admin-auth";

export const runtime = "nodejs";
const PREAUTH_COOKIE = "instance_admin_preauth";
const SESSION_COOKIE = "instance_admin_session";
const PREAUTH_TTL = 5 * 60;
const SESSION_TTL = 8 * 60 * 60;
const attempts = new Map<string, { count: number; lockedUntil: number }>();

function locked(did: string) { const state = attempts.get(did); if (!state || state.lockedUntil <= Date.now()) { if (state) attempts.delete(did); return false; } return true; }
function failed(did: string) { const count = (attempts.get(did)?.count || 0) + 1; attempts.set(did, { count, lockedUntil: count >= 5 ? Date.now() + 15 * 60 * 1000 : 0 }); }
function cookieOptions(maxAge: number) { return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge }; }

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const verified = await verifySession(body?.session);
    if (!isAdminDid(verified.did)) return NextResponse.json({ error: "Page introuvable." }, { status: 404 });
    if (locked(verified.did)) return NextResponse.json({ error: "Trop de tentatives. Réessayez dans 15 minutes." }, { status: 429 });
    const step = body?.step;
    if (step === "password") {
      if (!verifyAdminPassword(typeof body.password === "string" ? body.password : "")) { failed(verified.did); return NextResponse.json({ error: "Mot de passe administrateur incorrect." }, { status: 401 }); }
      const response = NextResponse.json({ success: true, step: "totp" }, { headers: { "Cache-Control": "no-store" } });
      response.cookies.set(PREAUTH_COOKIE, createAdminToken(verified.did, PREAUTH_TTL), cookieOptions(PREAUTH_TTL));
      return response;
    }
    if (step === "totp") {
      const preauth = request.cookies.get(PREAUTH_COOKIE)?.value;
      if (!verifyAdminToken(preauth, verified.did)) return NextResponse.json({ error: "La vérification a expiré. Recommencez." }, { status: 401 });
      if (!verifyAdminTotp(typeof body.code === "string" ? body.code.replace(/\s/g, "") : "")) { failed(verified.did); return NextResponse.json({ error: "Code Google Authenticator incorrect ou expiré." }, { status: 401 }); }
      attempts.delete(verified.did);
      const response = NextResponse.json({ success: true, authorized: true, did: verified.did, handle: verified.handle }, { headers: { "Cache-Control": "no-store" } });
      response.cookies.set(SESSION_COOKIE, createAdminToken(verified.did, SESSION_TTL), cookieOptions(SESSION_TTL));
      response.cookies.set(PREAUTH_COOKIE, "", cookieOptions(0));
      return response;
    }
    return NextResponse.json({ error: "Étape de vérification invalide." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Vérification administrateur indisponible." }, { status: 401 });
  }
}