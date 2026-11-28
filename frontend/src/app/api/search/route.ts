import { NextResponse } from "next/server";
import { searchEvents } from "@/lib/soroban";
import { groupSearchHits, searchHitsFromEvents } from "@/lib/search";
import { rateLimitRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_QUERY_LENGTH = 200;
const EVENT_SAMPLE = 20;

/** Categorised search suggestions for the SearchBar dropdown. */
export async function GET(req: Request) {
  const limited = rateLimitRequest(req, { scope: "search" });
  if (limited) return limited;

  const query = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (query.length < 2 || query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json({ hits: [] });
  }

  try {
    const events = await searchEvents(query, EVENT_SAMPLE);
    const hits = groupSearchHits(searchHitsFromEvents(events)).flatMap((group) => group.hits);
    return NextResponse.json({ hits });
  } catch (error) {
    console.error("[search] suggestion lookup failed", error);
    return NextResponse.json({ hits: [], error: "Search is unavailable." }, { status: 502 });
  }
}
