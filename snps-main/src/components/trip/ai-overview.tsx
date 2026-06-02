"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { generateTripOverview } from "@/actions/concierge";

/** A short AI-written (or deterministic) overview of the trip. */
export function AIOverview({ tripId }: { tripId: string }) {
  const [text, setText] = React.useState<string | null>(null);
  const [ai, setAi] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await generateTripOverview(tripId);
    if (res.ok) {
      setText(res.data.answer);
      setAi(res.data.ai);
    }
    setLoading(false);
  }, [tripId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-gradient-to-br from-primary/8 to-accent/8 p-4"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-primary">
          <Sparkles className="h-3.5 w-3.5" /> Overview
        </span>
        <div className="flex items-center gap-2">
          <Badge variant="muted" className="text-[10px]">
            {ai ? "✨ AI" : "smart"}
          </Badge>
          <button
            onClick={() => void load()}
            disabled={loading}
            className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            aria-label="Regenerate overview"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>
      {loading && !text ? (
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-[92%]" />
          <Skeleton className="h-3.5 w-[70%]" />
        </div>
      ) : (
        <p className="text-sm leading-relaxed text-foreground/90">{text}</p>
      )}
    </motion.div>
  );
}
