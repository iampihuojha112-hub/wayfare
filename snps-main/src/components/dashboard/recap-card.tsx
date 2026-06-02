"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Share2, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/shared/currency-provider";
import { formatINR, titleize } from "@/lib/utils";
import type { TripRecap } from "@/types";

export function RecapCard({ recap, index }: { recap: TripRecap; index: number }) {
  const share = async () => {
    const text = `My Wayfare trip · ${recap.title}\n${titleize(recap.destinationKey)} · ${recap.days} days · ${recap.poiCount} places · ${recap.distanceKm} km · ${formatINR(recap.spend)}\nTrip score ${recap.score}/100 — planned & re-optimized with Wayfare.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Wayfare trip", text });
      } else {
        await navigator.clipboard.writeText(text);
        toast.success("Recap copied ✓", { description: "Paste it anywhere." });
      }
    } catch {
      /* user dismissed the share sheet — no-op */
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card to-secondary/40 p-5 shadow-soft"
    >
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/[0.06] blur-2xl" />
      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
            {titleize(recap.destinationKey)}
          </p>
          <h3 className="mt-0.5 font-display text-lg font-semibold leading-tight">
            {recap.title}
          </h3>
        </div>
        <Badge variant={recap.status === "completed" ? "default" : "accent"}>
          {recap.status === "completed" ? "Completed" : "Saved"}
        </Badge>
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-3 text-center">
        <Metric value={String(recap.poiCount)} label="places" />
        <Metric value={`${recap.distanceKm}`} label="km" />
        <Metric value={<Price inr={recap.spend} />} label="spend" />
      </div>

      <div className="relative mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-numeric rounded-lg bg-primary/12 px-2 py-1 font-semibold text-primary">
            {recap.score}
          </span>
          <span className="text-muted-foreground">score · {recap.topCategory}</span>
        </div>
        <div className="flex gap-1.5">
          <Button variant="ghost" size="icon" onClick={share} aria-label="Share recap">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="Open trip">
            <Link href={`/trip/${recap.id}`}>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function Metric({
  value,
  label,
}: {
  value: React.ReactNode;
  label: string;
}) {
  return (
    <div className="rounded-xl bg-background/60 py-2">
      <p className="font-numeric text-base font-semibold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
