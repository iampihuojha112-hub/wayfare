"use client";

import { motion } from "framer-motion";
import { MapPin, Route, Wallet } from "lucide-react";
import { CATEGORY_META, GROUPS } from "@/lib/constants";
import { useCurrency } from "@/components/shared/currency-provider";
import type { Trip } from "@/types";

export function ScoreRing({ score }: { score: number }) {
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - score / 100);
  const color = score >= 75 ? "#6B8F71" : score >= 55 ? "#C2A15A" : "#C9755A";

  return (
    <div className="relative grid h-[68px] w-[68px] place-items-center">
      <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90">
        <circle cx="34" cy="34" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <motion.circle
          cx="34"
          cy="34"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="font-numeric absolute text-lg font-semibold">{score}</span>
    </div>
  );
}

export function TripSummary({ trip }: { trip: Trip }) {
  const { format } = useCurrency();
  const topCategory = Object.entries(trip.stats.categoryBreakdown).sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
        <ScoreRing score={trip.score} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Trip score
          </p>
          <p className="font-display text-lg font-semibold leading-tight">
            {trip.score >= 75
              ? "Beautifully tuned"
              : trip.score >= 55
                ? "Solid plan"
                : "Workable — try re-optimizing"}
          </p>
          {topCategory && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Leans {CATEGORY_META[topCategory as keyof typeof CATEGORY_META]?.label.toLowerCase()} ·{" "}
              {GROUPS.find((g) => g.value === trip.vibeSnapshot.group)?.label}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat
          icon={<MapPin className="h-4 w-4" />}
          value={String(trip.stats.poiCount)}
          label="stops"
        />
        <Stat
          icon={<Route className="h-4 w-4" />}
          value={`${trip.stats.totalDistanceKm}`}
          label="km"
        />
        <Stat
          icon={<Wallet className="h-4 w-4" />}
          value={format(trip.budget.total)}
          label="total est."
        />
      </div>

      {trip.members.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Group satisfaction
          </p>
          <div className="space-y-3">
            {trip.members.map((m, i) => (
              <div key={`${m.name}-${i}`}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium">{m.name || `Member ${i + 1}`}</span>
                  <span className="font-numeric text-muted-foreground">
                    {m.satisfaction}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full rounded-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${m.satisfaction}%` }}
                    transition={{ duration: 0.8, delay: 0.1 * i, ease: "easeOut" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3 text-center shadow-soft">
      <div className="mx-auto mb-1 grid h-8 w-8 place-items-center rounded-lg bg-primary/12 text-primary">
        {icon}
      </div>
      <p className="font-numeric text-base font-semibold leading-tight">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
