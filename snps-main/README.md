# Wayfare — a trip that plans itself around reality

Wayfare is an **adaptive trip OS**. Set a quick *vibe profile* and Wayfare
generates a personalized, geo-optimized, day-by-day itinerary — then
**re-optimizes it live** when reality changes: weather, crowds, time, budget,
new must-sees, accessibility. It turns a static plan into a living one.

> Not a trip *planner*. A trip that *plans itself around reality*.

The core intelligence is **deterministic** logic running server-side — it needs
**no API keys and works offline**. On top sits an **optional Gemini-powered AI
layer** (a travel concierge, AI trip overviews, AI autofill). If the Gemini key
is missing or invalid, every feature **degrades gracefully** to the
deterministic engine — nothing breaks.

---

## Problem

Travel itineraries are static the moment they're made. The weather turns, a fort
is mobbed at noon, you're running late, the budget tightens — and your carefully
built plan is suddenly wrong, with no easy way to repair it.

## Solution

Wayfare models a trip as an **optimization over points-of-interest** given your
vibe and a set of live **constraints**. A disruption (rain, crowds, late,
budget, must-see, accessibility) is just a perturbation of those constraints —
so re-planning is a *recomputation*, not a guess. It's instant, explainable, and
reproducible.

The core loop:

```
Vibe Profile  →  Generate Itinerary  →  Live Re-Optimize  →  Trip Recap
```

## Why it's different

- **Deterministic, not a black box.** Pure functions + seeded heuristics. Same
  inputs → same plan, every time. Auditable and unit-test-friendly.
- **Offline-friendly core; AI optional.** The optimizer (`src/lib/engine`) needs
  no keys and runs offline. A Gemini key unlocks the concierge, AI overviews and
  Studio autofill — all with deterministic fallbacks (`src/lib/gemini.ts`).
- **Instant re-planning.** Re-optimizations are local recomputations, so the
  "magic moment" is immediate and reliable.
- **Self-extending.** Add a city or place in **/studio** and it's usable in
  Plan and Explore with no redeploy.

---

## Architecture (text diagram)

```
┌──────────────────────────────────────────────────────────────────────┐
│  Next.js 15 (App Router, React 19, TypeScript strict)                 │
│                                                                        │
│  Pages            Server Actions          Route Handlers (read)        │
│  ───────          ───────────────         ─────────────────────        │
│  /                actions/profile.ts      GET /api/destinations        │
│  /plan            actions/trips.ts        GET /api/pois                 │
│  /trip/[id]       actions/content.ts      GET /api/trips/[id]          │
│  /explore                                 GET /api/analytics           │
│  /dashboard                               GET /api/insights/[id]       │
│  /studio                                                               │
│      │                    │                        │                   │
│      └──────────┬─────────┴───────────┬────────────┘                   │
│                 ▼                      ▼                                │
│        Deterministic Engine     Mongoose Models                        │
│        (src/lib/engine)         (Destination, POI,                     │
│        scoring · crowd ·         TravelerProfile, Trip)                │
│        sequence · generate ·            │                              │
│        reoptimize · insights            ▼                              │
│                                  MongoDB (Atlas)                        │
│                                                                        │
│  Identity: anonymous httpOnly cookie `wf_traveler` (set in middleware) │
└──────────────────────────────────────────────────────────────────────┘
```

**Engine pipeline (`src/lib/engine`)**

1. `scoring.ts` — `score = vibeMatch·Wv + crowdFit·Wc + weatherFit·Ww +
   ratingNorm·Wr − travelCost·Wt − priceTier·Wb`. Weights derive from the trip's
   constraints.
2. `crowd.ts` — deterministic per-POI crowd-by-hour curves; `crowdFit(slot) =
   1 − crowdByHour[hour]`.
3. `sequence.ts` — per-day greedy nearest-neighbour honouring open/close hours
   and visit durations; haversine → travel minutes.
4. `generate.ts` — pick top POIs by score, allocate per day by pace
   (relaxed 3 / balanced 4 / packed 6), sequence, compute stats.
5. `reoptimize.ts` — map a disruption trigger → a constraint mutation, then
   re-run `generate`.
6. `insights.ts` — diff previous vs new itinerary → plain-language insight
   (time saved, money saved, crowd avoided, swaps).

---

## Tech stack

- **Next.js 15** (App Router, Server Actions, Route Handlers), **React 19**,
  **TypeScript (strict)**
- **Tailwind CSS** + **shadcn/ui** + **Framer Motion**
- **MongoDB** + **Mongoose**
- **Zod** (validation) + **React Hook Form** (forms)
- **Recharts** (analytics)
- **react-leaflet** + **leaflet** with **OpenStreetMap** tiles (no API key; map
  loaded via `next/dynamic` with `ssr:false`)
- Deploy target: **Vercel** + **MongoDB Atlas**

---

## Local setup

> Requires Node 18.18+ and [pnpm](https://pnpm.io).

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Set your environment.** Create `.env.local` and add:

   ```bash
   # Required
   MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/wayfare?retryWrites=true&w=majority

   # Optional — enables the AI concierge & AI autofill.
   # Free key (starts with "AIza...") at https://aistudio.google.com/apikey
   GEMINI_API_KEY=
   GEMINI_MODEL=gemini-2.0-flash
   ```

   `.env.example` lists every variable. Only `MONGODB_URI` is required; without a
   `GEMINI_API_KEY` the AI features fall back to deterministic logic.

3. **Seed the demo data** (3 cities, ~48 places, a demo traveler with two
   completed trips):

   ```bash
   pnpm seed
   ```

4. **Run it**

   ```bash
   pnpm dev
   ```

   Open <http://localhost:3000>.

### MongoDB Atlas (free tier)

1. Create a free **M0** cluster at <https://www.mongodb.com/atlas>.
2. **Database Access** → add a user with a password.
3. **Network Access** → allow your IP (or `0.0.0.0/0` for a demo).
4. **Connect → Drivers** → copy the connection string and put it in
   `MONGODB_URI` (append a db name, e.g. `/wayfare`).
5. Run `pnpm seed` then `pnpm dev`.

### Deploy to Vercel

1. Push this repo to GitHub and **Import** it in Vercel.
2. In **Project → Settings → Environment Variables**, add `MONGODB_URI` with
   your Atlas string (all environments). Optionally add `GEMINI_API_KEY` (and
   `GEMINI_MODEL`) to enable the AI concierge.
3. Deploy. To seed the production database, run `pnpm seed` locally with the
   same `MONGODB_URI`.

The app builds and runs with **only `MONGODB_URI`** set — nothing else.

---

## 90-second demo script

1. **Landing (10s)** — "We don't plan trips, we adapt them." Watch the looping
   re-optimize mini-demo in the hero.
2. **/plan (15s)** — pick **Goa**, **balanced** pace, **food + nature**, **mid**
   budget → **Generate**. Enjoy the "crafting your itinerary…" state.
3. **/trip (10s)** — show the map + timeline + trip score.
4. **Re-optimize (25s)** — tap **☔ Rain**, watch the timeline re-stack and the
   route redraw; read the insight card. Tap **🚶 Crowded now** — again.
5. **Judge curveball (20s)** — go to **/studio**, add a new POI (or a whole new
   destination) live, then **/plan** it and regenerate.
6. **/dashboard (10s)** — trip recap + analytics (donut, spend bar, travel map,
   shareable recap cards). Close on: *"A trip that plans itself around reality."*

---

## Project structure

```
wayfare/
├─ src/
│  ├─ app/               # routes: (marketing), plan, trip/[id], explore,
│  │                     #         dashboard, studio, api/*
│  ├─ components/        # ui (shadcn) + landing/plan/trip/explore/dashboard/map/shared
│  ├─ lib/
│  │  ├─ engine/         # scoring · crowd · sequence · generate · reoptimize · insights
│  │  ├─ db.ts           # cached mongoose connection (no hot-reload leak)
│  │  ├─ analytics.ts    # cross-trip analytics
│  │  ├─ queries.ts      # resilient server-component reads
│  │  └─ serialize.ts    # mongoose docs → plain domain types
│  ├─ models/            # Destination · POI · TravelerProfile · Trip
│  ├─ actions/           # profile · trips · content (Zod-validated server actions)
│  ├─ schemas/           # Zod schemas at every boundary
│  ├─ middleware.ts      # mints the anonymous wf_traveler cookie
│  └─ types/             # shared domain types
├─ scripts/seed.ts       # rich, idempotent demo data
└─ .env.example          # MONGODB_URI=
```

---

## Roadmap

- Multi-day clustering with real road distances (OSRM) instead of haversine.
- Per-POI live opening-hours and seasonal crowd curves.
- Saveable "what-if" branches you can compare side by side.
- Group voting on must-sees with weighted satisfaction.
- Export to calendar / offline PDF.

---

Built as a demo. All "AI" is deterministic logic — read it top to bottom in
`src/lib/engine`.
