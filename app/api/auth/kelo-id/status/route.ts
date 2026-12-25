import { NextRequest, NextResponse } from "next/server";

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

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") || "";
  const clientState = request.nextUrl.searchParams.get("state") || "";
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[A-Za-z0-9_-]{43}$/.test(clientState)) {
    return NextResponse.json({ error: "Demande de connexion invalide." }, { status: 400 });
  }
  try {
    const { baseUrl, secret } = getConfig();
    const url = new URL("/api/integrations/kelo-social/challenges", baseUrl);
    url.searchParams.set("id", id);
    url.searchParams.set("clientState", clientState);
    const response = await fetch(url, {
      headers: { "x-kelo-secret": secret, Accept: "application/json" },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return NextResponse.json({ error: data.error || "Impossible de vérifier le QR." }, { status: response.status });
    if (data.clientState !== clientState) return NextResponse.json({ error: "La réponse Kelo ID ne correspond pas à cette demande." }, { status: 409 });
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store, private", Pragma: "no-cache" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Kelo ID est temporairement indisponible." }, { status: 503 });
  }
}