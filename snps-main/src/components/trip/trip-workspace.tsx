"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Bookmark, CheckCircle2, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { DynamicMap } from "@/components/map/dynamic-map";
import { Timeline } from "@/components/trip/timeline";
import { DisruptionChips } from "@/components/trip/disruption-chips";
import { InsightCard } from "@/components/trip/insight-card";
import { TripSummary } from "@/components/trip/trip-summary";
import { BudgetCard } from "@/components/trip/budget-card";
import { WeatherCard } from "@/components/trip/weather-card";
import { StayCard } from "@/components/trip/stay-card";
import { EssentialsCard } from "@/components/trip/essentials-card";
import { AIOverview } from "@/components/trip/ai-overview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCurrency } from "@/components/shared/currency-provider";
import { cn, formatDuration } from "@/lib/utils";
import { CATEGORY_META } from "@/lib/constants";
import { reoptimizeTrip, saveTrip, completeTrip } from "@/actions/trips";
import type {
  Destination,
  DestinationInfo,
  DisruptionTrigger,
  Insight,
  POI,
  Trip,
} from "@/types";
import type { MapMarker } from "@/components/map/map-view";

export function TripWorkspace({
  initialTrip,
  pois,
  destination,
  info,
}: {
  initialTrip: Trip;
  pois: POI[];
  destination: Destination;
  info: DestinationInfo;
}) {
  const [trip, setTrip] = React.useState<Trip>(initialTrip);
  const [activeDay, setActiveDay] = React.useState(0);
  const [insight, setInsight] = React.useState<Insight | null>(null);
  const [pending, setPending] = React.useState<DisruptionTrigger | null>(null);
  const [saving, setSaving] = React.useState(false);
  const { format } = useCurrency();

  const poiMap = React.useMemo(
    () => new Map(pois.map((p) => [p.id, p])),
    [pois],
  );

  const day = trip.itinerary.find((d) => d.dayIndex === activeDay);

  // Build map markers + route for the active day.
  const markers: MapMarker[] = React.useMemo(() => {
    if (!day) return [];
    return day.stops
      .map((s) => {
        const poi = poiMap.get(s.poiId);
        if (!poi) return null;
        return {
          id: s.poiId,
          lng: poi.coords.coordinates[0],
          lat: poi.coords.coordinates[1],
          order: s.order + 1,
          name: poi.name,
          category: poi.category,
          meta: CATEGORY_META[poi.category]?.label,
        } satisfies MapMarker;
      })
      .filter(Boolean) as MapMarker[];
  }, [day, poiMap]);

  const route = React.useMemo(
    () => markers.map((m) => ({ lng: m.lng, lat: m.lat })),
    [markers],
  );

  const handleTrigger = (trigger: DisruptionTrigger) => {
    if (pending) return;
    setPending(trigger);
    (async () => {
      const res = await reoptimizeTrip({ tripId: trip.id, trigger });
      if (res.ok) {
        setTrip(res.data.trip);
        setInsight(res.data.insight);
        const { minutesSaved, moneySaved } = res.data.insight;
        const bits: string[] = [];
        if (minutesSaved > 0) bits.push(`${formatDuration(minutesSaved)} saved`);
        if (moneySaved > 0) bits.push(`${format(moneySaved)} saved`);
        toast.success("Re-optimized ✓", {
          description: bits.length ? bits.join(" · ") : res.data.insight.headline,
        });
      } else {
        toast.error("Re-optimize failed", { description: res.error });
      }
      setPending(null);
    })();
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await saveTrip(trip.id);
    if (res.ok) {
      setTrip((t) => ({ ...t, status: "active" }));
      toast.success("Saved ✓", { description: "Find it on your dashboard." });
    } else {
      toast.error("Couldn't save", { description: res.error });
    }
    setSaving(false);
  };

  const handleComplete = async () => {
    setSaving(true);
    const res = await completeTrip(trip.id);
    if (res.ok) {
      setTrip((t) => ({ ...t, status: "completed" }));
      toast.success("Trip marked done 🎉", {
        description: "Your recap is ready on the dashboard.",
      });
    } else {
      toast.error("Couldn't update", { description: res.error });
    }
    setSaving(false);
  };

  return (
    <div className="space-y-10">
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Map — top on mobile, left on desktop */}
      <div className="order-1 lg:sticky lg:top-20 lg:h-[calc(100dvh-6rem)]">
        <div className="relative h-[42vh] overflow-hidden rounded-3xl border border-border shadow-soft lg:h-full">
          <DynamicMap
            center={destination.center}
            markers={markers}
            route={route}
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute left-4 top-4 z-[500] rounded-full border border-border/70 bg-card/90 px-3 py-1.5 text-xs font-medium shadow-soft backdrop-blur">
            <MapPinned className="mr-1 inline h-3.5 w-3.5 text-primary" />
            Day {activeDay + 1} route · {markers.length} stops
          </div>
        </div>
      </div>

      {/* Right column */}
      <div className="order-2 space-y-5">
        {/* Header */}
        <div>
          <Link
            href="/dashboard"
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-semibold tracking-tight">
                  {trip.title}
                </h1>
                <StatusBadge status={trip.status} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {destination.name}, {destination.country} · {trip.days} day
                {trip.days > 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSave}
                disabled={saving}
              >
                <Bookmark className="h-4 w-4" /> Save
              </Button>
              <Button size="sm" onClick={handleComplete} disabled={saving}>
                <CheckCircle2 className="h-4 w-4" /> Mark done
              </Button>
            </div>
          </div>
        </div>

        <TripSummary trip={trip} />

        <AIOverview tripId={trip.id} />

        {/* Disruptions */}
        <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">
                Reality just changed?
              </h3>
              <p className="text-xs text-muted-foreground">
                Tap a disruption — the plan adapts instantly.
              </p>
            </div>
          </div>
          <DisruptionChips
            constraints={trip.constraints}
            pending={pending}
            onTrigger={handleTrigger}
          />
          <div className="mt-3">
            <InsightCard insight={insight} />
          </div>
        </div>

        {/* Day tabs */}
        {trip.days > 1 && (
          <div className="flex flex-wrap gap-2">
            {trip.itinerary.map((d) => (
              <button
                key={d.dayIndex}
                onClick={() => setActiveDay(d.dayIndex)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-all",
                  activeDay === d.dayIndex
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                Day {d.dayIndex + 1}
                <span className="font-numeric ml-1.5 opacity-70">
                  {d.stops.length}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Timeline */}
        <motion.div layout>
          <Timeline day={day} poiMap={poiMap} />
        </motion.div>
      </div>
    </div>

    {/* Trip details — budget, weather, stay, essentials */}
    <section>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Everything for {destination.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Costs, weather, where to stay and what to pack — all in one place.
          </p>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <BudgetCard trip={trip} />
        <WeatherCard
          center={destination.center}
          climate={info.climate}
          onSuggestRain={() => handleTrigger("rain")}
        />
        <StayCard info={info} selected={trip.stay.quality} />
        <EssentialsCard info={info} />
      </div>
    </section>
    </div>
  );
}

function StatusBadge({ status }: { status: Trip["status"] }) {
  const map = {
    draft: { label: "Draft", variant: "muted" as const },
    active: { label: "Saved", variant: "accent" as const },
    completed: { label: "Completed", variant: "default" as const },
  };
  const m = map[status];
  return <Badge variant={m.variant}>{m.label}</Badge>;
}
