import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, ReduceMotion } from 'react-native-reanimated';
import { useAppStore } from '../../src/store';
import { C } from '../../src/theme';
import { GlassSurface } from '../../src/ui';

const icons: Record<string, string> = { index: '⌂', planner: '＋', plans: '▤', grocery: '☷', progress: '⌁' };
const titles: Record<string, string> = { index: 'Today', planner: 'Create', plans: 'Plans', grocery: 'Grocery', progress: 'Progress' };
export default function TabLayout() {
  useAppStore();
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false, tabBarActiveTintColor: C.green, tabBarInactiveTintColor: C.muted,
    tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 4 },
    tabBarIcon: ({ color, focused }) => <TabGlyph color={String(color)} focused={focused} symbol={icons[route.name] || '○'} />,
    tabBarBackground: () => <GlassSurface intensity={45} style={{ flex: 1, borderRadius: 28, backgroundColor: C.paper + 'A8', borderColor: '#FFFFFF70' }} />,
    tabBarStyle: { position: 'absolute', left: 16, right: 16, bottom: 10, height: 72, paddingTop: 8, paddingBottom: 5, backgroundColor: 'transparent', borderTopWidth: 0, elevation: 0 },
  })}><Tabs.Screen name="index" options={{ title: titles.index }} /><Tabs.Screen name="planner" options={{ title: titles.planner }} /><Tabs.Screen name="plans" options={{ title: titles.plans }} /><Tabs.Screen name="grocery" options={{ title: titles.grocery }} /><Tabs.Screen name="progress" options={{ title: titles.progress }} /></Tabs>;
}

function TabGlyph({ color, focused, symbol }: { color: string; focused: boolean; symbol: string }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(focused ? 1.13 : 1, { damping: 14, reduceMotion: ReduceMotion.System }) }] }));
  return <Animated.View style={[style, { backgroundColor: focused ? C.greenSoft + 'D9' : 'transparent', borderColor: focused ? '#FFFFFF70' : 'transparent', borderWidth: 1, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 3 }]}><Text style={{ color, fontSize: 21, lineHeight: 24, fontWeight: '600' }}>{symbol}</Text></Animated.View>;
}
