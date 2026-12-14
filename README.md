# Nourish AI — Meal Planner & Food Journal

Nourish AI turns personal food preferences and nutrition goals into an editable meal plan, shopping list, and lightweight food journal. It combines Gemini-generated suggestions with local-first tracking and clearly labeled nutrition and price references.

**Current release:** 3.0.0 · **Android version code:** 4 · **Platforms:** Android and iOS source (no signed iOS build is currently published)

[Project source](https://github.com/SUMITH9803/ai-nutritionist-meal-planner) · [Android APK](https://github.com/SUMITH9803/ai-nutritionist-meal-planner/releases/download/v3.0.0/Nourish-AI-v3.0.0-update.apk) · [All v3.0.0 downloads](https://github.com/SUMITH9803/ai-nutritionist-meal-planner/releases/tag/v3.0.0)

## Why it was built

Meal-planning tools often stop at a list of recipes. A plan is harder to use when it ignores a household’s weekday eating pattern, regional food traditions, preparation time, budget, or the actual ingredients someone will buy. AI can make a plan quickly, but its nutrition and cost numbers can look more certain than they are.

Nourish AI was built to make a generated plan more practical and reviewable: users can set their own schedule, swap a meal, choose an easier alternative, see the resulting shopping list, track progress, and compare selected foods with published reference data. The app makes estimates visible and gives the user control over edits and target changes.

## Who it is for

- People who want flexible meal ideas organized around a calorie or protein target.
- People following a weekly vegetarian, eggetarian, or non-vegetarian routine, including meal-by-meal exceptions.
- People who prefer regional home-style food, need shorter-preparation alternatives, or plan around a grocery budget.
- People who want a private, on-device food and weight log without creating an account.

It is a general-purpose planning and journaling app, not a clinical nutrition service. It is not designed to diagnose or treat a condition, and it should not replace a registered dietitian or clinician.

## App screenshots

These are genuine screenshots of the app running in Expo Web at a 430 × 932 mobile viewport. Browser previews demonstrate the shared React Native interface; spacing, system UI, camera behavior, and blur can differ on a physical device.

<table>
  <tr>
    <td align="center"><img src="mobile/assets/screenshots/home.png" width="220" alt="Nourish AI home screen with daily food log and meal plan entry points"><br><b>Home & daily log</b></td>
    <td align="center"><img src="mobile/assets/screenshots/planner.png" width="220" alt="Meal planner with calorie goals and optional body profile"><br><b>Planner & body profile</b></td>
    <td align="center"><img src="mobile/assets/screenshots/progress.png" width="220" alt="Weekly weight and progress screen"><br><b>Weight & progress</b></td>
  </tr>
  <tr>
    <td align="center"><img src="mobile/assets/screenshots/nutrition.png" width="220" alt="FoodData Central nutrition reference lookup"><br><b>Nutrition reference</b></td>
    <td align="center"><img src="mobile/assets/screenshots/settings.png" width="220" alt="Monochrome themes, currency, and local privacy settings"><br><b>Settings & themes</b></td>
  </tr>
</table>

## How it is built

| Layer | Implementation |
| --- | --- |
| Mobile app | Expo SDK 58, React Native 0.88, TypeScript 6, Expo Router |
| Plan generation, meal swaps, cheaper alternatives, photo estimates | Google Gemini API; the user supplies and stores their own key |
| Food composition reference | USDA FoodData Central search API; optional personal data.gov key |
| India grocery reference | Department of Consumer Affairs daily national-average retail price page; INR plans only |
| Local persistence | AsyncStorage for plans, preferences, logs, and lookup cache; SecureStore for API keys |
| Charts and interaction | React Native SVG, Reanimated, Expo Blur, Linear Gradient, and Expo Haptics |

The body profile stays on the device. Plan prompts receive the accepted calorie/protein targets and food-planning preferences, not age, sex, height, or weight. Gemini-powered actions need a network connection; saved plans, logs, and cached references remain available offline.

## Functionality

### Personalized planning and food schedule

- Create a one-to-seven-day plan with diet, cuisine, regional style, allergies, preferences, calories, and protein targets.
- Set each weekday to Veg, Non-veg, or Eggetarian. Choose a preset, allow non-veg only on weekends, or set a custom week; individual meals can override that day’s rule.
- Choose permitted non-veg types. The prompt sends the schedule as a strict rule, and the app checks the result and asks Gemini to repair a violation.
- Regional choices include Indian styles such as Hyderabadi, Andhra/Telugu, South Indian, Punjabi, Gujarati, Bengali, Maharashtrian, Kerala, and Rajasthani, plus several international regional styles.

### Body profile and targets

- Optionally enter age, sex, height, weight, goal, unit system, and usual activity level.
- Use Mifflin–St Jeor with an activity multiplier to suggest daily calories and protein. Review the short calculation explanation, accept the suggestion, or override it.
- Keep body measurements local. Only the resulting targets are included in a Gemini plan request.

### Plan details, meal swaps, and easier versions

- Review each day’s meals, preparation time, calorie total, estimated macros, and a macro breakdown.
- Swap a single meal with Gemini while retaining the day’s calorie arithmetic and food-schedule constraints.
- Select an optional lower-effort version with fewer ingredients and a shorter prep time. Grocery items follow the selected version when ingredient data is available.
- If deterministic calorie reconciliation is needed, the app scales displayed macros and recognized quantities in meal descriptions and grocery quantities. This is a practical text adjustment, not a recipe-level nutrient calculation.

### Grocery lists and budget planning

- Consolidate plan ingredients, separate non-veg items, and check items off while shopping.
- Set a daily or weekly budget in the chosen currency. Compare the Gemini cost estimate to the budget and ask for a cheaper alternative plan.
- For INR plans, compare matching ingredients with a dated Government of India national-average retail price per kilogram. The market panel covers only listed commodities and does not calculate a locally accurate basket total.

### Nutrition reference check

- Search USDA FoodData Central, choose the closest food record, enter grams, and view energy and macros scaled from the per-100 g values.
- Store a personal USDA API key securely in Settings. Search terms are sent to USDA only when the user searches.
- Cache recent lookups on-device for offline review.

USDA values describe a selected food record and preparation. They are a reference for checking an ingredient, not an automatic validation of an entire AI-generated recipe.

### Weight, progress, and food photo log

- Save one editable weight entry each week and view a smoothed trend.
- After a multi-week stall, review an optional small calorie-target adjustment; it is never applied automatically.
- Take or select a meal photo, ask Gemini for a dish/portion estimate, edit the calories and macros, then save it to the local food log.
- See logged calories against the daily target on Home. The food log uses the device’s local calendar date.
- Delete all local weight and food-log progress data from Settings.

### Interface and accessibility

- Use five coordinated monochrome palettes: Pearl, Graphite, Mist, Silver, and Warm Gray. Existing saved theme identifiers remain compatible.
- Reusable translucent glass surfaces, limited blur layers, soft gradients, rounded controls, and system fonts create a consistent layout.
- Reanimated press feedback, haptics, and bottom-sheet/modal transitions support common actions. Reduced Motion and Reduce Transparency settings are respected, with tinted solid surfaces where blur is unavailable or disabled.

## Privacy and data flows

- No account or analytics service is used.
- Saved plans, preferences, body profile, weight entries, food logs, photo URIs, and lookup caches are stored on-device. API keys are kept in SecureStore.
- Plan generation, meal swaps, cheaper-plan generation, and photo analysis send the relevant request data to Google’s Gemini API. A selected photo is sent to Gemini for analysis; its URI stays local.
- Optional FoodData Central searches send the search term and user’s USDA API key to USDA. India price references are fetched from the government price-monitoring website and cached locally.
- Raw body measurements are not sent to Gemini or USDA.

## Nutrition and price accuracy

Meal calories, macros, portions, photo analysis, body-based target suggestions, and Gemini grocery totals are estimates, not lab measurements or medical advice. Matching the selected calorie target ensures displayed arithmetic totals that number; it does not prove the recipe has those calories or macros.

FoodData Central is a reference database, not a real-time assay of a meal; its food-data categories have different publication schedules. The India price panel is a dated national average for a limited monitored basket, not a retailer quote, city-specific price, or real-time price for every ingredient. Review portions, ingredient labels, allergy information, and cross-contact risks. Seek qualified clinical guidance for medical needs.

Older saved plans remain readable, including plans that use the legacy `costInr` field.

## Run locally

Install Node.js 20 or later, then:

```sh
cd mobile
npm ci
npm run typecheck
npm run lint
npx expo start
```

Add the Gemini key in Settings to use AI-powered features. Add a personal FoodData Central key to enable live USDA searches. Both keys remain on the device.

## Android release

The published arm64 APK is [Nourish AI v3.0.0](https://github.com/SUMITH9803/ai-nutritionist-meal-planner/releases/download/v3.0.0/Nourish-AI-v3.0.0-update.apk). Its Android package is `com.sumith9803.nourishai`, version code `4`, target SDK `36`. Its signature matches v1.2.0 for in-place updates. Physical-device installation was not tested.

The project contains cross-platform iOS source, but no signed iOS artifact is claimed because an EAS iOS build has not completed.
