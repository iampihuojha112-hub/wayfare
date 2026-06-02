import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/shared/smart-image";
import type { Destination } from "@/types";

/** Editorial, asymmetric destination grid. First card is large. */
export function DestinationShowcase({
  destinations,
}: {
  destinations: Destination[];
}) {
  if (destinations.length === 0) return null;
  const [lead, ...rest] = destinations;

  return (
    <section className="container py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Reveal>
            <Badge variant="muted">Destinations</Badge>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              Start somewhere you can feel.
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Browse all places <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Reveal>
          <Link
            href={`/destination/${lead.key}`}
            className="group relative block h-full overflow-hidden rounded-3xl border border-border shadow-soft"
          >
            <SmartImage
              src={lead.heroImage}
              alt={lead.name}
              className="aspect-[16/11] w-full transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
              <p className="text-xs uppercase tracking-widest text-white/70">
                {lead.country}
              </p>
              <h3 className="mt-1 font-display text-3xl font-semibold">
                {lead.name}
              </h3>
              <p className="mt-2 max-w-md text-sm text-white/85">{lead.summary}</p>
            </div>
          </Link>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2">
          {rest.slice(0, 4).map((d, i) => (
            <Reveal key={d.key} delay={0.05 * (i + 1)}>
              <Link
                href={`/destination/${d.key}`}
                className="group relative block h-full overflow-hidden rounded-3xl border border-border shadow-soft"
              >
                <SmartImage
                  src={d.heroImage}
                  alt={d.name}
                  className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                <div className="absolute bottom-0 p-5 text-white">
                  <p className="text-[10px] uppercase tracking-widest text-white/70">
                    {d.country}
                  </p>
                  <h3 className="font-display text-xl font-semibold">{d.name}</h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
