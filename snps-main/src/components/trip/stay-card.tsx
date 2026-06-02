"use client";

import { BedDouble, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/shared/currency-provider";
import { BUDGET_TIERS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DestinationInfo, StayQuality } from "@/types";

const TIERS: { key: StayQuality; label: string }[] = [
  { key: "low", label: "Budget" },
  { key: "mid", label: "Comfort" },
  { key: "high", label: "Premium" },
];

export function StayCard({
  info,
  selected,
}: {
  info: DestinationInfo;
  selected: StayQuality;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary">
          <BedDouble className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold leading-tight">
            Where to stay
          </h3>
          <p className="text-xs text-muted-foreground">
            Nightly rates by comfort level
          </p>
        </div>
      </div>

      {/* Price tiers */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {TIERS.map((t) => {
          const active = t.key === selected;
          return (
            <div
              key={t.key}
              className={cn(
                "rounded-2xl border p-3 text-center",
                active
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card",
              )}
            >
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {t.label}
              </p>
              <p className="font-numeric mt-1 text-sm font-semibold">
                <Price inr={info.stayPerNight[t.key]} />
              </p>
              <p className="text-[10px] text-muted-foreground">/night</p>
            </div>
          );
        })}
      </div>

      {/* Areas */}
      <div className="mt-5 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Best neighborhoods
        </p>
        {info.areas.map((a) => (
          <div
            key={a.name}
            className="rounded-2xl border border-border bg-background p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 font-medium">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {a.name}
              </p>
              <Badge variant="muted">
                {BUDGET_TIERS[a.priceTier]?.glyph ?? "₹"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-accent">{a.vibe}</p>
            <p className="mt-1 text-sm text-muted-foreground">{a.note}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
