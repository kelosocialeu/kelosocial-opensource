"use client";

import { BrowserOAuthClient } from "@atproto/oauth-client-browser";

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://example.com").replace(/\/$/, "");
export const PDS_OAUTH_URL = process.env.NEXT_PUBLIC_PDS_URL?.trim() || "";
export const OAUTH_CLIENT_ID = process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID?.trim() || `${APP_URL}/oauth-client-metadata.json`;
export const OAUTH_CALLBACK_URL = process.env.NEXT_PUBLIC_OAUTH_CALLBACK_URL?.trim() || `${APP_URL}/signup/oauth/callback`;

const metadata = {
  client_id: OAUTH_CLIENT_ID,
  client_name: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Social Network",
  client_uri: APP_URL,
  logo_uri: process.env.NEXT_PUBLIC_APP_LOGO_URL?.trim() || `${APP_URL}/brand-placeholder.svg`,
  tos_uri: process.env.NEXT_PUBLIC_TERMS_URL?.trim() || `${APP_URL}/terms`,
  policy_uri: process.env.NEXT_PUBLIC_PRIVACY_URL?.trim() || `${APP_URL}/privacy`,
  redirect_uris: [OAUTH_CALLBACK_URL] as [string],
  scope: "atproto",
  grant_types: ["authorization_code", "refresh_token"] as ["authorization_code", "refresh_token"],
  response_types: ["code"] as ["code"],
  token_endpoint_auth_method: "none" as const,
  application_type: "web" as const,
  dpop_bound_access_tokens: true,
};

let client: BrowserOAuthClient | null = null;

export function isPdsSignupConfigured() {
  return Boolean(PDS_OAUTH_URL && OAUTH_CLIENT_ID && OAUTH_CALLBACK_URL);
}

export function getPdsOAuthClient() {
  if (!isPdsSignupConfigured()) {
    throw new Error("Configurez NEXT_PUBLIC_PDS_URL et les paramètres OAuth publics avant d'activer la création de compte.");
  }
  if (!client) {
    client = new BrowserOAuthClient({
      clientMetadata: metadata,
      handleResolver: PDS_OAUTH_URL,
      responseMode: "query",
    });
  }
  return client;
}

export async function startPdsSignup(returnTo = "/login") {
  sessionStorage.setItem("social-network-oauth-return", returnTo);
  await getPdsOAuthClient().signIn(PDS_OAUTH_URL, { scope: "atproto", prompt: "create" });
}

export async function finishPdsSignup() {
  return getPdsOAuthClient().init();
}
