"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReoptimizeDemo } from "@/components/landing/reoptimize-demo";
import { BRAND } from "@/lib/constants";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-grain">
      <div className="container grid items-center gap-12 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
        {/* Left — editorial copy */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Deterministic core · optional AI concierge · works offline
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease }}
            className="mt-5 text-balance text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl"
          >
            A trip that{" "}
            <span className="relative whitespace-nowrap text-primary">
              plans itself
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full text-primary/40"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M2 8 C 50 2, 150 2, 198 7"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            around reality.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease }}
            className="mt-6 max-w-xl text-lg text-muted-foreground"
          >
            {BRAND.name} turns a quick vibe profile into a geo-optimized,
            day-by-day itinerary — then re-optimizes it live when the weather
            turns, the crowds build, or your budget tightens.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button asChild size="lg">
              <Link href="/plan">
                Plan my trip <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/explore">
                <MapPin className="h-4 w-4" /> Explore places
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground"
          >
            <Stat value="3" label="cities, instantly" />
            <Stat value="50+" label="curated places" />
            <Stat value="6" label="live disruptions" />
            <Stat value="0" label="API keys" />
          </motion.div>
        </div>

        {/* Right — live demo, framed by a destination image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="relative"
        >
          <div className="absolute -inset-2 -z-10 rounded-[2rem] bg-gradient-to-tr from-primary/8 via-transparent to-accent/8 blur-xl" />
          <div className="overflow-hidden rounded-[1.6rem] border border-border/80 shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=70"
              alt="A coastal Goa viewpoint at golden hour"
              className="h-44 w-full object-cover md:h-52"
              loading="eager"
            />
            <div className="bg-card p-3">
              <ReoptimizeDemo />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-numeric text-2xl font-semibold text-foreground">
        {value}
      </span>
      <span>{label}</span>
    </div>
  );
}
