import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useAppStore } from '../../src/store';
import { C } from '../../src/theme';
import { localDateKey } from '../../src/dates';
import { Card, Heading, Page, Row, Tag } from '../../src/ui';

export default function HomeScreen() {
  const { active, apiKey, displayName, foodLog, calorieTarget } = useAppStore();
  const today = localDateKey(); const logged = foodLog.filter(item => item.date === today); const loggedCalories = logged.reduce((sum, item) => sum + item.calories, 0);
  return <Page>
    <Heading eyebrow="Nourish AI · Meal planning" title={displayName ? `Welcome, ${displayName}` : 'Eat well, feel well.'} subtitle="Thoughtful meal ideas for the way you live." right={<Pressable onPress={() => router.push('/settings')} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink, fontSize: 19 }}>⚙</Text></Pressable>} />
    <Card blur style={{ backgroundColor: C.heroBg + 'D9', padding: 22, minHeight: 208, overflow: 'hidden', borderColor: C.heroBg }}>
      <Text style={{ color: C.heroSub, fontSize: 11, letterSpacing: 1.4, fontWeight: '800' }}>FLEXIBLE MEAL PLANNING</Text>
      <Text style={{ color: C.heroText, fontSize: 26, lineHeight: 31, fontWeight: '700', letterSpacing: -.6, marginTop: 12, maxWidth: 285 }}>Good food, made to fit your life.</Text>
      <Text style={{ color: C.heroSub, fontSize: 13, lineHeight: 19, marginTop: 8, maxWidth: 285 }}>Explore meals across cuisines, eating styles, goals and budgets.</Text>
      <Pressable onPress={() => router.push('/planner')} style={{ marginTop: 18, backgroundColor: C.lime, alignSelf: 'flex-start', borderRadius: 13, paddingHorizontal: 15, paddingVertical: 11 }}><Text style={{ color: C.ink, fontSize: 13, fontWeight: '800' }}>Create a plan  →</Text></Pressable>
      <View style={{ position: 'absolute', right: -28, bottom: -46, width: 162, height: 162, borderRadius: 90, borderWidth: 1, borderColor: C.heroRing }}><View style={{ margin: 18, width: 124, height: 124, borderRadius: 70, borderWidth: 1, borderColor: C.heroRing }} /></View>
    </Card>
    {!apiKey ? <Pressable onPress={() => router.push('/settings')}><Card style={{ backgroundColor: C.warning, borderColor: C.warningBorder }}><Row><View style={{ flex: 1 }}><Text style={{ color: C.ink, fontSize: 14, fontWeight: '700' }}>Connect your AI key</Text><Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 4 }}>Add a Gemini API key in Settings to generate plans.</Text></View><Text style={{ color: C.green, fontSize: 20 }}>→</Text></Row></Card></Pressable> : null}
    <Card style={{ gap: 12 }}><Row><View><Text style={{ color: C.green, fontSize: 11, letterSpacing: .8, fontWeight: '800' }}>TODAY · FOOD LOG</Text><Text style={{ color: C.ink, fontSize: 20, fontWeight: '800', marginTop: 4 }}>{loggedCalories.toLocaleString()} <Text style={{ fontSize: 12, color: C.muted, fontWeight: '500' }}>/ {calorieTarget.toLocaleString()} kcal</Text></Text></View><Pressable onPress={() => router.push('/photo-log' as never)} style={{ backgroundColor: C.green, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 14 }}><Text style={{ color: C.paper, fontWeight: '800', fontSize: 12 }}>＋ Log meal</Text></Pressable></Row><View style={{ height: 7, borderRadius: 99, backgroundColor: C.line }}><View style={{ height: 7, borderRadius: 99, width: `${Math.min(100, loggedCalories / Math.max(1, calorieTarget) * 100)}%`, backgroundColor: C.green }} /></View><Row><Text style={{ color: C.muted, fontSize: 11 }}>{logged.length ? `${logged.length} meal${logged.length === 1 ? '' : 's'} logged` : 'No meals logged yet'}</Text><Pressable onPress={() => router.push('/progress' as never)}><Text style={{ color: C.green, fontWeight: '700', fontSize: 11 }}>Track progress →</Text></Pressable></Row></Card>
    <Row><Text style={{ color: C.ink, fontSize: 17, fontWeight: '700' }}>Recent plans</Text><Pressable onPress={() => router.push('/plans')}><Text style={{ color: C.green, fontWeight: '700', fontSize: 12 }}>See all</Text></Pressable></Row>
    {active ? <Pressable onPress={() => router.push(`/plan/${active.id}`)}><Card>
      <Row><Tag>{active.days.length} DAYS</Tag><Text style={{ color: C.muted, fontSize: 11 }}>{new Date(active.createdAt).toLocaleDateString()}</Text></Row>
      <Text style={{ color: C.ink, fontSize: 20, fontWeight: '700', marginTop: 14 }}>{active.title}</Text>
      <Text style={{ color: C.muted, fontSize: 13, marginTop: 5 }}>{active.input.diet} · {active.input.cuisine}</Text>
      <View style={{ height: 1, backgroundColor: C.line, marginVertical: 15 }} />
      <Row><Text style={{ color: C.ink, fontSize: 13 }}>{active.input.calories.toLocaleString()} kcal / day</Text><Text style={{ color: C.green, fontWeight: '700' }}>Open plan  →</Text></Row>
    </Card></Pressable> : <Card style={{ alignItems: 'center', paddingVertical: 26 }}><Text style={{ fontSize: 29 }}>🥑</Text><Text style={{ color: C.ink, fontSize: 15, fontWeight: '700', marginTop: 8 }}>A fresh start begins here</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 5, textAlign: 'center' }}>Create a plan tailored to your week.</Text></Card>}
    <Row><Text style={{ color: C.ink, fontSize: 17, fontWeight: '700' }}>Made for real life</Text></Row>
    <Row style={{ alignItems: 'stretch' }}><Card style={{ flex: 1, padding: 14 }}><Text style={{ fontSize: 18 }}>✦</Text><Text style={{ color: C.ink, fontSize: 13, fontWeight: '700', marginTop: 9 }}>Your goals</Text><Text style={{ color: C.muted, fontSize: 11, lineHeight: 16, marginTop: 4 }}>Daily targets that fit your routine.</Text></Card><Card style={{ flex: 1, padding: 14 }}><Text style={{ fontSize: 18 }}>♡</Text><Text style={{ color: C.ink, fontSize: 13, fontWeight: '700', marginTop: 9 }}>Your needs</Text><Text style={{ color: C.muted, fontSize: 11, lineHeight: 16, marginTop: 4 }}>Diet and food avoidances in mind.</Text></Card></Row>
  </Page>;
}
