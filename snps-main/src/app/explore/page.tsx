import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { ExploreView } from "@/components/explore/explore-view";
import { Button } from "@/components/ui/button";
import { getActiveDestinations, getAllPOIs } from "@/lib/queries";

export const metadata: Metadata = { title: "Explore" };

// Always reflect the latest seeded / studio-added content.
export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const [destinations, pois] = await Promise.all([
    getActiveDestinations(),
    getAllPOIs(),
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container py-10 md:py-14">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-medium text-primary">Explore</p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight">
              Wander the map before you go.
            </h1>
            <p className="mt-2 text-muted-foreground">
              Browse curated places by city and category. Like what you see?
              Spin it into a living itinerary in one tap.
            </p>
          </div>

          {destinations.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
              <h2 className="font-display text-xl font-semibold">
                Nothing to explore yet
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Run <code className="font-numeric">pnpm seed</code> to load demo
                destinations and places.
              </p>
              <Button asChild className="mt-5">
                <Link href="/studio">Add one in Studio</Link>
              </Button>
            </div>
          ) : (
            <ExploreView destinations={destinations} pois={pois} />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
