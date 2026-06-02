"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Clock, ArrowUpRight } from "lucide-react";
import { DynamicMap } from "@/components/map/dynamic-map";
import { SmartImage } from "@/components/shared/smart-image";
import { Price } from "@/components/shared/currency-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CATEGORY_META, POI_CATEGORIES } from "@/lib/constants";
import type { Destination, POI, POICategory } from "@/types";
import type { MapMarker } from "@/components/map/map-view";

export function ExploreView({
  destinations,
  pois,
}: {
  destinations: Destination[];
  pois: POI[];
}) {
  const [destinationKey, setDestinationKey] = React.useState(
    destinations[0]?.key ?? "",
  );
  const [category, setCategory] = React.useState<POICategory | "all">("all");

  const destination = destinations.find((d) => d.key === destinationKey);

  const filtered = React.useMemo(
    () =>
      pois.filter(
        (p) =>
          p.destinationKey === destinationKey &&
          (category === "all" || p.category === category),
      ),
    [pois, destinationKey, category],
  );

  const markers: MapMarker[] = filtered.map((p) => ({
    id: p.id,
    lng: p.coords.coordinates[0],
    lat: p.coords.coordinates[1],
    order: 0,
    name: p.name,
    category: p.category,
    meta: `★ ${p.rating}`,
  }));

  const categoriesPresent = React.useMemo(() => {
    const set = new Set(
      pois.filter((p) => p.destinationKey === destinationKey).map((p) => p.category),
    );
    return POI_CATEGORIES.filter((c) => set.has(c));
  }, [pois, destinationKey]);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full max-w-xs">
          <Select value={destinationKey} onValueChange={(v) => setDestinationKey(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Pick a destination" />
            </SelectTrigger>
            <SelectContent>
              {destinations.map((d) => (
                <SelectItem key={d.key} value={d.key}>
                  {d.name}, {d.country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/destination/${destinationKey}`}>City guide</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/plan?destination=${destinationKey}`}>
              Plan a trip here <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        <CategoryChip
          active={category === "all"}
          onClick={() => setCategory("all")}
          label={`All (${pois.filter((p) => p.destinationKey === destinationKey).length})`}
        />
        {categoriesPresent.map((c) => (
          <CategoryChip
            key={c}
            active={category === c}
            onClick={() => setCategory(c)}
            label={CATEGORY_META[c].label}
            emoji={CATEGORY_META[c].emoji}
            color={CATEGORY_META[c].color}
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* POI cards */}
        <div className="order-2 lg:order-1">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No places match this filter yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((poi, i) => (
                <motion.div
                  key={poi.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-lift"
                >
                  <SmartImage
                    src={poi.image}
                    alt={poi.name}
                    className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="muted" className="gap-1">
                        <span>{CATEGORY_META[poi.category].emoji}</span>
                        {CATEGORY_META[poi.category].label}
                      </Badge>
                      <span className="font-numeric inline-flex items-center gap-1 text-sm">
                        <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                        {poi.rating}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-tight">
                      {poi.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {poi.summary}
                    </p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-numeric inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {poi.openHour}:00–{poi.closeHour}:00
                      </span>
                      <Price inr={poi.priceEstimate} free className="font-numeric" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="order-1 lg:order-2">
          <div className="sticky top-20 h-[50vh] overflow-hidden rounded-3xl border border-border shadow-soft lg:h-[calc(100dvh-7rem)]">
            {destination && (
              <DynamicMap
                center={destination.center}
                markers={markers}
                className="h-full w-full"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CategoryChip({
  active,
  onClick,
  label,
  emoji,
  color,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  emoji?: string;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:border-primary/40",
      )}
    >
      {emoji && <span>{emoji}</span>}
      {label}
      {color && !active && (
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      )}
    </button>
  );
}
