import { NextResponse } from "next/server";
import { FALLBACK_RATES, type CurrencyCode } from "@/lib/currency";

/**
 * GET /api/rates — INR-based exchange rates via open.er-api.com (no API key).
 * Cached for an hour; falls back to static rates so the UI never breaks.
 */
export async function GET() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/INR", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`er-api ${res.status}`);
    const j = await res.json();
    const r = j.rates ?? {};
    const rates: Record<CurrencyCode, number> = {
      INR: 1,
      USD: r.USD ?? FALLBACK_RATES.USD,
      EUR: r.EUR ?? FALLBACK_RATES.EUR,
      GBP: r.GBP ?? FALLBACK_RATES.GBP,
    };
    return NextResponse.json({ ok: true, data: { rates, live: true } });
  } catch {
    return NextResponse.json({
      ok: true,
      data: { rates: FALLBACK_RATES, live: false },
    });
  }
}
