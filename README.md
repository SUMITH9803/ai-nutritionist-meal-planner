# AI Nutritionist Meal Planner

A notebook-based prototype for generating multi-day meal plans from dietary goals, preferences, allergies, and cuisine choices. It uses Gemini through LangChain and presents the flow with Gradio.

## Features

- Dietary preference, allergy, cuisine, calorie, and protein inputs.
- Meal-plan generation with ingredient lists and nutrition estimates.
- A Gradio interface for trying the notebook workflow.

## Run in Google Colab

1. Open `meal_planner.ipynb` in Google Colab.
2. Add a Colab Secret named `GOOGLE_API_KEY` and grant this notebook access. Do not paste keys into notebook cells.
3. Install the packages listed in `requirements.txt` if the notebook asks for them.
4. Run the notebook cells and open the Gradio interface.

The notebook uses Colab's secret store for the Google API key. Cell outputs are cleared from the public copy.

## Notes

This is a learning prototype. Generated nutrition, calorie, and price values are estimates; they are not medical or dietetic advice and should be checked against trusted sources. The application requires a Google API key and network access to run.
