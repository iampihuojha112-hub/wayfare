"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Clock, Wallet, Repeat } from "lucide-react";
import { DISRUPTIONS } from "@/lib/constants";
import { useCurrency } from "@/components/shared/currency-provider";
import { formatDuration } from "@/lib/utils";
import type { Insight } from "@/types";

export function InsightCard({ insight }: { insight: Insight | null }) {
  const { format } = useCurrency();
  return (
    <AnimatePresence mode="wait">
      {insight && (
        <motion.div
          key={insight.id}
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/12 to-primary/8 p-4"
        >
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/20 text-accent">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-accent">
                {DISRUPTIONS.find((d) => d.trigger === insight.trigger)?.label ??
                  "Re-optimized"}
              </p>
              <h4 className="mt-0.5 font-display text-base font-semibold leading-snug">
                {insight.headline}
              </h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {insight.detail}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {insight.minutesSaved > 0 && (
                  <Metric
                    icon={<Clock className="h-3.5 w-3.5" />}
                    label={`${formatDuration(insight.minutesSaved)} saved`}
                  />
                )}
                {insight.moneySaved > 0 && (
                  <Metric
                    icon={<Wallet className="h-3.5 w-3.5" />}
                    label={`${format(insight.moneySaved)} saved`}
                  />
                )}
                {insight.swaps > 0 && (
                  <Metric
                    icon={<Repeat className="h-3.5 w-3.5" />}
                    label={`${insight.swaps} swap${insight.swaps > 1 ? "s" : ""}`}
                  />
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Metric({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="font-numeric inline-flex items-center gap-1.5 rounded-full bg-background/70 px-2.5 py-1 text-xs font-medium text-foreground">
      <span className="text-accent">{icon}</span>
      {label}
    </span>
  );
}
