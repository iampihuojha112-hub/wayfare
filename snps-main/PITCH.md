# Wayfare — Pitch Guide

> **One-liner:** Wayfare is an *adaptive trip OS* — you set a quick vibe, it
> builds a geo-optimized day-by-day itinerary, and then **re-optimizes it live**
> the moment reality changes (weather, crowds, time, budget, accessibility).
>
> **Tagline:** *"We don't plan trips. We adapt them."*
> **Sub-line:** *"A trip that plans itself around reality."*

---

## 1. The 30-second elevator pitch

> "Every travel itinerary dies the moment it meets reality. It rains, a fort is
> mobbed at noon, you're running late, your budget tightens — and your carefully
> built plan is suddenly wrong, with no easy way to fix it.
>
> Wayfare turns a static plan into a **living one**. You answer a 30-second vibe
> profile, and we generate a geo-optimized, time-windowed itinerary with a route
> on a map and a budget. Then — and this is the magic — you tap a disruption like
> 'Rain' or 'Crowded now', and the whole plan **re-stacks itself in an instant**:
> the timeline reorders, the map route redraws, and a card tells you exactly what
> changed and what it saved you.
>
> And here's the kicker: the core intelligence is **deterministic** — pure
> optimization logic, no LLM, no API keys, works offline, zero marginal cost. The
> re-optimization isn't an API call you wait on; it's a recomputation that's
> instant and reproducible. AI is an *optional* layer on top, not a crutch."

---

## 2. The problem (make them feel it)

- Itineraries are **static the moment they're made.** Reality is dynamic.
- The 4 universal trip-killers: **weather, crowds, time pressure, budget** — plus
  accessibility needs and "we just found a must-see."
- Existing tools:
  - **Spreadsheets / Notion / Wanderlog** → manual, never re-plan themselves.
  - **TripAdvisor / Google Travel** → lists and reviews, not an optimized day.
  - **ChatGPT / Gemini "plan my trip"** → a wall of text that's slow, can't be
    re-run reliably, hallucinates prices and opening hours, and forgets your
    constraints. It gives you a *draft*, not a *living system*.
- Net: travelers spend hours planning, then improvise badly when things change.

---

## 3. The solution — the core loop

```
Vibe Profile  →  Generate Itinerary  →  Live Re-Optimize  →  Trip Recap
```

1. **Vibe Profile** — pace, interests, budget, group, stay quality, nights,
   travelers. 30 seconds, no account, no password (anonymous cookie identity).
2. **Generate** — a deterministic engine scores every place for your vibe,
   sequences each day with real travel times, and produces a mapped, timed plan
   with a live trip score and a full budget.
3. **Live Re-Optimize** — a disruption is just a *perturbation of constraints*;
   we re-run the same engine and animate the diff. Instant. Explainable.
4. **Trip Recap** — distance, spend, time-by-category, places visited, a
   shareable recap card, and dashboard analytics across all your trips.

---

## 4. The winning feature — "Live Re-Optimize" (your demo centerpiece)

On the trip page, a row of disruption chips:

> ☔ **Rain** · 🚶 **Crowded now** · ⏰ **Running late** · 💸 **Tighten budget** ·
> ⭐ **Add a must-see** · ♿ **Accessible mode**

Tap one and three things happen *at once*:
- The **timeline re-stacks** with smooth Framer Motion layout animations.
- The **map markers reorder** and the **route polyline redraws**.
- An **insight card** explains the diff in plain language, e.g.
  *"Dodged the crowds — moved Aguada Fort to 9am to skip the noon rush. Saved
  ~45 min and ₹800."* — and the **budget recomputes live**.

**Why it lands:** it's deterministic, so it's *instant and reliable every single
time*. No spinner, no "the AI is thinking", no chance it returns garbage on
stage. This is the moment that makes judges lean in.

---

## 5. Full feature list (breadth = credibility)

| Area | What it does |
|------|--------------|
| **Adaptive engine** | Scoring, crowd-by-hour, nearest-neighbour day sequencing, generation, re-optimization, human-readable insights — all pure functions |
| **Live re-optimize** | 6 disruptions, animated timeline + map + insight, live budget recompute |
| **64 destinations / 292 places** | 35+ countries — Europe, Asia, India, Americas, Africa, Oceania |
| **Budget analyzer** | Any city, stay quality, days, travelers → itemized estimate (stay/food/transport/activities/buffer) in **multiple currencies at once** |
| **Multi-currency** | ₹ / $ / € / £, **live FX rates** (keyless API) with offline fallback |
| **Live weather** | Real forecast + "best months to visit" band (keyless Open-Meteo); feeds the Rain disruption |
| **Where to stay** | Neighborhood recommendations + nightly rates by comfort tier |
| **Trip essentials** | Language, transport, SIM, safety, visa + an interactive packing checklist |
| **Destination guides** | A full guide page per city |
| **Dashboard** | Recharts analytics — KPIs, time-by-category donut, spend bar, travel map, shareable recap cards |
| **Group mode** | Blend multiple members' vibes; per-person satisfaction % |
| **Studio** | Add a city or place **live** — instantly usable, no redeploy (the "judge curveball" surface) |
| **Faro, the assistant** | Global travel chatbot grounded in your real trip/destination data, with a deterministic fallback so it works without AI |

---

## 6. Why it's different (the defensible insight)

**Most "AI travel" products are thin wrappers around someone else's LLM.** They
inherit its weaknesses: latency, cost per request, hallucinated facts, and
non-determinism (ask twice, get two different plans).

**Wayfare inverts that.** The brain is a transparent **optimizer you could read
top to bottom** (`src/lib/engine`). That gives us four properties an LLM wrapper
can't match:

1. **Instant** — re-planning is a recomputation, not a network request.
2. **Reproducible** — same inputs → same plan, every time. Demos never surprise you.
3. **Offline & zero marginal cost** — no keys, no per-request bill. It scales for free.
4. **Honest** — it never invents an opening time or a price; everything is grounded in data.

AI (Gemini) is layered on top for natural-language flourish — the concierge and
"autofill a place from its name" — and it **degrades gracefully**: if the key is
missing, invalid, or rate-limited, every feature falls back to the deterministic
engine. *The plan never depends on the LLM.*

> Soundbite: **"It's not AI cosplay. The intelligence is honest — and the AI is
> optional."**

---

## 7. Tech stack (one breath)

- **Next.js 15** (App Router, Server Actions, Route Handlers), **React 19**,
  **TypeScript strict**
- **Tailwind + shadcn/ui + Framer Motion** (the animated re-optimize)
- **MongoDB + Mongoose** (cached connection), **Zod** at every boundary, **React Hook Form**
- **Recharts** (analytics), **react-leaflet + OpenStreetMap** (maps, **no API key**)
- **Keyless external APIs:** Open-Meteo (weather), open.er-api (FX) — both with fallbacks
- **Optional:** Google Gemini (concierge + autofill), graceful fallback
- Deployable on **Vercel + MongoDB Atlas** with a single required env var

---

## 8. Market & business model (if they ask "how do you make money")

- **Market:** Global travel tech / online travel is a **multi-hundred-billion-dollar**
  market; itinerary planning is the painful, unmonetized front-end of it.
- **Monetization (layered):**
  1. **Affiliate / booking commissions** — hotels (by neighborhood + tier),
     experiences, activities, transport. We already know exactly what the user
     wants and when → high-intent, contextual booking.
  2. **Premium** — offline export/PDF, unlimited trips, advanced group voting,
     real-time popular-times data.
  3. **B2B / white-label** — license the engine + Studio to **tourism boards,
     OTAs, and hotel groups** ("plan a trip around our city/property"). The Studio
     surface is literally a CMS for this.
  4. **API** — the deterministic optimizer as an endpoint others build on.
- **Why the economics work:** the core costs ~nothing per request (no LLM bill),
  so margins improve as we scale — the opposite of LLM-wrapper startups.

---

## 9. Traction / what's real today

- A **working, deployed product** — not slides. 64 destinations, 292 places,
  end-to-end flow, live re-optimize, budget, weather, currency, dashboard,
  Studio, and the assistant.
- **Self-extending:** new cities/places added in Studio are usable instantly —
  proven live on stage.
- Built on a clean, typed, testable architecture (pure engine functions).

---

## 10. Roadmap (where it goes)

- **Real data ingestion** — OpenStreetMap / Foursquare / Google Places for POIs
  at scale; Google "popular times" for real crowd curves.
- **Real road routing** (OSRM) instead of haversine; transit-aware sequencing.
- **Bookable** — wire affiliate hotel/experience APIs to the budget + stay cards.
- **Group voting** on must-sees with weighted satisfaction.
- **Offline PDF / calendar export**; save & compare "what-if" branches.
- **Personalization** that learns from completed trips.

---

## 11. The 90-second live demo script

1. **Landing (10s)** — "We don't plan trips, we adapt them." Point at the looping
   re-optimize mini-demo in the hero.
2. **/plan (15s)** — pick **Goa**, *balanced* pace, *food + nature*, *mid* budget,
   set nights/travelers → **Generate**. (Enjoy the "crafting your itinerary…" state.)
3. **/trip (10s)** — show the **map + timeline + trip score**, and the live **budget**.
4. **Re-optimize (25s)** — tap **☔ Rain**: watch the timeline re-stack, the route
   redraw, read the **insight card**. Tap **🚶 Crowded now** — again. *(This is the moment.)*
5. **Judge curveball (20s)** — go to **/studio**, add a brand-new place (or city)
   **live**, then **/plan** it and regenerate — proving it self-extends.
6. **/dashboard (10s)** — trip recap + analytics. Switch the **currency** in the
   top bar to show prices convert instantly. Close on the pitch line.

> **Closing line:** *"Every other tool gives you a plan. Wayfare gives you a plan
> that survives contact with reality — instantly, every time, for free. That's
> not a feature. That's the whole point of travel."*

---

## 12. Things to say if something goes wrong on stage

- **No internet?** "Perfect — let me show you it still works. The engine is
  deterministic and offline-first." (Re-optimize still runs; weather/FX fall back.)
- **AI chatbot says 'offline'?** "That's by design — our assistant degrades to the
  deterministic engine when the LLM quota is unavailable, so it never breaks. It's
  still answering from real trip data." (We label it ✨ AI vs Wayfare honestly.)
- **DB hiccup?** "The app is built to fail gracefully — every page renders an
  empty/retry state instead of crashing."
