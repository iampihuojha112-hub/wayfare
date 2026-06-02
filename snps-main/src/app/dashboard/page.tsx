import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { Button } from "@/components/ui/button";
import { readTravelerId } from "@/lib/cookies";
import { computeAnalytics } from "@/lib/analytics";
import { DEMO_TRAVELER_ID } from "@/lib/constants";
import type { TravelerAnalytics } from "@/types";

export const metadata: Metadata = { title: "Dashboard" };

const EMPTY: TravelerAnalytics = {
  trips: 0,
  placesVisited: 0,
  totalDistanceKm: 0,
  totalSpendEstimate: 0,
  timeByCategory: [],
  spendByTrip: [],
  visitedPoints: [],
  recaps: [],
};

export default async function DashboardPage() {
  const travelerId = await readTravelerId();
  let data: TravelerAnalytics = EMPTY;
  let usingDemo = false;
  try {
    if (travelerId) data = await computeAnalytics(travelerId);
    // Fall back to the seeded demo traveler so the dashboard is rich out of
    // the box; switches to the visitor's own data once they plan a trip.
    if (data.trips === 0) {
      const demo = await computeAnalytics(DEMO_TRAVELER_ID);
      if (demo.trips > 0) {
        data = demo;
        usingDemo = true;
      }
    }
  } catch {
    data = EMPTY;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container py-10 md:py-14">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-primary">Dashboard</p>
              <h1 className="mt-1 text-4xl font-semibold tracking-tight">
                Your travels, measured.
              </h1>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Analytics across every trip you&apos;ve planned — plus shareable
                recap cards.
              </p>
              {usingDemo && (
                <p className="mt-2 text-xs text-muted-foreground/80">
                  Showing demo data. Plan a trip and your own analytics take over.
                </p>
              )}
            </div>
            <Button asChild>
              <Link href="/plan">Plan another trip</Link>
            </Button>
          </div>

          {data.trips === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
              <h2 className="font-display text-2xl font-semibold">
                No trips yet
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
                Generate your first living itinerary and your dashboard will come
                alive — distance, spend, time-by-category and recap cards.
              </p>
              <Button asChild className="mt-6">
                <Link href="/plan">Plan my first trip</Link>
              </Button>
            </div>
          ) : (
            <DashboardView data={data} />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
