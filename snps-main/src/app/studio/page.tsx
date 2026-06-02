import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { StudioForms, StudioReveal } from "@/components/studio/studio-forms";
import { Badge } from "@/components/ui/badge";
import { getActiveDestinations } from "@/lib/queries";

export const metadata: Metadata = { title: "Studio" };

// Always read the latest content so freshly-added items show immediately.
export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const destinations = await getActiveDestinations();

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container max-w-3xl py-10 md:py-14">
          <div className="mb-8">
            <Badge variant="muted">Live adaptability</Badge>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">
              Studio
            </h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Add a destination or a place and it&apos;s instantly usable in
              Plan and Explore — the engine picks it up with no redeploy. This is
              the &ldquo;judge curveball&rdquo; surface: add a city on stage, then
              generate a trip in it.
            </p>
          </div>

          <StudioReveal>
            <StudioForms destinations={destinations} />
          </StudioReveal>
        </div>
      </main>
      <Footer />
    </div>
  );
}
