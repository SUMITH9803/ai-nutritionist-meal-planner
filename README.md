# Nourish AI — Meal Planner

Nourish AI is a mobile meal-planning and food logging app for iOS and Android, built with Expo, React Native, TypeScript, and Expo Router. It evolves the original Colab notebook into a locally stored personal app with Gemini-powered planning.

## Version 3.0.0

This release adds evidence-aware nutrition and market references, improves date handling for food logs, and refines the interface around a monochrome liquid-glass visual system. Android version code: `4`.

## Features

- Creates 1–7 day Gemini meal plans with calorie, protein, diet, allergy, cuisine, and regional-style preferences.
- Adds a weekly Veg / Non-veg / Eggetarian schedule, per-meal overrides, presets, and selectable non-veg ingredients. The plan request includes these as strict day rules, and returned plans are checked and repaired.
- Suggests calorie and protein targets from an optional body profile using Mifflin–St Jeor and an activity multiplier. The profile stays on the device; only accepted calorie and protein targets are sent with a plan request.
- Saves weekly weight entries, shows a smoothed trend, and offers an optional manual calorie adjustment suggestion after a stall. Targets never change automatically.
- Lets users swap a meal, select a quicker alternative, and update groceries to match ingredient data when available.
- Supports optional daily or weekly budget estimates and a “Make it cheaper” regeneration action.
- Logs meals from a camera or photo library. Gemini estimates dish, portion, calories, and macros; users can edit the result before saving. The home screen compares logged calories with the daily target.
- Checks foods against USDA FoodData Central search results, scales per-100 g nutrition by an editable gram amount, and caches recent searches for offline reference. A personal USDA API key is optional and stored in encrypted device storage.
- For INR plans, shows a dated limited-basket national daily retail reference from India's Department of Consumer Affairs beside matching grocery items. This is a market benchmark, not a local store quote or a recalculation of the Gemini grocery total.
- Uses coordinated monochrome palettes, translucent glass surfaces, system typography, reduced-motion and reduced-transparency handling, haptics, Android 12+ background blur, and tinted fallback surfaces on older Android versions.
- Keeps saved plans, schedule, body profile, weight logs, food logs, themes, grocery checkmarks, and preferences on-device. The Gemini key uses encrypted device storage.
- Preserves older saved plans, including the legacy `costInr` cost field.

## Run the app

Install Node.js, then:

```sh
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go. For a local Android native run, use `npx expo run:android`. A local iOS native build requires macOS and Xcode. Remote signed iOS builds can use EAS after Expo and Apple signing credentials are configured; no signed iOS build is included with this source.

## Connect Gemini

1. Create an API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Save the key in the app’s Settings.
3. Generate a plan, swap a meal, request a cheaper plan, or analyze a meal photo.

Gemini-powered features require network access. Offline, saved plans, grocery lists, body profiles, weight logs, and food logs remain available. This personal app calls Gemini directly using a user-supplied key. A public commercial service should move API calls behind a protected backend with authentication and usage limits.

## Local data and privacy

Plans, preferences, body measurements, weight logs, food-log entries, selected photo URIs, and price/nutrition lookup caches are saved locally with AsyncStorage. Gemini and optional USDA keys are saved in SecureStore. Body measurements are not sent to Gemini; plan requests include only the chosen calorie and protein targets. A meal photo is sent to Google's Gemini API for analysis, while the photo itself remains stored on the device. Food search terms and the user's USDA key are sent to FoodData Central for optional nutrition lookup. INR price references are fetched from the Government of India price-monitoring page. Food preferences and optional budget are sent to Gemini when generating plans. There is no account or analytics service in this version. Settings can delete all local weight and food-log progress data.

## Project layout

- `mobile/app/` — Expo Router screens for the home, planner, plans, grocery list, progress, settings, nutrition checks, photo logging, and plan details.
- `mobile/src/data.ts` — Gemini prompts, schedule validation, calorie reconciliation, and meal/photo analysis.
- `mobile/src/store.tsx` — local plans, preferences, body profile, schedule, and progress storage.
- `mobile/src/theme.ts` and `mobile/src/ui.tsx` — theme tokens and reusable glass-inspired interface components.
- `meal_planner.ipynb` — original notebook prototype, retained as a reference.

## Nutrition and safety

Targets, food-photo analysis, generated meal nutrition, portions, and Gemini grocery costs are estimates and are not medical advice. USDA FoodData Central is a reference composition database: food selection, preparation, brands, and portion weights still matter. Its data updates on different schedules; it is not a live assay of a meal. India's price panel is a dated national daily average for a limited commodity basket, not live pricing for every ingredient, city, or retailer. Calorie reconciliation makes displayed meal totals add to the requested target; it cannot validate real food composition. Review ingredient quantities, labels, and allergy cross-contact risks. For medical conditions, pregnancy, eating disorders, or anyone under 18, consult a qualified clinician or registered dietitian.
