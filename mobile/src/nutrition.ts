import AsyncStorage from '@react-native-async-storage/async-storage';

export type FoodMatch = { fdcId: number; description: string; dataType?: string; calories: number; protein: number; carbs: number; fat: number };
const CACHE_KEY = 'nourish.usda-search-cache.v1';
const nutrientIds = { calories: [1008, 2047, 2048], protein: [1003], carbs: [1005], fat: [1004] };

export async function searchFoodData(query: string, key: string): Promise<{ foods: FoodMatch[]; cached: boolean }> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return { foods: [], cached: false };
  const stored: Record<string, FoodMatch[]> = JSON.parse((await AsyncStorage.getItem(CACHE_KEY)) || '{}');
  try {
    if (!key.trim()) throw new Error('Add your FoodData Central key in Settings to search updated nutrition references.');
    const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(key.trim())}`;
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: normalized, dataType: ['Foundation', 'SR Legacy', 'FNDDS'], pageSize: 12 }) });
    if (!response.ok) throw new Error(response.status === 429 ? 'FoodData Central rate limit reached. Try again later.' : `FoodData Central request failed (${response.status}).`);
    const payload = await response.json() as { foods?: { fdcId: number; description: string; dataType?: string; foodNutrients?: { nutrientId?: number; value?: number }[] }[] };
    const foods = (payload.foods || []).map(food => {
      const value = (ids: number[]) => food.foodNutrients?.find(item => ids.includes(Number(item.nutrientId)))?.value || 0;
      return { fdcId: food.fdcId, description: food.description, dataType: food.dataType, calories: value(nutrientIds.calories), protein: value(nutrientIds.protein), carbs: value(nutrientIds.carbs), fat: value(nutrientIds.fat) };
    }).filter(food => food.fdcId && food.calories > 0);
    stored[normalized] = foods;
    const keys = Object.keys(stored);
    for (const oldKey of keys.slice(0, Math.max(0, keys.length - 30))) delete stored[oldKey];
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(stored));
    return { foods, cached: false };
  } catch (error) {
    if (stored[normalized]?.length) return { foods: stored[normalized], cached: true };
    throw error;
  }
}

export function portionNutrition(food: FoodMatch, grams: number) {
  const scale = Math.max(0, grams) / 100;
  return { calories: Math.round(food.calories * scale), protein: Math.round(food.protein * scale), carbs: Math.round(food.carbs * scale), fat: Math.round(food.fat * scale) };
}
