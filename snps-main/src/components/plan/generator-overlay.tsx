"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Compass } from "lucide-react";

const STEPS = [
  "Reading your vibe profile…",
  "Scoring places against your interests…",
  "Mapping crowd curves by the hour…",
  "Sequencing the shortest daily routes…",
  "Balancing budget and pace…",
  "Crafting your itinerary…",
];

/** A full-screen "crafting your itinerary" state shown while generating. */
export function GeneratorOverlay({ active }: { active: boolean }) {
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    if (!active) {
      setStep(0);
      return;
    }
    const t = setInterval(() => {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }, 700);
    return () => clearInterval(t);
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-background/85 backdrop-blur-md"
        >
          <div className="flex flex-col items-center gap-6 px-6 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
              className="grid h-20 w-20 place-items-center rounded-3xl bg-primary/12 text-primary shadow-lift"
            >
              <Compass className="h-9 w-9" />
            </motion.div>

            <div className="h-6 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={step}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-sm font-medium text-muted-foreground"
                >
                  {STEPS[step]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="h-1.5 w-56 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: "8%" }}
                animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                transition={{ ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
