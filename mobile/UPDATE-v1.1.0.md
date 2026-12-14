# Nourish AI v1.1.0 update

This update adds selectable light, dark, sage, ocean, and blush themes; profile personalization; grocery cost currency selection; broader meal preferences; and daily plus per-meal macro breakdowns.

The selected calorie goal is enforced as the sum of each day's meal calories. If Gemini returns a different total, the app asks it to correct the plan and then reconciles the displayed meal totals to the selected goal.

## Install the Android update

Install `Nourish-AI-v1.1.0-update.apk` over the existing Nourish AI app. It uses the same Android package and signing key as the previous debug APK, with Android version code 2. Android may show a prompt to allow installation from the file manager or browser.

## Use the source bundle

The `mobile/` directory is the updated Expo app source. From that directory, run `npm install` and `npx expo start`. Build native Android and iOS apps using the Expo commands documented in the project README. iOS device installation requires an Apple-signed build.

Nutrition and grocery costs remain estimates. Review portion sizes, ingredient labels, and allergy risks.
