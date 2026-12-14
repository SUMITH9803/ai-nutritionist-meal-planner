import { useLocalSearchParams, router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { FoodMatch, portionNutrition, searchFoodData } from '../src/nutrition';
import { useAppStore } from '../src/store';
import { C } from '../src/theme';
import { Button, Card, Field, Heading, MacroBreakdown, Page, Row, Tag } from '../src/ui';

export default function NutritionCheckScreen() {
  const params = useLocalSearchParams<{ query?: string }>();
  const { usdaApiKey } = useAppStore();
  const [query, setQuery] = useState(typeof params.query === 'string' ? params.query : '');
  const [grams, setGrams] = useState('100');
  const [foods, setFoods] = useState<FoodMatch[]>([]);
  const [selected, setSelected] = useState<FoodMatch | null>(null);
  const [cached, setCached] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const runSearch = async () => {
    if (!query.trim()) { setError('Enter a food to search.'); return; }
    setBusy(true); setError(''); setSelected(null);
    try { const result = await searchFoodData(query, usdaApiKey); setFoods(result.foods); setCached(result.cached); if (!result.foods.length) setError('No matching nutrition records. Try a simpler food name.'); }
    catch (reason) { setFoods([]); setError(reason instanceof Error ? reason.message : 'Could not load nutrition data. Check your connection and key.'); }
    finally { setBusy(false); }
  };
  const macro = selected ? portionNutrition(selected, Number(grams) || 0) : null;
  return <Page>
    <Pressable onPress={() => router.back()}><Text style={{ color: C.green, fontWeight: '700', paddingVertical: 6 }}>←  Back</Text></Pressable>
    <Heading eyebrow="Nutrition reference" title="Check a food" subtitle="Compare AI estimates with a USDA food-composition record and adjust the portion size." />
    <Card style={{ gap: 12 }}><Field label="Food name" value={query} onChangeText={setQuery} placeholder="e.g. cooked brown rice" returnKeyType="search" onSubmitEditing={() => void runSearch()} /><Button title={busy ? 'Searching…' : 'Search FoodData Central'} onPress={() => void runSearch()} disabled={busy} />{busy ? <ActivityIndicator color={C.green} /> : null}{error ? <Text accessibilityRole="alert" style={{ color: C.red, fontSize: 12, lineHeight: 18 }}>{error}</Text> : null}<Text style={{ color: C.muted, fontSize: 11, lineHeight: 16 }}>Requires an optional personal USDA FoodData Central API key in Settings. Recent searches are cached locally for offline viewing.</Text></Card>
    {foods.length > 0 ? <Card style={{ gap: 12 }}><Row><Text style={{ color: C.ink, fontSize: 16, fontWeight: '800' }}>Matching records</Text><Tag>{cached ? 'Offline cache' : 'USDA'}</Tag></Row>{foods.map(food => <Pressable key={food.fdcId} onPress={() => setSelected(food)} style={{ paddingVertical: 11, borderBottomWidth: 1, borderColor: C.line }}><Row><View style={{ flex: 1, gap: 4 }}><Text style={{ color: C.ink, fontWeight: '700', fontSize: 13 }}>{food.description}</Text><Text style={{ color: C.muted, fontSize: 10 }}>{food.dataType || 'FoodData Central'} · per 100 g · ID {food.fdcId}</Text></View><Text style={{ color: C.green, fontWeight: '800' }}>{Math.round(food.calories)} kcal</Text></Row></Pressable>)}</Card> : null}
    {selected && macro ? <Card style={{ gap: 13 }}><Row><Text style={{ color: C.ink, fontSize: 16, fontWeight: '800', flex: 1 }}>{selected.description}</Text><Tag>{cached ? 'Cached' : 'USDA record'}</Tag></Row><Field label="Serving amount (grams)" value={grams} onChangeText={setGrams} keyboardType="decimal-pad" /><MacroBreakdown protein={macro.protein} carbs={macro.carbs} fat={macro.fat} caption={`${macro.calories} kcal · scaled from ${selected.dataType || 'FoodData Central'} per 100 g`} /><Text style={{ color: C.muted, fontSize: 11, lineHeight: 16 }}>This reference helps assess an estimate; it may not match your exact recipe, brand, preparation, or drained/cooked weight.</Text></Card> : null}
    <Card style={{ gap: 8 }}><Text style={{ color: C.ink, fontWeight: '800' }}>How to read this check</Text><Text style={{ color: C.muted, fontSize: 12, lineHeight: 18 }}>USDA records are reference composition data, not live lab testing of your meal. Choose the closest preparation and scale by edible grams. App-generated recipe totals remain estimates until each ingredient and portion is matched.</Text></Card>
    <Text style={{ color: C.muted, textAlign: 'center', fontSize: 10 }}>Source: USDA Agricultural Research Service · FoodData Central</Text>
  </Page>;
}
