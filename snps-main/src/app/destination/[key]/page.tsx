import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/shared/smart-image";
import { Price } from "@/components/shared/currency-provider";
import { WeatherCard } from "@/components/trip/weather-card";
import { StayCard } from "@/components/trip/stay-card";
import { EssentialsCard } from "@/components/trip/essentials-card";
import { getDestinationByKey, getPOIsByDestination } from "@/lib/queries";
import { getDestinationInfo } from "@/lib/destination-info";
import { CATEGORY_META } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}): Promise<Metadata> {
  const { key } = await params;
  const dest = await getDestinationByKey(key);
  return { title: dest ? `${dest.name} guide` : "Destination" };
}

export default async function DestinationGuidePage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  const destination = await getDestinationByKey(key);
  if (!destination) notFound();

  const [pois] = await Promise.all([getPOIsByDestination(key)]);
  const info = getDestinationInfo(key, destination);
  const topPois = [...pois].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <div className="relative h-[42vh] min-h-[300px] w-full overflow-hidden">
          <SmartImage
            src={destination.heroImage}
            alt={destination.name}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
          <div className="container absolute inset-x-0 bottom-0 pb-8 text-white">
            <Link
              href="/explore"
              className="mb-3 inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Explore
            </Link>
            <p className="text-xs uppercase tracking-widest text-white/70">
              {destination.country}
            </p>
            <h1 className="mt-1 font-display text-4xl font-semibold md:text-6xl">
              {destination.name}
            </h1>
            <p className="mt-2 max-w-2xl text-white/85">{destination.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {destination.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="container space-y-10 py-10">
          {/* Quick facts + CTA */}
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <Fact label="Avg high" value={`${info.climate.avgHighC}°C`} />
              <Fact label="Avg low" value={`${info.climate.avgLowC}°C`} />
              <Fact
                label="Stay / night"
                value={<Price inr={info.stayPerNight.mid} />}
              />
              <Fact label="Places" value={String(pois.length)} />
            </div>
            <Button asChild size="lg">
              <Link href={`/plan?destination=${key}`}>
                Plan a trip here <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Knowledge cards */}
          <div className="grid gap-5 lg:grid-cols-2">
            <WeatherCard center={destination.center} climate={info.climate} />
            <StayCard info={info} selected="mid" />
            <EssentialsCard info={info} />

            {/* Top places */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">
                  Top places
                </h3>
                <Link
                  href={`/explore`}
                  className="text-sm text-primary hover:underline"
                >
                  See all
                </Link>
              </div>
              <ul className="space-y-3">
                {topPois.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <SmartImage
                      src={p.image}
                      alt={p.name}
                      className="h-12 w-12 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {CATEGORY_META[p.category].emoji}{" "}
                        {CATEGORY_META[p.category].label}
                      </p>
                    </div>
                    <span className="font-numeric inline-flex items-center gap-1 text-sm">
                      <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                      {p.rating}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="font-numeric mt-0.5 text-lg font-semibold">{value}</p>
    </div>
  );
}
