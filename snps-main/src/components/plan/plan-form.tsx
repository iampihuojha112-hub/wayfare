"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, Trash2, Wand2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BudgetSelect,
  GroupSelect,
  InterestChips,
  PaceSelect,
} from "@/components/plan/selectors";
import { GeneratorOverlay } from "@/components/plan/generator-overlay";
import { generateTrip } from "@/actions/trips";
import { interestSchema } from "@/schemas/profile";
import type { Destination, Vibe } from "@/types";

const memberForm = z.object({
  name: z.string().min(1, "Name required").max(40),
  interests: z.array(interestSchema).min(1, "Pick at least one"),
  budget: z.number().int().min(0).max(3),
});

const planForm = z.object({
  destinationKey: z.string().min(1, "Choose a destination"),
  days: z.number().int().min(1).max(7),
  title: z.string().max(80).optional(),
  pace: z.enum(["relaxed", "balanced", "packed"]),
  interests: z.array(interestSchema).min(1, "Pick at least one interest"),
  budget: z.number().int().min(0).max(3),
  group: z.enum(["solo", "couple", "family", "friends"]),
  stayQuality: z.enum(["low", "mid", "high"]),
  nights: z.number().int().min(0).max(30),
  travelers: z.number().int().min(1).max(12),
  blendGroup: z.boolean(),
  members: z.array(memberForm),
});

type PlanFormValues = z.infer<typeof planForm>;

export function PlanForm({
  destinations,
  defaultVibe,
  defaultDestinationKey,
}: {
  destinations: Destination[];
  defaultVibe: Vibe;
  defaultDestinationKey?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planForm),
    defaultValues: {
      destinationKey:
        defaultDestinationKey ?? destinations[0]?.key ?? "",
      days: 3,
      title: "",
      pace: defaultVibe.pace,
      interests: defaultVibe.interests,
      budget: defaultVibe.budget,
      group: defaultVibe.group,
      stayQuality:
        defaultVibe.budget <= 1 ? "low" : defaultVibe.budget === 2 ? "mid" : "high",
      nights: 2,
      travelers: defaultVibe.group === "solo" ? 1 : defaultVibe.group === "couple" ? 2 : 4,
      blendGroup: false,
      members: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "members" });
  const blendGroup = watch("blendGroup");
  const days = watch("days");
  const [manualDest, setManualDest] = React.useState(destinations.length === 0);

  const onSubmit = (values: PlanFormValues) => {
    const baseVibe: Vibe = {
      pace: values.pace,
      interests: values.interests,
      budget: values.budget as Vibe["budget"],
      group: values.group,
    };
    const members =
      values.blendGroup && values.members.length > 0
        ? values.members.map((m) => ({
            name: m.name,
            vibe: {
              pace: values.pace,
              interests: m.interests,
              budget: m.budget as Vibe["budget"],
              group: values.group,
            },
          }))
        : undefined;

    startTransition(async () => {
      const res = await generateTrip({
        destinationKey: values.destinationKey,
        days: values.days,
        title: values.title?.trim() ? values.title : undefined,
        vibe: baseVibe,
        stay: {
          quality: values.stayQuality,
          nights: values.nights,
          travelers: values.travelers,
        },
        members,
      });
      if (res.ok) {
        toast.success("Itinerary crafted ✓", {
          description: "Routing you to your living plan.",
        });
        router.push(`/trip/${res.data.id}`);
      } else {
        toast.error("Could not generate trip", { description: res.error });
      }
    });
  };

  return (
    <>
      <GeneratorOverlay active={isPending} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Where + when */}
        <Card className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Destination</Label>
                {destinations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setManualDest((v) => !v)}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {manualDest ? "Pick from list" : "Type manually"}
                  </button>
                )}
              </div>
              <Controller
                control={control}
                name="destinationKey"
                render={({ field }) =>
                  manualDest ? (
                    <Input
                      placeholder="Type a destination key, e.g. goa"
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                        )
                      }
                    />
                  ) : (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {destinations.map((d) => (
                          <SelectItem key={d.key} value={d.key}>
                            {d.name}, {d.country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )
                }
              />
              {manualDest && (
                <p className="text-xs text-muted-foreground">
                  Must match a destination that has places (seeded or added in
                  Studio). For costs alone, use the{" "}
                  <a href="/budget" className="text-primary hover:underline">
                    Budget analyzer
                  </a>
                  .
                </p>
              )}
              {errors.destinationKey && (
                <p className="text-xs text-destructive">
                  {errors.destinationKey.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>How many days?</Label>
              <Controller
                control={control}
                name="days"
                render={({ field }) => (
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => field.onChange(n)}
                        className={`font-numeric h-10 flex-1 rounded-xl border text-sm font-semibold transition-all ${
                          field.value === n
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card hover:border-primary/40"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <Label htmlFor="title">Trip name (optional)</Label>
            <Input
              id="title"
              placeholder={`${days}-day getaway`}
              {...register("title")}
            />
          </div>
        </Card>

        {/* Vibe */}
        <Card className="space-y-6 p-6">
          <div>
            <h3 className="font-display text-lg font-semibold">Your vibe</h3>
            <p className="text-sm text-muted-foreground">
              This shapes everything the engine optimizes for.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Pace</Label>
            <Controller
              control={control}
              name="pace"
              render={({ field }) => (
                <PaceSelect value={field.value} onChange={field.onChange} />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Interests</Label>
            <Controller
              control={control}
              name="interests"
              render={({ field }) => (
                <InterestChips value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.interests && (
              <p className="text-xs text-destructive">
                {errors.interests.message as string}
              </p>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Budget</Label>
              <Controller
                control={control}
                name="budget"
                render={({ field }) => (
                  <BudgetSelect
                    value={field.value as Vibe["budget"]}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Group</Label>
              <Controller
                control={control}
                name="group"
                render={({ field }) => (
                  <GroupSelect value={field.value} onChange={field.onChange} />
                )}
              />
            </div>
          </div>
        </Card>

        {/* Stay & budget */}
        <Card className="space-y-6 p-6">
          <div>
            <h3 className="font-display text-lg font-semibold">Stay &amp; budget</h3>
            <p className="text-sm text-muted-foreground">
              Powers a full cost estimate — stay, food, transport and activities.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Stay quality</Label>
            <Controller
              control={control}
              name="stayQuality"
              render={({ field }) => (
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { v: "low", label: "Budget", hint: "Hostels & guesthouses" },
                      { v: "mid", label: "Comfort", hint: "3–4★ hotels" },
                      { v: "high", label: "Premium", hint: "Boutique & luxury" },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => field.onChange(o.v)}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        field.value === o.v
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <span className="block text-sm font-semibold">{o.label}</span>
                      <span className="text-[11px] text-muted-foreground">{o.hint}</span>
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Nights</Label>
              <Controller
                control={control}
                name="nights"
                render={({ field }) => (
                  <Stepper
                    value={field.value}
                    min={0}
                    max={30}
                    onChange={field.onChange}
                    suffix={field.value === 1 ? "night" : "nights"}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Travelers</Label>
              <Controller
                control={control}
                name="travelers"
                render={({ field }) => (
                  <Stepper
                    value={field.value}
                    min={1}
                    max={12}
                    onChange={field.onChange}
                    suffix={field.value === 1 ? "person" : "people"}
                  />
                )}
              />
            </div>
          </div>
        </Card>

        {/* Group blend */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Blend a group</p>
                <p className="text-sm text-muted-foreground">
                  Mix everyone&apos;s tastes — we&apos;ll show a satisfaction
                  score per person.
                </p>
              </div>
            </div>
            <Controller
              control={control}
              name="blendGroup"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={(v) => {
                    field.onChange(v);
                    if (v && fields.length === 0) {
                      append({ name: "", interests: ["food"], budget: 2 });
                    }
                  }}
                />
              )}
            />
          </div>

          <AnimatePresence initial={false}>
            {blendGroup && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-5 space-y-4">
                  {fields.map((f, idx) => (
                    <div
                      key={f.id}
                      className="rounded-2xl border border-border bg-background p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Input
                          placeholder={`Member ${idx + 1} name`}
                          {...register(`members.${idx}.name`)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(idx)}
                          aria-label="Remove member"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="mt-3 space-y-3">
                        <Controller
                          control={control}
                          name={`members.${idx}.interests`}
                          render={({ field }) => (
                            <InterestChips
                              value={field.value}
                              onChange={field.onChange}
                            />
                          )}
                        />
                        <Controller
                          control={control}
                          name={`members.${idx}.budget`}
                          render={({ field }) => (
                            <BudgetSelect
                              value={field.value as Vibe["budget"]}
                              onChange={field.onChange}
                            />
                          )}
                        />
                      </div>
                    </div>
                  ))}
                  {fields.length < 5 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        append({ name: "", interests: ["food"], budget: 2 })
                      }
                    >
                      <Plus className="h-4 w-4" /> Add member
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        <div className="sticky bottom-4 z-10">
          <Button
            type="submit"
            size="lg"
            className="w-full shadow-lift"
            disabled={isPending}
          >
            <Wand2 className="h-4 w-4" />
            {isPending ? "Crafting…" : "Generate my itinerary"}
          </Button>
        </div>
      </form>
    </>
  );
}

/** Compact +/- number stepper used for nights & travelers. */
function Stepper({
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  suffix?: string;
}) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card px-2 py-1.5">
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        className="grid h-8 w-8 place-items-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
        aria-label="Decrease"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="font-numeric text-sm font-semibold">
        {value}
        {suffix ? <span className="ml-1 font-sans font-normal text-muted-foreground">{suffix}</span> : null}
      </span>
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        className="grid h-8 w-8 place-items-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
        aria-label="Increase"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
