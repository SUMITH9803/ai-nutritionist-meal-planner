import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { BodyProfile, FoodLogEntry, MealPlan, WeeklySchedule, WeightEntry } from './types';
import { applyTheme, ThemeName } from './theme';

const PLANS_KEY = 'nourish.plans.v1';
const CHECKED_KEY = 'nourish.checked.v1';
const API_KEY = 'nourish.gemini.key';
const USDA_API_KEY = 'nourish.usda.key';
const THEME_KEY = 'nourish.theme.v1';
const CURRENCY_KEY = 'nourish.currency.v1';
const NAME_KEY = 'nourish.name.v1';
const PROFILE_KEY = 'nourish.body-profile.v1'; const SCHEDULE_KEY = 'nourish.schedule.v1'; const WEIGHT_KEY = 'nourish.weight-log.v1'; const FOOD_KEY = 'nourish.food-log.v1'; const TARGET_KEY = 'nourish.targets.v1';
const defaultSchedule: WeeklySchedule = { preset: 'Custom', days: Array.from({ length: 7 }, (_, i) => ({ day: i + 1, type: 'Veg' as const, overrides: {} })), nonVegTypes: ['chicken', 'fish', 'mutton', 'eggs', 'seafood'] };
const defaultProfile: BodyProfile = { age: '', sex: 'female', heightCm: '', weightKg: '', goal: 'maintain', activity: 'light' };
type Store = { ready: boolean; plans: MealPlan[]; active: MealPlan | null; checked: string[]; apiKey: string; usdaApiKey: string; theme: ThemeName; currency: string; displayName: string; bodyProfile: BodyProfile; schedule: WeeklySchedule; weights: WeightEntry[]; foodLog: FoodLogEntry[]; calorieTarget: number; proteinTarget: number; setTheme: (theme: ThemeName) => Promise<void>; setCurrency: (currency: string) => Promise<void>; setDisplayName: (name: string) => Promise<void>; saveKey: (key: string) => Promise<void>; saveUsdaKey: (key: string) => Promise<void>; addPlan: (plan: MealPlan) => Promise<void>; updatePlan: (plan: MealPlan) => Promise<void>; selectPlan: (id: string) => Promise<void>; toggleItem: (name: string) => Promise<void>; removePlan: (id: string) => Promise<void>; setBodyProfile: (profile: BodyProfile) => Promise<void>; setSchedule: (value: WeeklySchedule) => Promise<void>; saveWeight: (entry: WeightEntry) => Promise<void>; deleteProgress: () => Promise<void>; saveFoodLog: (entry: FoodLogEntry) => Promise<void>; removeFoodLog: (id: string) => Promise<void>; setTargets: (calories: number, protein: number) => Promise<void> };
const Context = createContext<Store | null>(null);

export function AppStore({ children }: React.PropsWithChildren) {
  const [ready, setReady] = useState(false); const [plans, setPlans] = useState<MealPlan[]>([]); const [activeId, setActiveId] = useState('');
  const [checked, setChecked] = useState<string[]>([]); const [apiKey, setApiKey] = useState(''); const [usdaApiKey, setUsdaApiKey] = useState('');
  const [theme, setThemeState] = useState<ThemeName>('light'); const [currency, setCurrencyState] = useState('USD'); const [displayName, setDisplayNameState] = useState('');
  const [bodyProfile, setBodyProfileState] = useState(defaultProfile); const [schedule, setScheduleState] = useState(defaultSchedule); const [weights, setWeights] = useState<WeightEntry[]>([]); const [foodLog, setFoodLog] = useState<FoodLogEntry[]>([]); const [calorieTarget, setCalorieTarget] = useState(2000); const [proteinTarget, setProteinTarget] = useState(100);
  useEffect(() => { (async () => {
    try {
      const [p, id, c, key, usdaKey, storedTheme, storedCurrency, storedName, bp, sched, w, f, targets] = await Promise.all([AsyncStorage.getItem(PLANS_KEY), AsyncStorage.getItem('nourish.active.v1'), AsyncStorage.getItem(CHECKED_KEY), SecureStore.getItemAsync(API_KEY), SecureStore.getItemAsync(USDA_API_KEY), AsyncStorage.getItem(THEME_KEY), AsyncStorage.getItem(CURRENCY_KEY), AsyncStorage.getItem(NAME_KEY), AsyncStorage.getItem(PROFILE_KEY), AsyncStorage.getItem(SCHEDULE_KEY), AsyncStorage.getItem(WEIGHT_KEY), AsyncStorage.getItem(FOOD_KEY), AsyncStorage.getItem(TARGET_KEY)]);
      // Keep legacy plans intact; costInr remains readable through planCost().
      setPlans(p ? JSON.parse(p) : []); setActiveId(id || ''); setChecked(c ? JSON.parse(c) : []); setApiKey(key || ''); setUsdaApiKey(usdaKey || '');
      if (bp) setBodyProfileState({ ...defaultProfile, ...JSON.parse(bp) }); if (sched) setScheduleState({ ...defaultSchedule, ...JSON.parse(sched) }); if (w) setWeights(JSON.parse(w)); if (f) setFoodLog(JSON.parse(f)); if (targets) { const parsed = JSON.parse(targets); setCalorieTarget(Number(parsed.calories) || 2000); setProteinTarget(Number(parsed.protein) || 100); }
      if (storedTheme && ['light', 'dark', 'sage', 'ocean', 'rose'].includes(storedTheme)) { applyTheme(storedTheme as ThemeName); setThemeState(storedTheme as ThemeName); }
      if (storedCurrency) setCurrencyState(storedCurrency); if (storedName) setDisplayNameState(storedName);
    } catch { /* Start with an empty local library if stored data is unreadable. */ }
    finally { setReady(true); }
  })(); }, []);
  const active = plans.find(plan => plan.id === activeId) || plans[0] || null;
  const saveKey = async (key: string) => { if (key.trim()) await SecureStore.setItemAsync(API_KEY, key.trim()); else await SecureStore.deleteItemAsync(API_KEY); setApiKey(key.trim()); };
  const saveUsdaKey = async (key: string) => { if (key.trim()) await SecureStore.setItemAsync(USDA_API_KEY, key.trim()); else await SecureStore.deleteItemAsync(USDA_API_KEY); setUsdaApiKey(key.trim()); };
  const setTheme = async (next: ThemeName) => { applyTheme(next); setThemeState(next); await AsyncStorage.setItem(THEME_KEY, next); };
  const setCurrency = async (next: string) => { setCurrencyState(next); await AsyncStorage.setItem(CURRENCY_KEY, next); };
  const setDisplayName = async (next: string) => { setDisplayNameState(next.trim()); if (next.trim()) await AsyncStorage.setItem(NAME_KEY, next.trim()); else await AsyncStorage.removeItem(NAME_KEY); };
  const addPlan = async (plan: MealPlan) => { const next = [plan, ...plans]; setPlans(next); setActiveId(plan.id); setChecked([]); await Promise.all([AsyncStorage.setItem(PLANS_KEY, JSON.stringify(next)), AsyncStorage.setItem('nourish.active.v1', plan.id), AsyncStorage.setItem(CHECKED_KEY, '[]')]); };
  const updatePlan = async (plan: MealPlan) => { const next = plans.map(item => item.id === plan.id ? plan : item); setPlans(next); await AsyncStorage.setItem(PLANS_KEY, JSON.stringify(next)); };
  const selectPlan = async (id: string) => { setActiveId(id); setChecked([]); await Promise.all([AsyncStorage.setItem('nourish.active.v1', id), AsyncStorage.setItem(CHECKED_KEY, '[]')]); };
  const toggleItem = async (name: string) => { const next = checked.includes(name) ? checked.filter(x => x !== name) : [...checked, name]; setChecked(next); await AsyncStorage.setItem(CHECKED_KEY, JSON.stringify(next)); };
  const removePlan = async (id: string) => { const next = plans.filter(plan => plan.id !== id); setPlans(next); const nextId = activeId === id ? (next[0]?.id || '') : activeId; setActiveId(nextId); await Promise.all([AsyncStorage.setItem(PLANS_KEY, JSON.stringify(next)), AsyncStorage.setItem('nourish.active.v1', nextId)]); };
  const setBodyProfile = async (next: BodyProfile) => { setBodyProfileState(next); await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(next)); };
  const setSchedule = async (next: WeeklySchedule) => { setScheduleState(next); await AsyncStorage.setItem(SCHEDULE_KEY, JSON.stringify(next)); };
  const saveWeight = async (entry: WeightEntry) => { const next = [...weights.filter(item => item.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)); setWeights(next); await AsyncStorage.setItem(WEIGHT_KEY, JSON.stringify(next)); };
  const deleteProgress = async () => { setWeights([]); setFoodLog([]); await Promise.all([AsyncStorage.removeItem(WEIGHT_KEY), AsyncStorage.removeItem(FOOD_KEY)]); };
  const saveFoodLog = async (entry: FoodLogEntry) => { const next = [entry, ...foodLog]; setFoodLog(next); await AsyncStorage.setItem(FOOD_KEY, JSON.stringify(next)); };
  const removeFoodLog = async (id: string) => { const next = foodLog.filter(item => item.id !== id); setFoodLog(next); await AsyncStorage.setItem(FOOD_KEY, JSON.stringify(next)); };
  const setTargets = async (calories: number, protein: number) => { setCalorieTarget(calories); setProteinTarget(protein); await AsyncStorage.setItem(TARGET_KEY, JSON.stringify({ calories, protein })); };
  const value = { ready, plans, active, checked, apiKey, usdaApiKey, theme, currency, displayName, bodyProfile, schedule, weights, foodLog, calorieTarget, proteinTarget, setTheme, setCurrency, setDisplayName, saveKey, saveUsdaKey, addPlan, updatePlan, selectPlan, toggleItem, removePlan, setBodyProfile, setSchedule, saveWeight, deleteProgress, saveFoodLog, removeFoodLog, setTargets };
  return <Context.Provider value={value}>{ready ? children : <View style={{ flex: 1, backgroundColor: '#F5F5F2', alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color="#315E4B" /></View>}</Context.Provider>;
}
export function useAppStore() { const value = useContext(Context); if (!value) throw new Error('AppStore is missing'); return value; }
