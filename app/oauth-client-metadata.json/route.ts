import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://example.com").replace(/\/$/, "");
  return NextResponse.json({
    client_id: process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID?.trim() || `${appUrl}/oauth-client-metadata.json`,
    client_name: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Social Network",
    client_uri: appUrl,
    logo_uri: process.env.NEXT_PUBLIC_APP_LOGO_URL?.trim() || `${appUrl}/brand-placeholder.svg`,
    tos_uri: process.env.NEXT_PUBLIC_TERMS_URL?.trim() || `${appUrl}/terms`,
    policy_uri: process.env.NEXT_PUBLIC_PRIVACY_URL?.trim() || `${appUrl}/privacy`,
    redirect_uris: [process.env.NEXT_PUBLIC_OAUTH_CALLBACK_URL?.trim() || `${appUrl}/signup/oauth/callback`],
    scope: "atproto",
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
    application_type: "web",
    dpop_bound_access_tokens: true,
  });
}
