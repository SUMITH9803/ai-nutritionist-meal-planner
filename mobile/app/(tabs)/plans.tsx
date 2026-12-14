import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useAppStore } from '../../src/store';
import { C } from '../../src/theme';
import { Card, Heading, Page, Row, Tag } from '../../src/ui';

export default function PlansScreen() {
  const { plans, selectPlan, removePlan } = useAppStore();
  return <Page><Heading eyebrow="Your collection" title="Saved plans" subtitle="Your weeks, all in one place." />
    {plans.length ? plans.map(plan => <Card key={plan.id} style={{ gap: 11 }}>
      <Row><Tag>{plan.days.length} DAYS</Tag><Pressable onPress={() => Alert.alert('Remove this plan?', 'This also clears your saved grocery progress.', [{ text: 'Keep plan', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => removePlan(plan.id) }])}><Text style={{ color: C.muted, fontSize: 18 }}>···</Text></Pressable></Row>
      <Pressable onPress={async () => { await selectPlan(plan.id); router.push(`/plan/${plan.id}`); }}><Text style={{ color: C.ink, fontSize: 19, fontWeight: '700' }}>{plan.title}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>{new Date(plan.createdAt).toLocaleDateString()} · {plan.input.diet} · {plan.input.cuisine}</Text><View style={{ height: 1, backgroundColor: C.line, marginVertical: 13 }} /><Row><Text style={{ color: C.ink, fontSize: 12 }}>{plan.input.calories.toLocaleString()} kcal · {plan.input.protein}g protein</Text><Text style={{ color: C.green, fontSize: 13, fontWeight: '700' }}>Open →</Text></Row></Pressable>
    </Card>) : <Card style={{ alignItems: 'center', paddingVertical: 34 }}><Text style={{ fontSize: 32 }}>▤</Text><Text style={{ color: C.ink, fontSize: 16, fontWeight: '700', marginTop: 10 }}>Your library is ready</Text><Text style={{ color: C.muted, textAlign: 'center', marginTop: 5, fontSize: 12 }}>Create a plan and it will be saved here on your device.</Text><Pressable onPress={() => router.push('/planner')}><Text style={{ color: C.green, fontWeight: '700', marginTop: 16 }}>Create a plan →</Text></Pressable></Card>}
  </Page>;
}
