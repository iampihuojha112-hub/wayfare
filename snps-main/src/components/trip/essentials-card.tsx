"use client";

import * as React from "react";
import {
  Languages,
  Bus,
  Wifi,
  ShieldCheck,
  Stamp,
  CheckCircle2,
  Circle,
  Luggage,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DestinationInfo } from "@/types";

export function EssentialsCard({ info }: { info: DestinationInfo }) {
  const [checked, setChecked] = React.useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  const rows = [
    { icon: Languages, label: "Language", value: info.essentials.language },
    { icon: Bus, label: "Getting around", value: info.essentials.transport },
    { icon: Wifi, label: "SIM & data", value: info.essentials.sim },
    { icon: ShieldCheck, label: "Safety", value: info.essentials.safety },
    { icon: Stamp, label: "Visa", value: info.essentials.visa },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
            <Luggage className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold leading-tight">
              Know before you go
            </h3>
            <p className="text-xs text-muted-foreground">
              Essentials & a packing checklist
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {info.essentials.bestFor.map((b) => (
          <Badge key={b} variant="muted">
            {b}
          </Badge>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.label} className="flex gap-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground">
              <r.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {r.label}
              </p>
              <p className="text-sm">{r.value}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Packing checklist */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Packing checklist · {checked.size}/{info.packing.length}
        </p>
        <ul className="space-y-1.5">
          {info.packing.map((item, i) => {
            const done = checked.has(i);
            return (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1.5 text-left text-sm transition-colors hover:bg-secondary/60"
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                  )}
                  <span
                    className={cn(
                      done && "text-muted-foreground line-through",
                    )}
                  >
                    {item}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
