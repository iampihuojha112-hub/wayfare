import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { TripWorkspace } from "@/components/trip/trip-workspace";
import { Button } from "@/components/ui/button";
import {
  getTripById,
  getPOIsByDestination,
  getDestinationByKey,
} from "@/lib/queries";
import { getDestinationInfo } from "@/lib/destination-info";

export const metadata: Metadata = { title: "Your trip" };

export default async function TripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = await getTripById(id);

  if (!trip) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Navbar />
        <main className="container grid flex-1 place-items-center py-20">
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold">
              Trip not found
            </h1>
            <p className="mt-2 text-muted-foreground">
              This trip may have been removed, or the link is wrong.
            </p>
            <Button asChild className="mt-6">
              <Link href="/plan">Plan a new trip</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const [pois, destination] = await Promise.all([
    getPOIsByDestination(trip.destinationKey),
    getDestinationByKey(trip.destinationKey),
  ]);

  if (!destination) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Navbar />
        <main className="container grid flex-1 place-items-center py-20">
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold">
              Destination data missing
            </h1>
            <p className="mt-2 text-muted-foreground">
              Re-seed the demo data to view this trip.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container py-6 md:py-8">
          <TripWorkspace
            initialTrip={trip}
            pois={pois}
            destination={destination}
            info={getDestinationInfo(trip.destinationKey, destination)}
          />
        </div>
      </main>
    </div>
  );
}
