# Daily Health Tracker

A small, mobile-first personal health tracker for weight loss, light exercise, and GI trigger awareness. It is designed to feel calm, fast, and useful in under 30 seconds per day.

## What was built

- `Log` tab with one-entry-per-day autosaving flow
- fast food logging with automatic calorie and protein totals
- `Dashboard` tab with trend cards, charts, goals, trigger overlap summary, CSV tools, and editable targets
- `History` tab with search, filters, and editing
- `localStorage` persistence with safe hydration for Next.js
- Zod validation for stored and imported data
- Development-only seed data
- PWA-ready manifest and installable metadata

## Project structure

- `app/` App Router pages, layout, global styles, manifest
- `components/` reusable UI and full app composition
- `lib/types/` Zod schemas and TypeScript types
- `lib/storage/` local persistence and seed data
- `lib/analytics/` rule-based insights and summaries
- `lib/utils/` dates, CSV, entry helpers, constants
- `lib/hooks/` client state and hydration

## Main data models

### `DailyEntry`

- `id`
- `date`
- `morningWeight`
- `calories`
- `proteinGrams`
- `steps`
- `workoutCompleted`
- `workoutType`
- `dairyConsumed`
- `eggsConsumed`
- `stomachSymptoms`
- `bowelIssues`
- `waterIntake`
- `sleepHours`
- `notes`
- `createdAt`
- `updatedAt`

### `Settings`

- `calorieTarget`
- `proteinTarget`
- `stepTarget`

### `FoodEntry`

- `id`
- `date`
- `name`
- `calories`
- `protein`
- `quantity`
- `createdAt`

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push the project to a Git repository.
2. Import the repo into [Vercel](https://vercel.com).
3. Accept the default Next.js build settings.
4. Deploy.

## Sensible future improvements

1. Add optional cloud sync with Supabase.
2. Add reusable meal templates for frequent foods.
3. Add weekly recap notes and trend summaries.
4. Add Apple Health or HealthKit import for weight and steps.
5. Add better PWA offline caching with a service worker.
