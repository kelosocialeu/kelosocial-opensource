import { NextResponse } from "next/server";
import { discoverAccount } from "@/lib/atproto/discovery";
import { checkRequestRateLimit } from "@/lib/server/request-rate-limit";
import { assertPublicHostname } from "@/lib/server/safe-host";

export const runtime = "nodejs";

function normalizeOrigin(value: string) {
  return value.trim().replace(/\/$/, "");
}

export async function POST(request: Request) {
  const rate = checkRequestRateLimit(request, "password-reset-request", "all", 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Veuillez réessayer plus tard." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds), "Cache-Control": "no-store" } }
    );
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 16 * 1024) return NextResponse.json({ error: "Requête trop volumineuse." }, { status: 413 });

  try {
    const body = await request.json();
    const identifier = String(body?.identifier || "").trim();
    const suppliedEmail = String(body?.email || "").trim().toLowerCase();
    if (!identifier && !suppliedEmail) {
      return NextResponse.json({ error: "Saisissez votre handle ou votre adresse e-mail." }, { status: 400 });
    }

    let targetPdsUrl = normalizeOrigin(process.env.DEFAULT_PDS_URL || process.env.ATPROTO_PDS_URL || process.env.PDS_URL || "");
    let email = suppliedEmail;

    if (identifier) {
      const normalizedIdentifier = identifier.replace(/^@/, "");
      if (normalizedIdentifier.startsWith("did:web:")) {
        await assertPublicHostname(decodeURIComponent(normalizedIdentifier.slice("did:web:".length).split(":")[0]));
      } else if (!normalizedIdentifier.startsWith("did:")) {
        await assertPublicHostname(normalizedIdentifier);
      }
      const account = await discoverAccount(identifier);
      targetPdsUrl = normalizeOrigin(account.pdsUrl);
      if (!email) {
        return NextResponse.json({
          error: "Saisissez également l'adresse e-mail associée au compte. Cette édition ne consulte pas les données privées d'un PDS.",
          externalPds: true,
          pdsUrl: account.pdsUrl,
        }, { status: 400 });
      }
    }

    if (!targetPdsUrl) {
      return NextResponse.json({ error: "Configurez DEFAULT_PDS_URL ou indiquez un compte AT Protocol pour déterminer le PDS." }, { status: 400 });
    }

    const response = await fetch(`${targetPdsUrl}/xrpc/com.atproto.server.requestPasswordReset`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });

    if (!response.ok) {
      let message = "Le PDS n’a pas pu envoyer le code de réinitialisation.";
      try {
        const data = await response.json();
        if (typeof data?.message === "string") message = data.message;
      } catch {}
      return NextResponse.json({ error: message }, { status: response.status });
    }

    return NextResponse.json({
      success: true,
      pdsUrl: targetPdsUrl,
      message: "Si le compte peut être récupéré, un code a été envoyé à l’adresse e-mail associée.",
    });
  } catch (error) {
    console.error("[password-reset/request]", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Demande de réinitialisation impossible.",
    }, { status: 500 });
  }
}
