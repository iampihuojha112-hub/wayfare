import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { PlanForm } from "@/components/plan/plan-form";
import { Button } from "@/components/ui/button";
import { getActiveDestinations, getTravelerVibe } from "@/lib/queries";
import { readTravelerId } from "@/lib/cookies";
import type { Vibe } from "@/types";

export const metadata: Metadata = { title: "Plan a trip" };

const DEFAULT_VIBE: Vibe = {
  pace: "balanced",
  interests: ["heritage", "food"],
  budget: 2,
  group: "couple",
};

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const { destination } = await searchParams;
  const [destinations, travelerId] = await Promise.all([
    getActiveDestinations(),
    readTravelerId(),
  ]);
  const savedVibe = await getTravelerVibe(travelerId);
  const vibe = savedVibe ?? DEFAULT_VIBE;

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container max-w-3xl py-10 md:py-14">
          <div className="mb-8">
            <p className="text-sm font-medium text-primary">Plan a trip</p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight">
              Set your vibe. We&apos;ll do the optimizing.
            </h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              No account needed. Generate a living itinerary in seconds — then
              break it on purpose and watch it adapt.
            </p>
          </div>

          {destinations.length === 0 && (
            <div className="mb-6 rounded-2xl border border-dashed border-border bg-card p-5">
              <h2 className="font-display text-base font-semibold">
                No saved destinations yet
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Type a destination manually below, or seed the demo data
                (<code className="font-numeric">pnpm seed</code>) / add one in
                Studio. Just want a cost estimate? The{" "}
                <Link href="/budget" className="text-primary hover:underline">
                  Budget analyzer
                </Link>{" "}
                works for any place with no setup.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/budget">Open Budget analyzer</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/studio">Open Studio</Link>
                </Button>
              </div>
            </div>
          )}

          <PlanForm
            destinations={destinations}
            defaultVibe={vibe}
            defaultDestinationKey={destination}
          />
        </div>
      </main>
    </div>
  );
}
