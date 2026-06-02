import { Hero } from "@/components/landing/hero";
import {
  HowItWorks,
  FeatureLive,
  TrustOffline,
  CTASection,
} from "@/components/landing/sections";
import { DestinationShowcase } from "@/components/landing/showcase";
import { getActiveDestinations } from "@/lib/queries";

// Read fresh from the DB (destinations added in /studio appear immediately).
export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const destinations = await getActiveDestinations();

  return (
    <>
      <Hero />
      <HowItWorks />
      <FeatureLive />
      <DestinationShowcase destinations={destinations} />
      <TrustOffline />
      <CTASection />
    </>
  );
}
