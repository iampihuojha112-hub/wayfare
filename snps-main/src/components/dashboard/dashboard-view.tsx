"use client";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Briefcase, MapPin, Route, Wallet } from "lucide-react";
import { DynamicMap } from "@/components/map/dynamic-map";
import { RecapCard } from "@/components/dashboard/recap-card";
import { CountUp } from "@/components/shared/count-up";
import { Card } from "@/components/ui/card";
import { CATEGORY_META } from "@/lib/constants";
import type { POICategory, TravelerAnalytics } from "@/types";
import type { MapMarker } from "@/components/map/map-view";

// label → brand color (timeByCategory stores display labels)
const LABEL_COLOR = new Map(
  Object.values(CATEGORY_META).map((c) => [c.label, c.color]),
);

export function DashboardView({ data }: { data: TravelerAnalytics }) {
  const markers: MapMarker[] = data.visitedPoints.map((p, i) => ({
    id: `${p.name}-${i}`,
    lng: p.lng,
    lat: p.lat,
    order: 0,
    name: p.name,
    category: p.category as POICategory,
  }));

  const center =
    markers.length > 0
      ? {
          lng: markers.reduce((s, m) => s + m.lng, 0) / markers.length,
          lat: markers.reduce((s, m) => s + m.lat, 0) / markers.length,
        }
      : { lng: 73.8567, lat: 15.4989 };

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={<Briefcase className="h-5 w-5" />}
          label="Trips planned"
          value={<CountUp value={data.trips} />}
        />
        <Kpi
          icon={<MapPin className="h-5 w-5" />}
          label="Places visited"
          value={<CountUp value={data.placesVisited} />}
        />
        <Kpi
          icon={<Route className="h-5 w-5" />}
          label="Total distance"
          value={<CountUp value={data.totalDistanceKm} decimals={1} suffix=" km" />}
        />
        <Kpi
          icon={<Wallet className="h-5 w-5" />}
          label="Est. spend"
          value={<CountUp value={data.totalSpendEstimate} prefix="₹" group />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Time by category donut */}
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold">Time by category</h3>
          <p className="text-sm text-muted-foreground">
            Where your hours actually go.
          </p>
          {data.timeByCategory.length === 0 ? (
            <EmptyChart />
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={data.timeByCategory}
                    dataKey="minutes"
                    nameKey="category"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {data.timeByCategory.map((entry) => (
                      <Cell
                        key={entry.category}
                        fill={LABEL_COLOR.get(entry.category) ?? "#C9755A"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => [`${Math.round(v / 60)}h ${v % 60}m`, "Time"]}
                    contentStyle={tooltipStyle}
                  />
                </PieChart>
              </ResponsiveContainer>
              <ul className="grid w-full grid-cols-2 gap-2 sm:w-44 sm:grid-cols-1">
                {data.timeByCategory.slice(0, 6).map((c) => (
                  <li key={c.category} className="flex items-center gap-2 text-sm">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: LABEL_COLOR.get(c.category) ?? "#C9755A" }}
                    />
                    <span className="text-muted-foreground">{c.category}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        {/* Spend by trip bar */}
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold">Spend by trip</h3>
          <p className="text-sm text-muted-foreground">
            Estimated budget across your itineraries.
          </p>
          {data.spendByTrip.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={data.spendByTrip}
                margin={{ top: 16, right: 8, bottom: 0, left: -12 }}
              >
                <XAxis
                  dataKey="trip"
                  tickFormatter={(t: string) => t.split(" ").slice(0, 2).join(" ")}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  interval={0}
                  height={48}
                  angle={-12}
                  textAnchor="end"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v: number) => `₹${v / 1000}k`}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted) / 0.4)" }}
                  formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Spend"]}
                  contentStyle={tooltipStyle}
                />
                <Bar dataKey="spend" radius={[8, 8, 0, 0]} fill="#C9755A" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Visited map */}
      <Card className="overflow-hidden">
        <div className="p-6 pb-3">
          <h3 className="font-display text-lg font-semibold">Your travel map</h3>
          <p className="text-sm text-muted-foreground">
            Every place you&apos;ve planned to visit.
          </p>
        </div>
        <div className="h-[360px] w-full">
          <DynamicMap center={center} markers={markers} className="h-full w-full" />
        </div>
      </Card>

      {/* Recap cards */}
      <div>
        <h3 className="mb-4 font-display text-xl font-semibold">Trip recaps</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.recaps.map((r, i) => (
            <RecapCard key={r.id} recap={r} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
} as const;

function Kpi({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary">
        {icon}
      </div>
      <p className="font-numeric mt-4 text-3xl font-semibold tracking-tight">
        {value}
      </p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="mt-4 grid h-40 place-items-center text-sm text-muted-foreground">
      No data yet — plan a trip to see this fill in.
    </div>
  );
}
