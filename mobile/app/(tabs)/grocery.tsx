import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatMoney, planCost, planCurrency } from '../../src/data';
import { useAppStore } from '../../src/store';
import { C } from '../../src/theme';
import { Card, Heading, Page, Row } from '../../src/ui';

export default function GroceryScreen() {
  const { active, checked, toggleItem } = useAppStore();
  const items = active?.grocery || []; const categories = [...new Set(items.map(item => item.nonVeg ? 'Non-vegetarian' : item.category))];
  return <Page><Heading eyebrow="Ready when you are" title="Shopping list" subtitle={active ? `Ingredients for ${active.title}` : 'All the ingredients, gathered in one place.'} />
    {!active ? <Card style={{ alignItems: 'center', padding: 26 }}><Text style={{ fontSize: 30 }}>☷</Text><Text style={{ color: C.ink, fontSize: 15, fontWeight: '700', marginTop: 9 }}>Your list will live here</Text><Text style={{ color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, marginTop: 5 }}>Create a meal plan and your shopping list will be ready to check off.</Text></Card> : <>
      <Card style={{ backgroundColor: C.heroBg, borderColor: C.heroBg }}><Row><View><Text style={{ color: C.heroSub, fontSize: 11, fontWeight: '700' }}>SHOPPING PROGRESS</Text><Text style={{ color: C.heroText, fontWeight: '700', fontSize: 19, marginTop: 6 }}>{checked.length} of {items.length} items</Text></View><Text style={{ color: C.lime, fontSize: 27, fontWeight: '700' }}>{items.length ? Math.round(checked.length / items.length * 100) : 0}%</Text></Row><View style={{ height: 5, borderRadius: 5, backgroundColor: C.progressTrack, marginTop: 16 }}><View style={{ width: `${items.length ? Math.min(100, checked.length / items.length * 100) : 0}%`, height: 5, borderRadius: 5, backgroundColor: C.lime }} /></View></Card>
      {!items.length ? <Card><Text style={{ color: C.muted }}>No shopping items were returned for this plan.</Text></Card> : categories.map(category => { const grouped = items.filter(item => (item.nonVeg ? 'Non-vegetarian' : item.category) === category); return <View key={category} style={{ gap: 9 }}><Text style={{ color: C.ink, fontWeight: '800', fontSize: 12, letterSpacing: .8 }}>{category.toUpperCase()}</Text><Card style={{ paddingVertical: 4 }}>{grouped.map((item, index) => { const done = checked.includes(item.name); return <Pressable key={`${item.name}-${index}`} onPress={() => toggleItem(item.name)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: index === grouped.length - 1 ? 0 : 1, borderBottomColor: C.line, gap: 12 }}><View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: done ? C.green : C.line, backgroundColor: done ? C.green : C.paper, alignItems: 'center', justifyContent: 'center' }}>{done ? <Text style={{ color: C.paper, fontSize: 13, fontWeight: '900' }}>✓</Text> : null}</View><Text style={{ flex: 1, color: done ? C.muted : C.ink, textDecorationLine: done ? 'line-through' : 'none', fontSize: 14 }}>{item.name}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{item.quantity}</Text></Pressable>; })}</Card></View>; })}
      <Text style={{ color: C.muted, fontSize: 11, textAlign: 'center' }}>Estimated total: {formatMoney(planCost(active), planCurrency(active))} · Prices vary by region and store.</Text>
    </>}
  </Page>;
}
