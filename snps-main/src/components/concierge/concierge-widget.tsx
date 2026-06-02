"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, Send, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn, titleize } from "@/lib/utils";
import { askConcierge } from "@/actions/concierge";

interface Msg {
  role: "user" | "model";
  text: string;
  ai?: boolean;
}

const SUGGESTIONS_TRIP = [
  "What's my budget?",
  "Best time to visit?",
  "What's on day 1?",
  "Where should I stay?",
];
const SUGGESTIONS_DEST = [
  "Best time to visit?",
  "Where should I stay?",
  "How do I get around?",
  "Is it safe?",
];
const SUGGESTIONS_GENERAL = [
  "How do I plan a trip?",
  "Estimate a budget",
  "Best time to visit Goa?",
  "What can you do?",
];

/**
 * Faro — the global, route-aware personal assistant. Mounted once in the root
 * layout, it detects the current trip or destination from the URL and grounds
 * its answers accordingly; elsewhere it's a general Wayfare guide.
 */
export function ConciergeWidget({
  tripId: tripIdProp,
  destinationKey: destinationKeyProp,
  label: labelProp,
}: {
  tripId?: string;
  destinationKey?: string;
  label?: string;
} = {}) {
  const pathname = usePathname() ?? "";
  const tripId = tripIdProp ?? pathname.match(/^\/trip\/([^/]+)/)?.[1];
  const destinationKey =
    destinationKeyProp ?? pathname.match(/^\/destination\/([^/]+)/)?.[1];
  const label =
    labelProp ??
    (tripId
      ? "your trip"
      : destinationKey
        ? titleize(destinationKey)
        : undefined);

  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [draft, setDraft] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const suggestions = tripId
    ? SUGGESTIONS_TRIP
    : destinationKey
      ? SUGGESTIONS_DEST
      : SUGGESTIONS_GENERAL;

  React.useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, busy]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    setDraft("");
    const history = messages.slice(-8).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setBusy(true);
    const res = await askConcierge({ tripId, destinationKey, question, history });
    setBusy(false);
    if (res.ok) {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: res.data.answer, ai: res.data.ai },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: res.error, ai: false },
      ]);
    }
  };

  return (
    <>
      {/* Launcher */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.4, type: "spring", stiffness: 300, damping: 20 }}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lift transition-transform hover:scale-105"
        aria-label="Open travel concierge"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span key="c" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle className="h-6 w-6" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-24 right-5 z-50 flex h-[32rem] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lift"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-primary/10 to-accent/10 p-4">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold">
                  Faro · your assistant
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {label ? `Helping with ${label}` : "Plan, budget, explore — ask me"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Hi, I&apos;m <span className="font-medium text-foreground">Faro</span> —
                    your personal travel assistant. Ask me to plan a trip,
                    estimate a budget, find places, or anything about{" "}
                    {label ?? "your travels"}.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground transition-colors hover:border-primary/40"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex",
                    m.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {m.text}
                    {m.role === "model" && (
                      <span className="mt-1.5 block">
                        <Badge variant="muted" className="text-[10px]">
                          {m.ai ? "✨ AI" : "Wayfare"}
                        </Badge>
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {busy && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl bg-secondary px-3.5 py-2.5 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(draft);
              }}
              className="flex items-center gap-2 border-t border-border p-3"
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask the concierge…"
                className="h-10 rounded-full"
                disabled={busy}
              />
              <Button
                type="submit"
                size="icon"
                className="shrink-0"
                disabled={busy || !draft.trim()}
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
