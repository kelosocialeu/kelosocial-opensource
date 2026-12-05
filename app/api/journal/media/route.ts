import { NextResponse } from "next/server";
import { AtpAgent } from "@atproto/api";

const COLLECTION = process.env.PUBLIC_JOURNAL_COLLECTION?.trim() || "eu.example.journalmedia";
const REPO_DID = process.env.PUBLIC_JOURNAL_REPO_DID?.trim() || "";
const PDS_URL = process.env.PUBLIC_JOURNAL_PDS_URL?.trim() || "";

type JournalMedia = {
  rkey: string;
  did: string;
  handle: string;
  displayName: string;
  international: boolean;
  continents: string[];
  countries: string[];
  addedAt: string;
};

function normalizeHandle(value: string) { return value.trim().replace(/^@/, "").toLowerCase(); }
function normalizeDid(value: string) { return value.trim().toLowerCase(); }
function cleanTags(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return Array.from(new Set(values.map((value) => String(value).trim()).filter(Boolean))).slice(0, 50);
}

export async function GET() {
  if (!PDS_URL || !REPO_DID) return NextResponse.json({ media: [] });
  try {
    const agent = new AtpAgent({ service: PDS_URL });
    const items: JournalMedia[] = [];
    let cursor: string | undefined;
    do {
      const response = await agent.api.com.atproto.repo.listRecords({ repo: REPO_DID, collection: COLLECTION, limit: 100, cursor });
      for (const item of response.data.records) {
        const value = item.value as Record<string, unknown>;
        if (typeof value.did !== "string" || typeof value.handle !== "string") continue;
        items.push({
          rkey: item.uri.split("/").pop() || "",
          did: normalizeDid(value.did),
          handle: normalizeHandle(value.handle),
          displayName: typeof value.displayName === "string" ? value.displayName : normalizeHandle(value.handle),
          international: value.international === true,
          continents: cleanTags(value.continents),
          countries: cleanTags(value.countries),
          addedAt: typeof value.addedAt === "string" ? value.addedAt : "",
        });
      }
      cursor = response.data.cursor;
    } while (cursor && items.length < 500);
    return NextResponse.json({ media: items.sort((a, b) => a.displayName.localeCompare(b.displayName, "fr")) });
  } catch (error) {
    console.error("[journal/media GET]", error);
    return NextResponse.json({ error: "Impossible de charger les médias du Journal.", media: [] }, { status: 502 });
  }
}
