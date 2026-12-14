# Nourish AI v3.0.0

## What changed

- Added a FoodData Central nutrition check. Search results show USDA per-100 g energy and macros; choose a record, enter edible grams, and compare the scaled values with a meal estimate. Recent searches are cached for offline review.
- Added an optional USDA API key in Settings, stored with SecureStore. The app sends food search terms to USDA only when the user searches.
- Added a dated India market panel to INR plan details using the Department of Consumer Affairs' all-India average retail-price page. It matches only covered commodities and displays prices per kg with the source date. It does not infer a full plan cost from that basket.
- Reworked the five existing theme IDs into monochromatic pearl, graphite, mist, silver, and warm-gray palettes. Refined system-font hierarchy, rounded glass surfaces, and modal motion while retaining reduced-transparency/reduced-motion behavior and blur fallbacks.
- Fixed food-log day matching to use the device's local calendar date instead of UTC.
- Clarified the difference between AI estimates, USDA food-composition references, and dated government market averages.

## Data and compatibility

Existing AsyncStorage keys and saved plans are retained. Old plans, including the legacy `costInr` value, remain supported. New USDA credentials use a separate SecureStore key; search results use a separate bounded local cache. No body profile measurements are sent to Gemini or USDA.

FoodData Central needs a personal data.gov API key for live queries. Cached searches can be viewed offline. India's government market reference requires internet access, falls back to the last saved snapshot, covers only a limited commodity basket, and is not a retailer quote. Gemini meal macros and grocery totals remain estimates.

## Release metadata

- App version: `3.0.0`
- Android version code: `4`
- TypeScript: `npm run typecheck`
- Lint: `npm run lint`
- Android build: arm64 release APK, using the v1.2 handoff Gradle command
- iOS: no signed build is claimed unless an EAS build completes
