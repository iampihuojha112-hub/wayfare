"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DISRUPTIONS } from "@/lib/constants";
import type { DisruptionTrigger, TripConstraints } from "@/types";

/** Maps which constraints a trigger has already activated (for the "on" dot). */
function isActive(trigger: DisruptionTrigger, c: TripConstraints): boolean {
  switch (trigger) {
    case "rain":
      return c.rain;
    case "crowded":
      return c.crowdAvoid;
    case "late":
      return c.latePenalty;
    case "budget":
      return c.budgetCap !== null;
    case "accessible":
      return c.accessibility;
    default:
      return false;
  }
}

export function DisruptionChips({
  constraints,
  pending,
  onTrigger,
}: {
  constraints: TripConstraints;
  pending: DisruptionTrigger | null;
  onTrigger: (t: DisruptionTrigger) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {DISRUPTIONS.map((d) => {
        const active = isActive(d.trigger, constraints);
        const loading = pending === d.trigger;
        return (
          <motion.button
            key={d.trigger}
            whileTap={{ scale: 0.94 }}
            disabled={pending !== null}
            onClick={() => onTrigger(d.trigger)}
            className={cn(
              "group relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all disabled:opacity-60",
              active
                ? "border-accent/50 bg-accent/12 text-accent"
                : "border-border bg-card hover:border-primary/40 hover:bg-secondary",
            )}
            title={d.blurb}
          >
            <span className="text-base leading-none">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                d.emoji
              )}
            </span>
            <span>{d.label}</span>
            {active && (
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
