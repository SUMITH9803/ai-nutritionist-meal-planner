import AsyncStorage from '@react-native-async-storage/async-storage';

export type MarketPrice = { name: string; rupeesPerKg: number };
export type MarketSnapshot = { date: string; prices: MarketPrice[]; cached: boolean };
const URL = 'https://fcainfoweb.nic.in/Default.aspx';
const CACHE_KEY = 'nourish.market-india.v1';

/** Daily national average retail references published by India's Department of Consumer Affairs. */
export async function getIndiaMarketPrices(): Promise<MarketSnapshot> {
  try {
    const response = await fetch(URL);
    if (!response.ok) throw new Error(`Price source returned ${response.status}`);
    const html = await response.text();
    const date = html.match(/id="lblDate1">([^<]+)</)?.[1]?.trim();
    const prices: MarketPrice[] = [];
    const expression = /id="GridViewRetailGroup[A-Z]_ctl\d+_lblCommName">([^<]+)<[\s\S]*?id="GridViewRetailGroup[A-Z]_ctl\d+_lblPrices">([^<]+)</g;
    for (const match of html.matchAll(expression)) {
      const rupeesPerKg = Number(match[2]);
      if (Number.isFinite(rupeesPerKg)) prices.push({ name: match[1].trim(), rupeesPerKg });
    }
    if (!date || prices.length < 10) throw new Error('Price source format was incomplete');
    const snapshot = { date, prices, cached: false };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
    return snapshot;
  } catch (error) {
    const saved = await AsyncStorage.getItem(CACHE_KEY);
    if (saved) return { ...JSON.parse(saved), cached: true } as MarketSnapshot;
    throw error;
  }
}

export function findMarketPrice(name: string, prices: MarketPrice[]): MarketPrice | undefined {
  const text = name.toLowerCase();
  const aliases: Record<string, string[]> = {
    rice: ['rice'], wheat: ['whole wheat', 'wheat grain'], 'atta (wheat)': ['atta', 'flour', 'roti', 'chapati'],
    'gram dal': ['chana dal', 'gram dal', 'chickpea'], besan: ['besan'],
    'tur/arhar dal': ['toor dal', 'tur dal', 'arhar'], 'urad dal': ['urad'], 'moong dal': ['moong'], 'masoor dal': ['masoor', 'red lentil'],
    'groundnut oil (packed)': ['groundnut oil', 'peanut oil'], 'mustard oil (packed)': ['mustard oil'], 'soya oil (packed)': ['soy oil', 'soya oil'],
    potato: ['potato'], onion: ['onion'], tomato: ['tomato'], sugar: ['sugar'], gur: ['jaggery', 'gur'], 'milk @': ['milk'], eggs: ['egg'], banana: ['banana'], ginger: ['ginger'], garlic: ['garlic'],
  };
  const key = Object.keys(aliases).find(item => aliases[item].some(alias => text.includes(alias)));
  return key ? prices.find(price => price.name.toLowerCase() === key) : undefined;
}
