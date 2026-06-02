import { NextResponse, type NextRequest } from "next/server";
import { describeWeather, isWetCode, type WeatherPayload } from "@/lib/weather";

/**
 * GET /api/weather?lat=&lng= — live forecast via Open-Meteo (no API key).
 * Cached for 30 minutes. Returns a clean payload or a 502 the client can fall
 * back from (to the deterministic climate model).
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, error: "lat and lng are required." },
      { status: 400 },
    );
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,weather_code,precipitation` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&forecast_days=5&timezone=auto`;

  try {
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    const j = await res.json();

    const curCode = j.current?.weather_code ?? 0;
    const daily = (j.daily?.time ?? []).map((date: string, i: number) => {
      const code = j.daily.weather_code[i] ?? 0;
      const meta = describeWeather(code);
      return {
        date,
        max: Math.round(j.daily.temperature_2m_max[i]),
        min: Math.round(j.daily.temperature_2m_min[i]),
        code,
        label: meta.label,
        emoji: meta.emoji,
        rainProb: j.daily.precipitation_probability_max?.[i] ?? 0,
      };
    });

    const rainSoon =
      isWetCode(curCode) ||
      daily.slice(0, 2).some((d: { rainProb: number; code: number }) =>
        d.rainProb >= 55 || isWetCode(d.code),
      );

    const payload: WeatherPayload = {
      current: {
        tempC: Math.round(j.current?.temperature_2m ?? 0),
        code: curCode,
        ...describeWeather(curCode),
        precip: j.current?.precipitation ?? 0,
      },
      daily,
      rainSoon,
    };

    return NextResponse.json({ ok: true, data: payload });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Weather unavailable.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
