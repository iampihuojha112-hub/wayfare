"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { MapPin, Building2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InterestChips, BudgetSelect } from "@/components/plan/selectors";
import { poiSchema, type POIInput } from "@/schemas/poi";
import { destinationSchema, type DestinationInput } from "@/schemas/destination";
import { addPOI, addDestination, draftPOIDetails } from "@/actions/content";
import { POI_CATEGORIES, CATEGORY_META } from "@/lib/constants";
import type { Destination, Vibe } from "@/types";

export function StudioForms({ destinations }: { destinations: Destination[] }) {
  return (
    <Tabs defaultValue="poi" className="space-y-6">
      <TabsList>
        <TabsTrigger value="poi">
          <MapPin className="mr-1.5 h-4 w-4" /> Add a place
        </TabsTrigger>
        <TabsTrigger value="destination">
          <Building2 className="mr-1.5 h-4 w-4" /> Add a destination
        </TabsTrigger>
      </TabsList>

      <TabsContent value="poi">
        {destinations.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Add a destination first, then you can attach places to it.
          </Card>
        ) : (
          <POIForm destinations={destinations} />
        )}
      </TabsContent>

      <TabsContent value="destination">
        <DestinationForm />
      </TabsContent>
    </Tabs>
  );
}

/* ── POI form ─────────────────────────────────────────────────────────── */

function POIForm({ destinations }: { destinations: Destination[] }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [aiBusy, setAiBusy] = React.useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<POIInput>({
    resolver: zodResolver(poiSchema),
    defaultValues: {
      destinationKey: destinations[0]?.key ?? "",
      name: "",
      category: "food",
      lng: destinations[0]?.center.lng ?? 73.81,
      lat: destinations[0]?.center.lat ?? 15.55,
      vibeTags: ["food"],
      avgVisitMinutes: 75,
      priceTier: 1,
      priceEstimate: 600,
      openHour: 9,
      closeHour: 22,
      outdoor: true,
      rainOk: false,
      wheelchair: true,
      rating: 4.5,
      image:
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=70",
      summary: "",
    },
  });

  const onSubmit = (values: POIInput) => {
    setPending(true);
    (async () => {
      const res = await addPOI(values);
      if (res.ok) {
        toast.success(`Added ${res.data.name} ✓`, {
          description: "It's live in Plan and Explore right now.",
        });
        reset({ ...values, name: "", summary: "" });
        router.refresh();
      } else {
        toast.error("Couldn't add place", { description: res.error });
      }
      setPending(false);
    })();
  };

  const autofill = () => {
    const name = getValues("name");
    const dest = getValues("destinationKey");
    if (!name || name.trim().length < 2) {
      toast.error("Enter a place name first");
      return;
    }
    setAiBusy(true);
    (async () => {
      const res = await draftPOIDetails(name, dest);
      if (res.ok) {
        const d = res.data;
        setValue("category", d.category);
        setValue("vibeTags", d.vibeTags);
        setValue("summary", d.summary);
        setValue("avgVisitMinutes", d.avgVisitMinutes);
        setValue("priceTier", d.priceTier);
        setValue("priceEstimate", d.priceEstimate);
        setValue("openHour", d.openHour);
        setValue("closeHour", d.closeHour);
        setValue("outdoor", d.outdoor);
        setValue("rainOk", d.rainOk);
        setValue("wheelchair", d.wheelchair);
        setValue("rating", d.rating);
        toast.success(
          d.ai ? "Autofilled with AI ✨" : "Autofilled (offline heuristics)",
          { description: "Tweak anything, then add the place." },
        );
      } else {
        toast.error("Autofill failed", { description: res.error });
      }
      setAiBusy(false);
    })();
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Destination" error={errors.destinationKey?.message}>
            <Controller
              control={control}
              name="destinationKey"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {destinations.map((d) => (
                      <SelectItem key={d.key} value={d.key}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>

          <Field label="Place name" error={errors.name?.message}>
            <Input placeholder="e.g. Saturday Night Market" {...register("name")} />
          </Field>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-3">
          <p className="text-sm text-muted-foreground">
            Type a name, then let AI fill in the details.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={autofill}
            disabled={aiBusy}
          >
            <Sparkles className="h-4 w-4" />
            {aiBusy ? "Drafting…" : "Autofill with AI"}
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Category" error={errors.category?.message}>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POI_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {CATEGORY_META[c].emoji} {CATEGORY_META[c].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field label="Rating (0–5)" error={errors.rating?.message}>
            <Input
              type="number"
              step="0.1"
              {...register("rating", { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field label="Vibe tags" error={errors.vibeTags?.message as string}>
          <Controller
            control={control}
            name="vibeTags"
            render={({ field }) => (
              <InterestChips value={field.value} onChange={field.onChange} />
            )}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
          <Field label="Longitude" error={errors.lng?.message}>
            <Input type="number" step="any" {...register("lng", { valueAsNumber: true })} />
          </Field>
          <Field label="Latitude" error={errors.lat?.message}>
            <Input type="number" step="any" {...register("lat", { valueAsNumber: true })} />
          </Field>
          <Field label="Open hour (0–23)" error={errors.openHour?.message}>
            <Input type="number" {...register("openHour", { valueAsNumber: true })} />
          </Field>
          <Field label="Close hour (0–23)" error={errors.closeHour?.message}>
            <Input type="number" {...register("closeHour", { valueAsNumber: true })} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          <Field label="Avg visit (min)" error={errors.avgVisitMinutes?.message}>
            <Input
              type="number"
              {...register("avgVisitMinutes", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Price estimate (₹)" error={errors.priceEstimate?.message}>
            <Input
              type="number"
              {...register("priceEstimate", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Price tier" error={errors.priceTier?.message}>
            <Controller
              control={control}
              name="priceTier"
              render={({ field }) => (
                <BudgetSelect
                  value={field.value as Vibe["budget"]}
                  onChange={field.onChange}
                />
              )}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <ToggleField control={control} name="outdoor" label="Outdoor" />
          <ToggleField control={control} name="rainOk" label="Rain-friendly" />
          <ToggleField control={control} name="wheelchair" label="Wheelchair access" />
        </div>

        <Field label="Image URL" error={errors.image?.message}>
          <Input placeholder="https://images.unsplash.com/…" {...register("image")} />
        </Field>

        <Field label="Summary" error={errors.summary?.message}>
          <Textarea
            placeholder="A short, evocative description…"
            {...register("summary")}
          />
        </Field>

        <Button type="submit" disabled={pending} className="w-full" size="lg">
          <Sparkles className="h-4 w-4" />
          {pending ? "Adding…" : "Add place"}
        </Button>
      </form>
    </Card>
  );
}

/* ── Destination form ─────────────────────────────────────────────────── */

function DestinationForm() {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [tagsText, setTagsText] = React.useState("beach, food, heritage");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DestinationInput>({
    resolver: zodResolver(destinationSchema),
    defaultValues: {
      key: "",
      name: "",
      country: "India",
      center: { lng: 75.7873, lat: 26.9124 },
      heroImage:
        "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=70",
      summary: "",
      tags: ["beach", "food", "heritage"],
      isActive: true,
    },
  });

  const onSubmit = (values: DestinationInput) => {
    setPending(true);
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    (async () => {
      const res = await addDestination({ ...values, tags });
      if (res.ok) {
        toast.success(`Added ${res.data.name} ✓`, {
          description: "Pick it on the Plan page right away.",
        });
        reset();
        setTagsText("");
        router.refresh();
      } else {
        toast.error("Couldn't add destination", { description: res.error });
      }
      setPending(false);
    })();
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Key (lowercase, unique)"
            error={errors.key?.message}
            hint="e.g. udaipur"
          >
            <Input placeholder="udaipur" {...register("key")} />
          </Field>
          <Field label="Name" error={errors.name?.message}>
            <Input placeholder="Udaipur" {...register("name")} />
          </Field>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Country" error={errors.country?.message}>
            <Input {...register("country")} />
          </Field>
          <Field label="Center longitude" error={errors.center?.lng?.message}>
            <Input
              type="number"
              step="any"
              {...register("center.lng", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Center latitude" error={errors.center?.lat?.message}>
            <Input
              type="number"
              step="any"
              {...register("center.lat", { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field label="Hero image URL" error={errors.heroImage?.message}>
          <Input {...register("heroImage")} />
        </Field>

        <Field label="Tags (comma-separated)">
          <Input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="lakes, palaces, romance"
          />
        </Field>

        <Field label="Summary" error={errors.summary?.message}>
          <Textarea
            placeholder="A one-line pitch for the city…"
            {...register("summary")}
          />
        </Field>

        <Button type="submit" disabled={pending} className="w-full" size="lg">
          <Sparkles className="h-4 w-4" />
          {pending ? "Adding…" : "Add destination"}
        </Button>
      </form>
    </Card>
  );
}

/* ── Small field helpers ──────────────────────────────────────────────── */

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <Label>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function ToggleField({
  control,
  name,
  label,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  name: "outdoor" | "rainOk" | "wheelchair";
  label: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
      <span className="text-sm font-medium">{label}</span>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Switch checked={field.value} onCheckedChange={field.onChange} />
        )}
      />
    </div>
  );
}

/** Subtle entrance for the whole studio surface. */
export function StudioReveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
}
