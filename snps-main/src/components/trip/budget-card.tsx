"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Wallet, Users, BedDouble, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Price, useCurrency } from "@/components/shared/currency-provider";
import { budgetLineItems } from "@/lib/budget";
import { titleize } from "@/lib/utils";
import type { Trip } from "@/types";

const QUALITY_LABEL: Record<string, string> = {
  low: "Budget stays",
  mid: "Comfort stays",
  high: "Premium stays",
};

export function BudgetCard({ trip }: { trip: Trip }) {
  const { live } = useCurrency();
  const b = trip.budget;
  const items = budgetLineItems(b);
  const max = b.total || 1;

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold leading-tight">
              Trip budget
            </h3>
            <p className="text-xs text-muted-foreground">
              {QUALITY_LABEL[b.stayQuality]} · estimate
            </p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={b.total}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="text-right"
          >
            <p className="font-numeric text-2xl font-semibold leading-none">
              <Price inr={b.total} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              <Price inr={b.perPerson} />/person
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* meta chips */}
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <Meta icon={<BedDouble className="h-3.5 w-3.5" />} text={`${b.nights} nights · ${b.rooms} room${b.rooms > 1 ? "s" : ""}`} />
        <Meta icon={<Users className="h-3.5 w-3.5" />} text={`${b.travelers} traveler${b.travelers > 1 ? "s" : ""}`} />
        <Meta icon={<CalendarDays className="h-3.5 w-3.5" />} text={<><Price inr={b.perDay} />/day</>} />
      </div>

      {/* proportion bar */}
      <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {items.map((it) => (
          <motion.div
            key={it.key}
            className="h-full"
            style={{ background: it.color }}
            initial={{ width: 0 }}
            animate={{ width: `${(it.value / max) * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            title={it.label}
          />
        ))}
      </div>

      {/* line items */}
      <ul className="mt-4 space-y-2.5">
        {items.map((it) => (
          <li key={it.key} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: it.color }}
              />
              {it.label}
            </span>
            <span className="font-numeric font-medium">
              <Price inr={it.value} />
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-[11px] text-muted-foreground">
        Estimate for {titleize(trip.destinationKey)} · rates {live ? "live" : "approx"} ·
        excludes flights. Re-optimizing updates activity costs live.
      </p>
    </Card>
  );
}

function Meta({ icon, text }: { icon: React.ReactNode; text: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
      <span className="text-muted-foreground">{icon}</span>
      {text}
    </span>
  );
}
