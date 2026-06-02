"use client";

import * as React from "react";
import { CloudRain, Thermometer, CalendarRange } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MONTHS } from "@/lib/destination-info";
import type { DestinationInfo, LngLat } from "@/types";
import type { WeatherPayload } from "@/lib/weather";

type Status = "loading" | "live" | "fallback";

export function WeatherCard({
  center,
  climate,
  onSuggestRain,
}: {
  center: LngLat;
  climate: DestinationInfo["climate"];
  onSuggestRain?: () => void;
}) {
  const [status, setStatus] = React.useState<Status>("loading");
  const [data, setData] = React.useState<WeatherPayload | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch(`/api/weather?lat=${center.lat}&lng=${center.lng}`)
      .then((r) => r.json())
      .then((j) => {
        if (!active) return;
        if (j?.ok) {
          setData(j.data);
          setStatus("live");
        } else {
          setStatus("fallback");
        }
      })
      .catch(() => active && setStatus("fallback"));
    return () => {
      active = false;
    };
  }, [center.lat, center.lng]);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
            <Thermometer className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold leading-tight">
              Weather
            </h3>
            <p className="text-xs text-muted-foreground">
              {status === "live"
                ? "Live forecast · Open-Meteo"
                : status === "loading"
                  ? "Fetching live forecast…"
                  : "Typical conditions"}
            </p>
          </div>
        </div>
        {data && (
          <div className="text-right">
            <p className="font-numeric text-2xl font-semibold leading-none">
              {data.current.tempC}°
            </p>
            <p className="text-xs text-muted-foreground">
              {data.current.emoji} {data.current.label}
            </p>
          </div>
        )}
      </div>

      {/* Forecast strip (live) or climate summary (fallback) */}
      {data ? (
        <>
          <div className="mt-5 grid grid-cols-5 gap-2">
            {data.daily.slice(0, 5).map((d) => (
              <div
                key={d.date}
                className="rounded-xl border border-border bg-background p-2 text-center"
              >
                <p className="text-[10px] uppercase text-muted-foreground">
                  {new Date(d.date).toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                </p>
                <p className="my-1 text-lg leading-none">{d.emoji}</p>
                <p className="font-numeric text-xs font-medium">{d.max}°</p>
                <p className="font-numeric text-[10px] text-muted-foreground">
                  {d.min}°
                </p>
              </div>
            ))}
          </div>

          {data.rainSoon && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-primary/10 px-3 py-2.5">
              <p className="flex items-center gap-2 text-sm text-foreground/90">
                <CloudRain className="h-4 w-4 text-primary" />
                Rain likely soon.
              </p>
              {onSuggestRain && (
                <Button size="sm" variant="secondary" onClick={onSuggestRain}>
                  Re-optimize for rain
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">{climate.summary}</p>
      )}

      {/* Best time to visit */}
      <div className="mt-5">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <CalendarRange className="h-3.5 w-3.5" /> Best time to visit
        </p>
        <div className="flex flex-wrap gap-1">
          {MONTHS.map((m, i) => {
            const month = i + 1;
            const best = climate.bestMonths.includes(month);
            const shoulder = climate.shoulderMonths.includes(month);
            const avoid = climate.avoidMonths.includes(month);
            return (
              <span
                key={m}
                className="rounded-md px-1.5 py-0.5 text-[10px] font-medium"
                style={{
                  background: best
                    ? "#6B8F71"
                    : shoulder
                      ? "#C2A15A"
                      : avoid
                        ? "#C0654E33"
                        : "hsl(var(--muted))",
                  color: best || shoulder ? "#fff" : "hsl(var(--muted-foreground))",
                }}
                title={
                  best ? "Ideal" : shoulder ? "Shoulder" : avoid ? "Avoid" : "OK"
                }
              >
                {m}
              </span>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          <Legend color="#6B8F71" label="Ideal" />
          <Legend color="#C2A15A" label="Shoulder" />
          <Legend color="#C0654E" label="Avoid" />
        </div>
      </div>
    </Card>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
