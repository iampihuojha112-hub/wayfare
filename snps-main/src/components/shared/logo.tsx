import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/constants";

/** Wayfare wordmark — a compass-needle glyph + the name in Fraunces. */
export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label={`${BRAND.name} home`}
    >
      <span className="relative grid h-8 w-8 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft transition-transform group-hover:rotate-[18deg]">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" aria-hidden>
          <path
            d="M12 2 14.2 9.8 22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="font-display text-lg font-semibold tracking-tight">
        {BRAND.name}
      </span>
    </Link>
  );
}
