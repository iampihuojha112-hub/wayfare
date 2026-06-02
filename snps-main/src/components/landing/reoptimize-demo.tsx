"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A self-contained, looping mini-demo of the live re-optimize moment — the
 * marketing version of the real engine. Tapping a chip re-stacks the timeline
 * with layout animations, mirroring what the trip page does for real.
 */

type Tone = "low" | "mid" | "high";

interface MiniStop {
  id: string;
  name: string;
  time: string;
  emoji: string;
  tone: Tone;
}

interface Scenario {
  trigger: string;
  emoji: string;
  label: string;
  note: string;
  stops: MiniStop[];
}

const TONE: Record<Tone, string> = {
  low: "#6B8F71",
  mid: "#C2A15A",
  high: "#C0654E",
};

const BASE: MiniStop[] = [
  { id: "fort", name: "Aguada Fort", time: "11:00", emoji: "🏛️", tone: "high" },
  { id: "beach", name: "Vagator Beach", time: "13:30", emoji: "🌅", tone: "mid" },
  { id: "cafe", name: "Artjuna Café", time: "15:00", emoji: "🍜", tone: "low" },
  { id: "market", name: "Anjuna Market", time: "17:00", emoji: "🛍️", tone: "mid" },
];

const SCENARIOS: Scenario[] = [
  {
    trigger: "default",
    emoji: "✨",
    label: "Your plan",
    note: "Geo-optimized for a balanced, food + heritage day.",
    stops: BASE,
  },
  {
    trigger: "rain",
    emoji: "☔",
    label: "Rain",
    note: "Moved Aguada indoors-first and pulled the café earlier to stay dry.",
    stops: [
      { id: "cafe", name: "Artjuna Café", time: "11:00", emoji: "🍜", tone: "low" },
      { id: "museum", name: "Goa Chitra Museum", time: "13:00", emoji: "🎨", tone: "low" },
      { id: "market", name: "Anjuna Market", time: "15:30", emoji: "🛍️", tone: "mid" },
      { id: "fort", name: "Aguada Fort", time: "17:00", emoji: "🏛️", tone: "low" },
    ],
  },
  {
    trigger: "crowded",
    emoji: "🚶",
    label: "Crowded now",
    note: "Fort to 9am to skip the noon rush — saved ~45 min of queues.",
    stops: [
      { id: "fort", name: "Aguada Fort", time: "9:00", emoji: "🏛️", tone: "low" },
      { id: "beach", name: "Vagator Beach", time: "11:00", emoji: "🌅", tone: "low" },
      { id: "cafe", name: "Artjuna Café", time: "13:30", emoji: "🍜", tone: "low" },
      { id: "market", name: "Anjuna Market", time: "16:00", emoji: "🛍️", tone: "mid" },
    ],
  },
  {
    trigger: "budget",
    emoji: "💸",
    label: "Tighten budget",
    note: "Capped pricey stops, re-picked higher-value spots — saved ₹800.",
    stops: [
      { id: "fort", name: "Aguada Fort", time: "11:00", emoji: "🏛️", tone: "mid" },
      { id: "beach", name: "Vagator Beach", time: "13:00", emoji: "🌅", tone: "low" },
      { id: "shack", name: "Curlies Shack", time: "15:00", emoji: "🍜", tone: "low" },
    ],
  },
];

export function ReoptimizeDemo() {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % SCENARIOS.length);
    }, 2600);
    return () => clearInterval(t);
  }, [paused]);

  const scenario = SCENARIOS[index];

  return (
    <div
      className="w-full select-none rounded-3xl border border-border/80 bg-card/80 p-4 shadow-lift backdrop-blur"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* chip row */}
      <div className="mb-4 flex flex-wrap gap-2">
        {SCENARIOS.map((s, i) => (
          <button
            key={s.trigger}
            onClick={() => setIndex(i)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
              i === index
                ? "border-primary/40 bg-primary/15 text-primary"
                : "border-border bg-background/60 text-muted-foreground hover:border-primary/30",
            )}
          >
            <span>{s.emoji}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* timeline */}
      <motion.ul layout className="space-y-2">
        <AnimatePresence mode="popLayout">
          {scenario.stops.map((stop) => (
            <motion.li
              layout
              key={stop.id}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/70 px-3 py-2.5"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-muted text-base">
                {stop.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{stop.name}</p>
                <p className="font-numeric text-xs text-muted-foreground">
                  {stop.time}
                </p>
              </div>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: TONE[stop.tone] }}
                title={`${stop.tone} crowd`}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {/* insight line */}
      <AnimatePresence mode="wait">
        <motion.div
          key={scenario.trigger}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35 }}
          className="mt-4 flex items-start gap-2 rounded-2xl bg-accent/10 px-3 py-2.5 text-xs text-accent-foreground/90"
        >
          <span className="mt-0.5 text-accent">◆</span>
          <p className="text-foreground/80">{scenario.note}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
