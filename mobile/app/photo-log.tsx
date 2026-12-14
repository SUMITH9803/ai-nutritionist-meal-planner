import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import { analyzeMealPhoto } from '../src/data';
import { useAppStore } from '../src/store';
import { C } from '../src/theme';
import { localDateKey } from '../src/dates';
import { Button, Card, Field, Heading, Page } from '../src/ui';

export default function PhotoLogScreen() {
  const { apiKey, saveFoodLog } = useAppStore();
  const [uri, setUri] = useState(''); const [base64, setBase64] = useState(''); const [busy, setBusy] = useState(false); const [identified, setIdentified] = useState(false);
  const [name, setName] = useState(''); const [portion, setPortion] = useState(''); const [calories, setCalories] = useState(''); const [protein, setProtein] = useState(''); const [carbs, setCarbs] = useState(''); const [fat, setFat] = useState('');
  const choose = async (camera: boolean) => {
    const permission = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('Permission needed', camera ? 'Allow camera access to take a meal photo, or choose one from your library.' : 'Allow photo library access to select a meal photo.'); return; }
    const result = camera ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], base64: true, quality: .65 }) : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: .65 });
    if (!result.canceled && result.assets[0]) { const asset = result.assets[0]; setUri(asset.uri); setBase64(asset.base64 || ''); setIdentified(false); }
  };
  const analyze = async () => {
    if (!apiKey) { Alert.alert('Gemini key needed', 'Add your Gemini API key in Settings to analyze a meal photo.', [{ text: 'Settings', onPress: () => router.push('/settings') }, { text: 'Cancel' }]); return; }
    if (!base64) { Alert.alert('Photo unavailable', 'Choose another photo and try again.'); return; }
    setBusy(true); try { const result = await analyzeMealPhoto(apiKey, base64); setName(String(result.name || 'Meal')); setPortion(String(result.portion || '1 serving, estimated')); setCalories(String(Number(result.calories) || 0)); setProtein(String(Number(result.protein) || 0)); setCarbs(String(Number(result.carbs) || 0)); setFat(String(Number(result.fat) || 0)); setIdentified(true); }
    catch (error) { const message = error instanceof TypeError ? 'A network connection is needed to analyze this photo.' : error instanceof Error ? error.message : 'Try again when you are connected.'; Alert.alert('Could not analyze photo', message); } finally { setBusy(false); }
  };
  const save = async () => { if (!name.trim() || !Number.isFinite(Number(calories))) { Alert.alert('Review the meal', 'Add a meal name and calorie estimate before saving.'); return; } await saveFoodLog({ id: `${Date.now()}`, date: localDateKey(), name: name.trim(), portion: portion.trim(), calories: Number(calories) || 0, protein: Number(protein) || 0, carbs: Number(carbs) || 0, fat: Number(fat) || 0, photoUri: uri }); router.back(); };
  return <Page><Heading eyebrow="Food diary" title="Log a meal" subtitle="Use a photo for a starting estimate, then review every detail." />
    {!uri ? <Card style={{ gap: 12 }}><Text style={{ color: C.ink, fontSize: 15, fontWeight: '700' }}>Add a meal photo</Text><Button title="Take a photo" onPress={() => void choose(true)} /><Button title="Choose from photos" secondary onPress={() => void choose(false)} /></Card> : <Card style={{ gap: 13 }}><Image source={{ uri }} style={{ width: '100%', height: 230, borderRadius: 18 }} resizeMode="cover" /><Button title={busy ? 'Estimating meal…' : identified ? 'Analyze photo again' : 'Estimate with Gemini'} onPress={() => void analyze()} disabled={busy} />{!identified ? <Button title="Choose another photo" secondary onPress={() => void choose(false)} /> : null}</Card>}
    {identified ? <Card style={{ gap: 13 }}><Text style={{ color: C.green, fontSize: 12, fontWeight: '800' }}>ESTIMATES · EDIT BEFORE SAVING</Text><Field label="Dish name" value={name} onChangeText={setName} /><Field label="Estimated portion" value={portion} onChangeText={setPortion} /><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Field label="Calories" value={calories} onChangeText={setCalories} keyboardType="decimal-pad" /></View><View style={{ flex: 1 }}><Field label="Protein (g)" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" /></View></View><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Field label="Carbs (g)" value={carbs} onChangeText={setCarbs} keyboardType="decimal-pad" /></View><View style={{ flex: 1 }}><Field label="Fat (g)" value={fat} onChangeText={setFat} keyboardType="decimal-pad" /></View></View><Text style={{ color: C.muted, fontSize: 11, lineHeight: 16 }}>These are approximate visual estimates. Photos remain on this device; the selected image is sent to Google’s Gemini API for analysis.</Text><Button title="Save to today’s food log" onPress={() => void save()} /></Card> : null}
  </Page>;
}
