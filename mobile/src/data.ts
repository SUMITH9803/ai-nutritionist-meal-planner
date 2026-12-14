import { Meal, MealPlan, PlanDay, PlanInput, WeeklySchedule } from './types';

const MODEL = 'gemini-2.5-flash';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

export async function createMealPlan(input: PlanInput, apiKey: string): Promise<MealPlan> {
  const scheduleText = formatSchedule(input.schedule, input.days);
  const prompt = `Create a practical ${input.days}-day home-style meal plan. HARD CALORIE REQUIREMENT: every day must total exactly ${input.calories} calories. Daily protein target: at least ${input.protein} g. Diet: ${input.diet}. Cuisine: ${input.cuisine}${input.region ? `; authentic regional style: ${input.region}, using realistic local ingredients and typical home dishes` : ''}. Currency for total groceries: ${input.currency}.${input.budget ? ` Budget limit: ${input.budget} ${input.currency} ${input.budgetPeriod || 'weekly'}; keep plan cost within this estimate when possible and use affordable local substitutions.` : ''} ${scheduleText} Allergies and foods to strictly exclude: ${input.allergies || 'none'}. Other preferences: ${input.preferences || 'none'}. Make portions realistic. Include breakfast, lunch and dinner, optional snack. Give every meal prepMinutes and an easierVersion with fewer ingredients, less prep time, similar calories/macros. Include ingredient names for each version. Mark non-vegetarian grocery items nonVeg:true so they can be grouped. Keep authentic regional meals, and follow the day schedule at every meal. Nutrition and cost are estimates. Return ONLY JSON matching: {"title":"title","days":[{"day":1,"meals":[{"name":"meal","time":"Breakfast","description":"portion and ingredients","calories":500,"protein":25,"carbs":60,"fat":15,"prepMinutes":20,"ingredients":["rice"],"easierVersion":{"name":"quick option","description":"portion","calories":480,"protein":24,"carbs":58,"fat":14,"prepMinutes":8,"ingredients":["rice"]}}],"calories":${input.calories},"protein":120,"carbs":250,"fat":70}],"grocery":[{"name":"ingredient","quantity":"500 g","category":"Produce","nonVeg":false}],"cost":55,"note":"brief practical note"}. Include exactly ${input.days} days. Use categories Produce, Protein, Grains, Dairy & alternatives, Pantry. Keep the output free of markdown.`;
  let parsed = await requestPlan(prompt, apiKey, input.days);
  let reconciled = false;
  if (parsed.days.some((day: any) => sumMealCalories(day.meals) !== input.calories)) {
    try {
      const repairPrompt = `Correct the meal plan JSON below. Keep its cuisines, meals and allergies. This is a strict arithmetic correction: each day's meal calories must sum to exactly ${input.calories}, and every day's summary calories must also be ${input.calories}. Adjust realistic portion descriptions and the protein, carbohydrate and fat values in proportion to the portions. Check the sums before returning. Preserve the rest of the schema, return only valid JSON.\n\n${JSON.stringify(parsed)}`;
      parsed = await requestPlan(repairPrompt, apiKey, input.days);
    } catch { /* The deterministic reconciliation below keeps the requested target exact. */ }
  }

  if (violatesSchedule(parsed.days, input.schedule)) {
    const repairPrompt = `Repair this meal plan. STRICT RULE: on every day listed as Veg, all meals and ingredients must be vegetarian. On Non-veg days, use only allowed non-veg types. Respect per-meal overrides. Keep all allergies excluded. Preserve JSON schema, return only JSON. Schedule: ${scheduleText}\n\n${JSON.stringify(parsed)}`;
    parsed = await requestPlan(repairPrompt, apiKey, input.days);
    if (violatesSchedule(parsed.days, input.schedule)) throw new Error('The meal plan did not follow your veg/non-veg schedule. Please try again.');
  }

  reconciled = parsed.days.some((day: any) => sumMealCalories(day.meals) !== input.calories);
  const days: PlanDay[] = parsed.days.map((day: any, i: number) => normalizeDay(day, i, input.calories));
  const rawAverage = parsed.days.reduce((sum: number, day: any) => sum + sumMealCalories(day.meals), 0) / Math.max(1, parsed.days.length);
  const grocery = parsed.grocery.map((item: any) => { const name = String(item.name || ''); return { name, quantity: scaleQuantity(String(item.quantity || ''), rawAverage ? input.calories / rawAverage : 1), category: String(item.category || 'Pantry'), nonVeg: Boolean(item.nonVeg) || /\b(chicken|fish|mutton|lamb|beef|pork|seafood|shrimp|prawn|crab|turkey|bacon|anchovy|egg|eggs)\b/i.test(name) }; }).filter((item: any) => item.name);
  const costValue = finite(parsed.cost ?? parsed.costInr);
  return {
    id: `${Date.now()}`, title: String(parsed.title || `${input.days}-day meal plan`), createdAt: new Date().toISOString(), days,
    grocery,
    cost: costValue, currency: input.currency, note: [String(parsed.note || 'Nutrition and cost values are estimates.'), reconciled ? `Meal calorie estimates were adjusted to total exactly ${input.calories} kcal per day. Check the portions when preparing meals.` : 'Every day is planned to total your exact calorie target. Nutrition values remain estimates.'].join(' '),
    input: { calories: input.calories, protein: input.protein, diet: input.diet, cuisine: input.cuisine, days: input.days, allergies: input.allergies, currency: input.currency, schedule: input.schedule, budget: input.budget, budgetPeriod: input.budgetPeriod, region: input.region },
  };
}

async function requestPlan(prompt: string, apiKey: string, expectedDays: number): Promise<any> {
  const response = await fetch(`${API_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || `Gemini request failed (${response.status}).`);
  const raw = payload?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('') || '';
  if (!raw) throw new Error('The AI returned an empty plan. Please try again.');
  let parsed: any;
  try { parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
  catch { throw new Error('The AI response could not be read. Please generate the plan again.'); }
  if (!Array.isArray(parsed.days) || parsed.days.length !== expectedDays || !Array.isArray(parsed.grocery)) throw new Error('The AI returned an incomplete plan. Please try again.');
  return parsed;
}

function normalizeDay(day: any, index: number, target: number): PlanDay {
  const source: Meal[] = Array.isArray(day.meals) ? day.meals.map((meal: any) => ({
    name: String(meal.name || 'Meal'), time: String(meal.time || ''), description: String(meal.description || ''),
    calories: finite(meal.calories), protein: finite(meal.protein), carbs: finite(meal.carbs), fat: finite(meal.fat), prepMinutes: finite(meal.prepMinutes), ingredients: Array.isArray(meal.ingredients) ? meal.ingredients.map(String) : [],
    easierVersion: meal.easierVersion ? { name: String(meal.easierVersion.name || 'Easier option'), description: String(meal.easierVersion.description || ''), calories: finite(meal.easierVersion.calories), protein: finite(meal.easierVersion.protein), carbs: finite(meal.easierVersion.carbs), fat: finite(meal.easierVersion.fat), prepMinutes: finite(meal.easierVersion.prepMinutes), ingredients: Array.isArray(meal.easierVersion.ingredients) ? meal.easierVersion.ingredients.map(String) : [] } : undefined,
    selectedVersion: meal.selectedVersion === 'easier' ? 'easier' : 'main',
  })) : [];
  if (!source.length) source.push({ name: 'Balanced meal', time: '', description: 'Use the listed ingredients in a balanced portion.', calories: target, protein: 0, carbs: 0, fat: 0 });
  const sum = source.reduce((total, meal) => total + meal.calories, 0);
  let assigned = 0;
  const meals = source.map((meal, mealIndex) => {
    const calories = mealIndex === source.length - 1 ? target - assigned : Math.round(target * (sum > 0 ? meal.calories / sum : 1 / source.length));
    assigned += calories;
    const scale = meal.calories > 0 ? calories / meal.calories : 1;
    const portionNote = Math.abs(scale - 1) > 0.03 ? ` Portion adjusted to about ${Math.round(scale * 100)}% of the suggested serving to reconcile the daily calorie target.` : '';
    return { ...meal, calories, protein: Math.round(meal.protein * scale), carbs: Math.round(meal.carbs * scale), fat: Math.round(meal.fat * scale), description: `${scaleDescription(meal.description, scale)}${portionNote}`.trim(), easierVersion: meal.easierVersion ? { ...meal.easierVersion, calories: Math.round(meal.easierVersion.calories * scale), protein: Math.round(meal.easierVersion.protein * scale), carbs: Math.round(meal.easierVersion.carbs * scale), fat: Math.round(meal.easierVersion.fat * scale), description: scaleDescription(meal.easierVersion.description, scale) } : undefined };
  });
  return { day: Number(day.day) || index + 1, meals, calories: target, protein: meals.reduce((a, m) => a + m.protein, 0), carbs: meals.reduce((a, m) => a + m.carbs, 0), fat: meals.reduce((a, m) => a + m.fat, 0) };
}

function formatSchedule(schedule: WeeklySchedule | undefined, days: number) { if (!schedule) return 'No specific veg/non-veg schedule was selected.'; return `STRICT PER-DAY FOOD RULES: ${schedule.days.slice(0, days).map(item => `Day ${item.day}: ${item.type}${Object.entries(item.overrides || {}).map(([meal, type]) => `; ${meal} override ${type}`).join('')}`).join(' | ')}. Allowed non-veg types: ${schedule.nonVegTypes.join(', ') || 'none'}. Do not violate these rules.`; }
function violatesSchedule(days: any[], schedule?: WeeklySchedule) { if (!schedule) return false; return days.some((day, i) => (day.meals || []).some((meal: any) => { const setting = schedule.days[i]; const rule = setting?.overrides?.[String(meal.time || '').toLowerCase()] || setting?.type; const text = `${meal.name || ''} ${meal.description || ''} ${(meal.ingredients || []).join(' ')}`.toLowerCase(); const hasMeat = /\b(chicken|fish|mutton|lamb|beef|pork|seafood|shrimp|prawn|crab|turkey|bacon|anchovy)\b/.test(text); const hasEgg = /\b(egg|eggs|omelet|omelette)\b/.test(text); if (rule === 'Veg' && (hasMeat || hasEgg)) return true; if (rule === 'Eggetarian' && hasMeat) return true; if (hasMeat && !allowedNonVeg(text, schedule)) return true; if (hasEgg && !schedule.nonVegTypes.includes('eggs')) return true; return false; })); }
function scaleDescription(text: string, scale: number) { if (!text || Math.abs(scale - 1) < .03) return text; return text.replace(/(\d+(?:\.\d+)?)\s*(cups?|g|grams?|kg|ml|oz|tbsp|tsp|pieces?|slices?)/gi, (match, amount: string, unit: string) => `${Number((Number(amount) * scale).toFixed(1))} ${unit}`); }
function scaleQuantity(text: string, scale: number) { if (Math.abs(scale - 1) < .03) return text; return text.replace(/\d+(?:\.\d+)?/g, (amount) => String(Number((Number(amount) * scale).toFixed(1)))); }

export async function swapMeal(meal: Meal, day: PlanDay, apiKey: string, schedule: WeeklySchedule | undefined, allergies: string, currency: string): Promise<Meal> {
  const otherCalories = day.calories - day.meals.reduce((sum, item) => sum + (item === meal ? 0 : item.calories), 0);
  const rule = schedule?.days[day.day - 1];
  const prompt = `Replace exactly one meal with a different practical home-style dish. Meal time ${meal.time}, daily calorie goal ${day.calories}, this meal must be ${otherCalories} kcal so day's sum remains exact. Keep daily macros reasonable. Day food rule ${JSON.stringify(rule || { type: 'Any' })}; allowed non-veg types: ${schedule?.nonVegTypes.join(', ') || 'any'}. Allergies excluded: ${allergies || 'none'}. Currency ${currency}. Return JSON with name,time,description,calories,protein,carbs,fat,prepMinutes,ingredients,easierVersion. Include an easierVersion. Only JSON.`;
  const res = await requestJson(prompt, apiKey);
  const ruleType = rule?.overrides?.[String(meal.time || '').toLowerCase()] || rule?.type;
  const text = `${res.name || ''} ${res.description || ''} ${(Array.isArray(res.ingredients) ? res.ingredients : []).join(' ')}`.toLowerCase();
  const meat = /\b(chicken|fish|mutton|lamb|beef|pork|seafood|shrimp|prawn|crab|turkey|bacon|anchovy)\b/.test(text); const egg = /\b(egg|eggs|omelet|omelette)\b/.test(text);
  if ((ruleType === 'Veg' && (meat || egg)) || (ruleType === 'Eggetarian' && meat) || ((meat || egg) && !allowedNonVeg(text, schedule))) throw new Error('The proposed replacement did not follow your food schedule. Please swap again.');
  const returnedCalories = finite(res.calories); const ratio = returnedCalories > 0 ? otherCalories / returnedCalories : 1;
  const easy = res.easierVersion ? { ...res.easierVersion, calories: Math.round(finite(res.easierVersion.calories) * ratio), protein: Math.round(finite(res.easierVersion.protein) * ratio), carbs: Math.round(finite(res.easierVersion.carbs) * ratio), fat: Math.round(finite(res.easierVersion.fat) * ratio), description: scaleDescription(String(res.easierVersion.description || ''), ratio) } : undefined;
  return { ...meal, ...res, calories: otherCalories, protein: Math.round(finite(res.protein) * ratio), carbs: Math.round(finite(res.carbs) * ratio), fat: Math.round(finite(res.fat) * ratio), description: scaleDescription(String(res.description || ''), ratio), easierVersion: easy, mainVersion: undefined, selectedVersion: 'main' };
}

function allowedNonVeg(text: string, schedule?: WeeklySchedule) { if (!schedule) return true; const allowed = schedule.nonVegTypes; if (!allowed.length) return false; const aliases: Record<string, string[]> = { fish: ['fish', 'anchovy'], chicken: ['chicken', 'turkey'], mutton: ['mutton', 'lamb'], seafood: ['seafood', 'shrimp', 'prawn', 'crab'], eggs: ['egg', 'eggs', 'omelet', 'omelette'] }; return allowed.some(type => (aliases[type] || [type]).some(alias => text.includes(alias))); }

async function requestJson(prompt: string, apiKey: string, image?: { mimeType: string; base64: string }): Promise<any> {
  const parts: any[] = [{ text: prompt }]; if (image) parts.push({ inline_data: { mime_type: image.mimeType, data: image.base64 } });
  const response = await fetch(`${API_URL}?key=${encodeURIComponent(apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3 } }) });
  const payload = await response.json(); if (!response.ok) throw new Error(payload?.error?.message || `Gemini request failed (${response.status}).`);
  const raw = payload?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('') || ''; try { return JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); } catch { throw new Error('The AI response could not be read. Please try again.'); }
}

export async function analyzeMealPhoto(apiKey: string, base64: string, mimeType = 'image/jpeg') { return requestJson('Identify the meal in this photo and estimate one serving. Return only JSON: {"name":"dish","portion":"estimated portion","calories":500,"protein":25,"carbs":60,"fat":15}. All nutrition values are approximate estimates.', apiKey, { base64, mimeType }); }

function sumMealCalories(meals: any): number { return Array.isArray(meals) ? meals.reduce((sum, meal) => sum + finite(meal.calories), 0) : 0; }
function finite(value: unknown): number { const n = Number(value); return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0; }
export function formatMoney(value: number, currency = 'USD'): string {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value); }
  catch { return `${currency} ${Math.round(value).toLocaleString()}`; }
}
export function planCost(plan: MealPlan): number { return plan.cost ?? plan.costInr ?? 0; }
export function planCurrency(plan: MealPlan): string { return plan.currency || plan.input.currency || 'INR'; }
