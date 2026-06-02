"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BUDGET_TIERS,
  GROUPS,
  INTERESTS,
  PACES,
} from "@/lib/constants";
import type { BudgetTier, Group, Interest, Pace } from "@/types";

/* ── Pace ─────────────────────────────────────────────────────────────── */

export function PaceSelect({
  value,
  onChange,
}: {
  value: Pace;
  onChange: (p: Pace) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {PACES.map((p) => {
        const active = value === p.value;
        return (
          <button
            key={p.value}
            type="button"
            onClick={() => onChange(p.value)}
            className={cn(
              "relative rounded-2xl border p-3 text-left transition-all",
              active
                ? "border-primary bg-primary/10"
                : "border-border bg-card hover:border-primary/40",
            )}
          >
            <span className="block text-sm font-semibold">{p.label}</span>
            <span className="font-numeric text-xs text-muted-foreground">
              {p.hint}
            </span>
            {active && (
              <motion.span
                layoutId="pace-dot"
                className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ── Interests (multi-select chips) ───────────────────────────────────── */

export function InterestChips({
  value,
  onChange,
}: {
  value: Interest[];
  onChange: (next: Interest[]) => void;
}) {
  const toggle = (i: Interest) => {
    onChange(value.includes(i) ? value.filter((x) => x !== i) : [...value, i]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {INTERESTS.map((it) => {
        const active = value.includes(it.value);
        return (
          <button
            key={it.value}
            type="button"
            onClick={() => toggle(it.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all active:scale-95",
              active
                ? "border-primary bg-primary text-primary-foreground shadow-soft"
                : "border-border bg-card text-foreground hover:border-primary/40",
            )}
          >
            <span>{it.emoji}</span>
            {it.label}
            {active && <Check className="h-3.5 w-3.5" />}
          </button>
        );
      })}
    </div>
  );
}

/* ── Budget ───────────────────────────────────────────────────────────── */

export function BudgetSelect({
  value,
  onChange,
}: {
  value: BudgetTier;
  onChange: (b: BudgetTier) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {BUDGET_TIERS.map((b) => {
        const active = value === b.value;
        return (
          <button
            key={b.value}
            type="button"
            onClick={() => onChange(b.value)}
            className={cn(
              "rounded-2xl border p-3 text-center transition-all",
              active
                ? "border-primary bg-primary/10"
                : "border-border bg-card hover:border-primary/40",
            )}
          >
            <span className="font-numeric block text-base font-semibold text-primary">
              {b.glyph}
            </span>
            <span className="text-[11px] text-muted-foreground">{b.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Group ────────────────────────────────────────────────────────────── */

export function GroupSelect({
  value,
  onChange,
}: {
  value: Group;
  onChange: (g: Group) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {GROUPS.map((g) => {
        const active = value === g.value;
        return (
          <button
            key={g.value}
            type="button"
            onClick={() => onChange(g.value)}
            className={cn(
              "rounded-2xl border p-3 text-center transition-all",
              active
                ? "border-primary bg-primary/10"
                : "border-border bg-card hover:border-primary/40",
            )}
          >
            <span className="block text-xl">{g.emoji}</span>
            <span className="text-[11px] font-medium">{g.label}</span>
          </button>
        );
      })}
    </div>
  );
}
