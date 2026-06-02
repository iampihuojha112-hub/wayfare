"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { seededUnit } from "@/lib/utils";

/**
 * An <img> that gracefully degrades to a deterministic warm gradient if the
 * remote image fails to load (e.g. offline demo). The gradient is seeded from
 * the alt text so it's stable per-place.
 */
export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const hue = Math.floor(seededUnit(alt) * 40) + 8; // warm 8–48
  const gradient = `linear-gradient(135deg, hsl(${hue} 70% 52%), hsl(${hue + 18} 60% 38%))`;

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {failed ? (
        <div
          className="absolute inset-0 grid place-items-center"
          style={{ background: gradient }}
        >
          <span className="select-none font-display text-2xl font-semibold text-white/90">
            {alt
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase()}
          </span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
