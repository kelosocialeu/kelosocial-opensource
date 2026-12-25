import crypto from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function getConfig() {
  const base = (process.env.KELO_ID_URL || "").trim();
  const secret = process.env.KELO_ID_SHARED_SECRET || "";
  if (!base || secret.length < 32) throw new Error("La connexion Kelo ID n’est pas configurée.");
  const url = new URL(base);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("KELO_ID_URL doit être une origine HTTPS sans chemin.");
  }
  return { baseUrl: url.origin, secret };
}

export async function POST() {
  try {
    const { baseUrl, secret } = getConfig();
    const clientState = crypto.randomBytes(32).toString("base64url");
    const response = await fetch(new URL("/api/integrations/kelo-social/challenges", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-kelo-secret": secret },
      body: JSON.stringify({ purpose: "kelo_social_login", clientState }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.id !== "string" || typeof data.qrPayload !== "string") {
      return NextResponse.json({ error: data.error || "Kelo ID n’a pas pu créer le QR." }, { status: response.status || 502 });
    }
    return NextResponse.json({ id: data.id, qrPayload: data.qrPayload, clientState, expiresAt: data.expiresAt }, {
      headers: { "Cache-Control": "no-store, private", Pragma: "no-cache" },
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Connexion Kelo ID indisponible." }, { status: 503 });
  }
}