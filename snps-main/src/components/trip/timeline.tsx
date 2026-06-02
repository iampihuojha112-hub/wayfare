"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, Footprints, Navigation } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { Price } from "@/components/shared/currency-provider";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_META, crowdLevel } from "@/lib/constants";
import { crowdAt } from "@/lib/engine/crowd";
import { formatDuration, formatTime } from "@/lib/utils";
import type { DayPlan, POI } from "@/types";

export function Timeline({
  day,
  poiMap,
}: {
  day: DayPlan | undefined;
  poiMap: Map<string, POI>;
}) {
  if (!day || day.stops.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No stops scheduled for this day. Try re-optimizing or loosening a
        constraint.
      </div>
    );
  }

  return (
    <motion.ol layout className="relative space-y-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {day.stops.map((stop) => {
          const poi = poiMap.get(stop.poiId);
          if (!poi) return null;
          const hour = Math.floor(stop.arriveMin / 60);
          const crowd = crowdLevel(crowdAt(poi, hour));
          const cat = CATEGORY_META[poi.category];

          return (
            <motion.li
              layout
              key={stop.poiId}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="relative"
            >
              {stop.travelMinFromPrev > 0 && (
                <div className="mb-2 ml-12 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Footprints className="h-3.5 w-3.5" />
                  <span className="font-numeric">
                    {formatDuration(stop.travelMinFromPrev)}
                  </span>
                  travel
                </div>
              )}

              <div className="flex gap-3">
                {/* time + order rail */}
                <div className="flex w-10 shrink-0 flex-col items-center">
                  <span
                    className="grid h-9 w-9 place-items-center rounded-xl text-sm font-semibold text-white shadow-soft"
                    style={{ background: cat.color }}
                  >
                    {stop.order + 1}
                  </span>
                </div>

                {/* card */}
                <div className="flex-1 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <div className="flex gap-3 p-3">
                    <SmartImage
                      src={poi.image}
                      alt={poi.name}
                      className="h-20 w-20 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="truncate font-display text-base font-semibold">
                            {poi.name}
                          </h4>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="muted" className="gap-1">
                              <span>{cat.emoji}</span>
                              {cat.label}
                            </Badge>
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                              style={{
                                background: `${crowd.color}1f`,
                                color: crowd.color,
                              }}
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ background: crowd.color }}
                              />
                              {crowd.label} crowd
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="font-numeric inline-flex items-center gap-1 text-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTime(stop.arriveMin)}–{formatTime(stop.departMin)}
                        </span>
                        <span className="font-numeric">
                          {formatDuration(poi.avgVisitMinutes)}
                        </span>
                        <Price
                          inr={poi.priceEstimate}
                          free
                          className="font-numeric"
                        />
                      </div>
                    </div>
                  </div>
                  {stop.note && (
                    <p className="border-t border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                      <Navigation className="mr-1 inline h-3 w-3 text-accent" />
                      {stop.note}
                    </p>
                  )}
                </div>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </motion.ol>
  );
}
