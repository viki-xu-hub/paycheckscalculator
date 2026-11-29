import { NextRequest, NextResponse } from "next/server";
import { lookupRate } from "../../lib/rateLookup";

export const runtime = "nodejs";
export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address")?.trim() ?? undefined;
  const zip = request.nextUrl.searchParams.get("zip")?.trim() ?? undefined;

  if (!address && !zip) {
    return NextResponse.json(
      { ok: false, error: "Enter a street address or a five-digit ZIP code." },
      { status: 400 },
    );
  }

  try {
    const result = await lookupRate({ address, zip });
    return NextResponse.json(result, {
      status: result.ok ? 200 : 422,
      headers: result.ok
        ? { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" }
        : { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("rate-lookup failed", error);
    return NextResponse.json(
      { ok: false, error: "The rate service is temporarily unavailable. Try again in a moment." },
      { status: 502 },
    );
  }
}
