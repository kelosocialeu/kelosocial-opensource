import { NextResponse } from "next/server";
import { AtpAgent } from "@atproto/api";

const COLLECTION = process.env.PUBLIC_CERTIFICATION_COLLECTION?.trim() || "eu.example.certification";
const PDS_URL = process.env.PUBLIC_CERTIFICATION_PDS_URL?.trim() || "";
const REPO_DID = process.env.PUBLIC_CERTIFICATION_REPO_DID?.trim() || "";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const CACHE_TTL_MS = 30_000;
let cachedRecords: unknown[] | null = null;
let cachedAt = 0;
let pendingFetch: Promise<unknown[]> | null = null;

async function fetchCertificationRecords(): Promise<unknown[]> {
  if (!PDS_URL || !REPO_DID) return [];
  try {
    const agent = new AtpAgent({ service: PDS_URL });
    const records: unknown[] = [];
    let cursor: string | undefined;
    do {
      const response = await agent.api.com.atproto.repo.listRecords({ repo: REPO_DID, collection: COLLECTION, limit: 100, cursor });
      records.push(...response.data.records.map((item) => item.value));
      cursor = response.data.cursor;
    } while (cursor);
    cachedRecords = records;
    cachedAt = Date.now();
    return records;
  } catch (error) {
    if (cachedRecords) return cachedRecords;
    throw error;
  }
}

export async function GET() {
  if (!PDS_URL || !REPO_DID) return NextResponse.json({ records: [], meta: { count: 0, configured: false } });
  try {
    if (cachedRecords && Date.now() - cachedAt < CACHE_TTL_MS) {
      return NextResponse.json({ records: cachedRecords, meta: { count: cachedRecords.length, cached: true } }, { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" } });
    }
    if (!pendingFetch) pendingFetch = fetchCertificationRecords().finally(() => { pendingFetch = null; });
    const records = await pendingFetch;
    return NextResponse.json({ records, meta: { count: records.length, configured: true, fetchedAt: new Date().toISOString() } }, { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" } });
  } catch (error) {
    console.error("[api/certifications] lecture impossible", error);
    return NextResponse.json({ error: "Impossible de charger les certifications.", records: cachedRecords || [] }, { status: cachedRecords ? 200 : 502, headers: { "Cache-Control": "private, max-age=5" } });
  }
}
