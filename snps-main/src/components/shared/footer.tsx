import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { BRAND } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-card/40">
      <div className="container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            {BRAND.tagline} Deterministic, offline-friendly, zero API keys.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/plan" className="hover:text-foreground">Plan</Link>
          <Link href="/explore" className="hover:text-foreground">Explore</Link>
          <Link href="/budget" className="hover:text-foreground">Budget</Link>
          <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
          <Link href="/studio" className="hover:text-foreground">Studio</Link>
        </nav>
      </div>
      <div className="border-t border-border/60 py-4">
        <p className="container text-xs text-muted-foreground">
          © {new Date().getFullYear()} {BRAND.name}. A deterministic trip engine
          with an optional Gemini-powered concierge.
        </p>
      </div>
    </footer>
  );
}
