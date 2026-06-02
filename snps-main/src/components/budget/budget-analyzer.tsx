"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Minus,
  Plus,
  Wallet,
  Sparkles,
  Globe2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/components/shared/currency-provider";
import {
  CURRENCIES,
  formatMoney,
  type CurrencyCode,
} from "@/lib/currency";
import {
  analyzeBudget,
  budgetLineItems,
  costModelForLevel,
  infoFromCosts,
  COST_LEVELS,
} from "@/lib/budget";
import {
  findKnownDestination,
  KNOWN_DESTINATIONS,
} from "@/lib/destination-info";
import { estimateLocationCosts, type LocationCostModel } from "@/actions/budget";
import { cn } from "@/lib/utils";
import type { StayQuality } from "@/types";

const QUALITIES: { key: StayQuality; label: string; hint: string }[] = [
  { key: "low", label: "Budget", hint: "Hostels, street food" },
  { key: "mid", label: "Comfort", hint: "3–4★, mixed dining" },
  { key: "high", label: "Luxury", hint: "Boutique, fine dining" },
];

const ALL_CODES: CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];

export function BudgetAnalyzer() {
  const { rates, live } = useCurrency();

  const [location, setLocation] = React.useState("Goa");
  const [costLevel, setCostLevel] = React.useState(COST_LEVELS[0].key);
  const [quality, setQuality] = React.useState<StayQuality>("mid");
  const [days, setDays] = React.useState(4);
  const [travelers, setTravelers] = React.useState(2);
  const [codes, setCodes] = React.useState<CurrencyCode[]>(["INR", "USD", "EUR"]);
  const [aiCosts, setAiCosts] = React.useState<LocationCostModel | null>(null);
  const [aiBusy, setAiBusy] = React.useState(false);

  const known = findKnownDestination(location);
  const level = COST_LEVELS.find((l) => l.key === costLevel) ?? COST_LEVELS[0];
  // AI costs only apply while they match the typed location.
  const aiActive = aiCosts && aiCosts.location.toLowerCase() === location.trim().toLowerCase();

  const askAI = async () => {
    setAiBusy(true);
    const res = await estimateLocationCosts(location);
    setAiBusy(false);
    if (res.ok) {
      setAiCosts(res.data);
      toast.success(`AI cost estimate for ${res.data.location} ✨`, {
        description: res.data.note,
      });
    } else {
      toast.error("AI estimate unavailable", { description: res.error });
    }
  };

  const budget = React.useMemo(() => {
    if (known) {
      return analyzeBudget({ info: known.info, quality, days, travelers, activityMult: 1 });
    }
    if (aiActive && aiCosts) {
      return analyzeBudget({
        info: infoFromCosts(aiCosts),
        quality,
        days,
        travelers,
        activityMult: 1,
        activityPerPersonOverride: aiCosts.activityPerDay[quality] * Math.max(1, days),
      });
    }
    return analyzeBudget({
      info: costModelForLevel(level.mult),
      quality,
      days,
      travelers,
      activityMult: level.mult,
    });
  }, [known, aiActive, aiCosts, level.mult, quality, days, travelers]);

  const items = budgetLineItems(budget);
  const max = budget.total || 1;
  const primary = codes[0] ?? "INR";
  const fmt = (inr: number, code: CurrencyCode = primary) =>
    formatMoney(inr, code, rates);

  const toggleCode = (c: CurrencyCode) =>
    setCodes((prev) =>
      prev.includes(c)
        ? prev.length > 1
          ? prev.filter((x) => x !== c)
          : prev
        : [...prev, c],
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      {/* ── Inputs ─────────────────────────────────────────────── */}
      <Card className="space-y-6 p-6">
        <div className="space-y-2">
          <Label htmlFor="loc">Destination</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="loc"
              list="known-cities"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Type any city — e.g. Lisbon, Bali, Tokyo"
              className="pl-9"
            />
            <datalist id="known-cities">
              {KNOWN_DESTINATIONS.map((d) => (
                <option key={d.key} value={d.name} />
              ))}
            </datalist>
          </div>
          {known ? (
            <p className="flex items-center gap-1.5 text-xs text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Using real {known.name} cost data.
            </p>
          ) : aiActive ? (
            <p className="flex items-center gap-1.5 text-xs text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              AI cost estimate for {aiCosts?.location}.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Pick a cost-of-living level, or get an AI estimate for this exact
              place.
            </p>
          )}

          {!known && (
            <Button
              type="button"
              variant={aiActive ? "secondary" : "accent"}
              size="sm"
              onClick={askAI}
              disabled={aiBusy || location.trim().length < 2}
              className="w-full"
            >
              {aiBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {aiBusy
                ? "Estimating…"
                : aiActive
                  ? "Re-estimate with AI"
                  : `Estimate ${location.trim() || "this place"} with AI`}
            </Button>
          )}
        </div>

        {/* Cost level — only when not a known city and no AI estimate yet */}
        {!known && !aiActive && (
          <div className="space-y-2">
            <Label>Cost of living</Label>
            <div className="grid grid-cols-2 gap-2">
              {COST_LEVELS.map((l) => (
                <button
                  key={l.key}
                  type="button"
                  onClick={() => setCostLevel(l.key)}
                  className={cn(
                    "rounded-2xl border p-3 text-left transition-all",
                    costLevel === l.key
                      ? "border-primary bg-primary/10"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <span className="block text-sm font-semibold">{l.label}</span>
                  <span className="text-[11px] text-muted-foreground">{l.note}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label>Stay quality</Label>
          <div className="grid grid-cols-3 gap-2">
            {QUALITIES.map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => setQuality(q.key)}
                className={cn(
                  "rounded-2xl border p-3 text-left transition-all",
                  quality === q.key
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <span className="block text-sm font-semibold">{q.label}</span>
                <span className="text-[11px] text-muted-foreground">{q.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Days of stay</Label>
            <Stepper value={days} min={1} max={30} onChange={setDays} suffix={days === 1 ? "day" : "days"} />
          </div>
          <div className="space-y-2">
            <Label>Travelers</Label>
            <Stepper value={travelers} min={1} max={12} onChange={setTravelers} suffix={travelers === 1 ? "person" : "people"} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Show me in…</Label>
          <div className="flex flex-wrap gap-2">
            {ALL_CODES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleCode(c)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all",
                  codes.includes(c)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                {CURRENCIES[c].symbol} {c}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* ── Result ─────────────────────────────────────────────── */}
      <div className="space-y-5">
        {/* Totals per currency */}
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold leading-tight">
                Estimated total
              </h3>
              <p className="text-xs text-muted-foreground">
                {days} days · {budget.nights} nights · {travelers} traveler
                {travelers > 1 ? "s" : ""} · {budget.rooms} room
                {budget.rooms > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {codes.map((c) => (
              <motion.div
                key={c + budget.total}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-border bg-background p-4"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {CURRENCIES[c].label}
                </p>
                <p className="font-numeric mt-1 text-2xl font-semibold">
                  {fmt(budget.total, c)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {fmt(budget.perPerson, c)}/person · {fmt(budget.perDay, c)}/day
                </p>
              </motion.div>
            ))}
          </div>
        </Card>

        {/* Breakdown */}
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">Breakdown</h3>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Globe2 className="h-3.5 w-3.5" />
              shown in {primary} · rates {live ? "live" : "approx"}
            </span>
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {items.map((it) => (
              <motion.div
                key={it.key}
                className="h-full"
                style={{ background: it.color }}
                initial={{ width: 0 }}
                animate={{ width: `${(it.value / max) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                title={it.label}
              />
            ))}
          </div>

          <ul className="mt-4 space-y-2.5">
            {items.map((it) => (
              <li
                key={it.key}
                className="flex items-center justify-between text-sm"
              >
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: it.color }}
                  />
                  {it.label}
                </span>
                <span className="font-numeric font-medium">{fmt(it.value)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm">
            <span className="font-medium">Total</span>
            <span className="font-numeric text-base font-semibold">
              {fmt(budget.total)}
            </span>
          </div>

          <p className="mt-3 text-[11px] text-muted-foreground">
            Estimates cover stay, food, local transport, activities and an 8%
            buffer. Flights and visas are excluded.{" "}
            {known || aiActive
              ? ""
              : "Adjust the cost-of-living level, or get an AI estimate for this place."}
          </p>
        </Card>

        <div className="flex flex-wrap gap-2">
          {known && (
            <Badge variant="accent" className="gap-1">
              <Sparkles className="h-3 w-3" /> Real {known.name} pricing
            </Badge>
          )}
          {!known && aiActive && (
            <Badge variant="accent" className="gap-1">
              <Sparkles className="h-3 w-3" /> AI estimate · {aiCosts?.location}
            </Badge>
          )}
          <Badge variant="muted">Deterministic maths · INR base</Badge>
        </div>
      </div>
    </div>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  suffix?: string;
}) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card px-2 py-1.5">
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-secondary disabled:opacity-40"
        aria-label="Decrease"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="font-numeric text-sm font-semibold">
        {value}
        {suffix ? (
          <span className="ml-1 font-sans font-normal text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </span>
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-secondary disabled:opacity-40"
        aria-label="Increase"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
