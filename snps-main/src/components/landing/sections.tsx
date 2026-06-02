import Link from "next/link";
import {
  CloudRain,
  Users,
  Clock,
  Wallet,
  Star,
  Accessibility,
  Compass,
  Route,
  Sparkles,
  WifiOff,
  ShieldCheck,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Reveal, Stagger } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MotionItem } from "@/components/landing/motion-item";
import { BRAND } from "@/lib/constants";

/* ── How it works ─────────────────────────────────────────────────────── */

const STEPS = [
  {
    icon: Compass,
    title: "Set your vibe",
    body: "Pace, interests, budget, group. Thirty seconds — no account, no password.",
  },
  {
    icon: Route,
    title: "Get a living plan",
    body: "A geo-optimized, time-windowed itinerary with a route, crowd reads and a trip score.",
  },
  {
    icon: Sparkles,
    title: "Adapt to reality",
    body: "Tap a disruption — rain, crowds, late, budget — and watch it re-plan in an instant.",
  },
];

export function HowItWorks() {
  return (
    <section className="container py-20 md:py-28">
      <div className="flex flex-col gap-3 md:max-w-2xl">
        <Reveal>
          <Badge variant="muted">How it works</Badge>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Three steps from a vibe to a day that flexes.
          </h2>
        </Reveal>
      </div>

      <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <MotionItem
            key={step.title}
            className="group relative block rounded-3xl border border-border bg-card p-7 shadow-soft transition-shadow hover:shadow-lift"
          >
            <span className="font-numeric absolute right-6 top-6 text-sm text-muted-foreground/60">
              0{i + 1}
            </span>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/12 text-primary">
              <step.icon className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
          </MotionItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ── The live-adapt feature ───────────────────────────────────────────── */

const DISRUPTIONS = [
  { icon: CloudRain, label: "Rain", note: "Shift indoors, stay dry" },
  { icon: Users, label: "Crowded", note: "Beat the noon rush" },
  { icon: Clock, label: "Running late", note: "Trim the day, recover time" },
  { icon: Wallet, label: "Tighten budget", note: "Cap spend, re-pick value" },
  { icon: Star, label: "Add a must-see", note: "Squeeze it in, re-sequence" },
  { icon: Accessibility, label: "Accessible", note: "Step-free routing only" },
];

export function FeatureLive() {
  return (
    <section className="border-y border-border/70 bg-card/40">
      <div className="container grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
        <div>
          <Reveal>
            <Badge>The winning feature</Badge>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              Live Re-Optimize: reality changes, your plan keeps up.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 max-w-lg text-muted-foreground">
              Every disruption re-runs the same deterministic engine with a
              perturbed constraint. The timeline re-stacks, the route redraws,
              and an insight card tells you exactly what changed — and what it
              saved.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/plan">
                  Try it live <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>

        <Stagger className="grid gap-3 sm:grid-cols-2">
          {DISRUPTIONS.map((d) => (
            <MotionItem
              key={d.label}
              className="flex items-start gap-3 rounded-2xl border border-border bg-background p-4"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent">
                <d.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">{d.label}</p>
                <p className="text-sm text-muted-foreground">{d.note}</p>
              </div>
            </MotionItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ── Trust / deterministic-offline angle ──────────────────────────────── */

const TRUST = [
  {
    icon: ShieldCheck,
    title: "Deterministic, not a black box",
    body: "Pure functions, seeded heuristics. Same inputs, same plan — every time. Auditable and testable.",
  },
  {
    icon: WifiOff,
    title: "Works without keys; AI optional",
    body: "The engine needs no API keys and runs offline. Add a Gemini key to unlock the AI concierge — everything still works if it's absent.",
  },
  {
    icon: Zap,
    title: "Instant re-planning",
    body: "Re-optimizations are a recomputation, not a request. They feel magical because they're immediate.",
  },
];

export function TrustOffline() {
  return (
    <section className="container py-20 md:py-28">
      <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:items-center">
        <Reveal>
          <div>
            <Badge variant="muted">Why it&apos;s different</Badge>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              The intelligence is honest.
            </h2>
            <p className="mt-4 text-muted-foreground">
              The core optimizer is transparent logic you could read top to
              bottom. AI is an optional layer on top — a concierge and smart
              autofill — never a crutch the plan depends on.
            </p>
          </div>
        </Reveal>

        <Stagger className="grid gap-4 sm:grid-cols-3">
          {TRUST.map((t) => (
            <MotionItem
              key={t.title}
              className="block rounded-3xl border border-border bg-card p-6 shadow-soft"
            >
              <t.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-base font-semibold">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
            </MotionItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ── Final CTA ────────────────────────────────────────────────────────── */

export function CTASection() {
  return (
    <section className="container pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-grain px-8 py-16 text-center md:px-16 md:py-20">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/8 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-accent/8 blur-3xl" />
          <h2 className="relative text-balance text-3xl font-semibold tracking-tight md:text-5xl">
            {BRAND.subline}
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground">
            Build a plan in under a minute, then break it on purpose and watch
            it heal.
          </p>
          <div className="relative mt-8 flex justify-center">
            <Button asChild size="lg">
              <Link href="/plan">
                Plan my trip <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
