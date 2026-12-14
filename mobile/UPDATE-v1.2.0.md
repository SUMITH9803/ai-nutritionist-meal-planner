# Nourish AI v1.2.0

## New in this release

- Weekly Veg, Non-veg, and Eggetarian schedules with presets, meal overrides, allowed ingredient types, Gemini prompt rules, and a plan repair check.
- Optional body profile with metric/imperial inputs and Mifflin–St Jeor calorie/protein suggestions. Raw body measurements remain local.
- Weekly weight tracking, a smoothed trend chart, a user-controlled stall suggestion, and a Settings option to delete weight and food-log data.
- Meal swaps, faster meal alternatives, prep-time estimates, and grocery selection based on the chosen alternative when ingredient data is available.
- Optional daily/weekly grocery budgets, cost progress, and cheaper-plan regeneration.
- Regional cuisine selections spanning Indian regions and selected Italian, Chinese, Mexican, Mediterranean, Middle Eastern, Thai, and Japanese styles.
- Photo meal logging with editable Gemini estimates and a daily logged-calorie summary.
- Five refreshed glass-inspired themes, gradients, a floating tab bar, reduced-motion and reduced-transparency handling, haptics, Android 12+ background blur, and tinted surfaces on older Android.
- Serving-description and grocery-quantity scaling when meal calories require deterministic reconciliation.

## Data compatibility and privacy

Existing plans are retained as-is and remain readable, including saved plans with the legacy `costInr` field. New profile, schedule, weight, and food-log fields use separate local AsyncStorage keys. The Gemini key remains in SecureStore. Raw body measurements are not sent to Gemini; selected meal photos are sent to Google’s Gemini API for analysis. See Settings and the project README for details.

## Estimates

Calorie and protein suggestions, meal nutrition, photo analysis, and costs are estimates, not medical advice. Exact displayed calorie arithmetic does not guarantee exact real-world nutrition. Always review food labels and allergy safety.

## Build and verification

- App version: `1.2.0`
- Android version code: `3`
- TypeScript: `npm run typecheck`
- Lint: `npm run lint`
- Android release APK: `/home/sumith9803/Work/Nourish-AI-v1.2.0-update.apk` (arm64, 31 MB). APK signature verifies and matches the prior v1.1.0 signing certificate for in-place update compatibility.
- Source archive: `/home/sumith9803/Work/Nourish-AI-v1.2.0-source-update.zip` (README and mobile source; generated Android project and dependencies excluded).
- iOS: no signed iOS build is claimed; no EAS build was completed for this release.

`npm run typecheck` and `npm run lint` passed with no warnings. Android release build completed successfully. On-device installation and camera permission behavior were not tested on physical hardware.
