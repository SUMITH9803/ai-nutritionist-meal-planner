import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurTargetView, BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, withSpring, ReduceMotion } from 'react-native-reanimated';
import { C } from './theme';

type BlurTargetElement = React.ComponentRef<typeof BlurTargetView>;
const BlurTargetContext = createContext<React.RefObject<BlurTargetElement | null> | null>(null);

export function Page({ children, style }: React.PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const s = styles();
  const blurTarget = useRef<BlurTargetElement | null>(null);
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}><BlurTargetView ref={blurTarget} pointerEvents="none" style={StyleSheet.absoluteFill}><LinearGradient colors={[C.gradient1, C.gradient2, C.gradient3]} style={StyleSheet.absoluteFill} /><View style={[s.blob, { backgroundColor: C.green + '12', top: 40, right: -70 }]} /><View style={[s.blob, { backgroundColor: C.orange + '12', bottom: 80, left: -90 }]} /></BlurTargetView><BlurTargetContext.Provider value={blurTarget}><ScrollView contentContainerStyle={[s.page, style]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">{children}</ScrollView></BlurTargetContext.Provider></SafeAreaView>;
}
export function Heading({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: React.ReactNode }) {
  const s = styles();
  return <View style={s.heading}><View style={{ flex: 1 }}>{eyebrow ? <Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}<Text style={s.title}>{title}</Text>{subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}</View>{right}</View>;
}
export function GlassSurface({ children, style, intensity = 35, blur = true }: React.PropsWithChildren<{ style?: StyleProp<ViewStyle>; intensity?: number; blur?: boolean }>) {
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const blurTarget = useContext(BlurTargetContext);
  useEffect(() => { let live = true; AccessibilityInfo.isReduceTransparencyEnabled?.().then(value => { if (live) setReduceTransparency(value); }).catch(() => undefined); const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency); return () => { live = false; sub.remove(); }; }, []);
  const surfaceStyle = [styles().glass, style];
  const androidBlur = Platform.OS === 'android' && Number(Platform.Version) >= 31 && blurTarget !== null;
  return <View style={surfaceStyle}>{blur && !reduceTransparency && (Platform.OS === 'ios' || androidBlur) ? <BlurView tint={C.glassTint === 'dark' ? 'dark' : 'light'} intensity={intensity} style={StyleSheet.absoluteFill} blurTarget={Platform.OS === 'android' ? blurTarget || undefined : undefined} blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined} /> : null}<LinearGradient pointerEvents="none" colors={['#FFFFFFA8', '#FFFFFF00']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles().specular} />{children}</View>;
}
export function Card({ children, style, blur = false }: React.PropsWithChildren<{ style?: StyleProp<ViewStyle>; blur?: boolean }>) { return <GlassSurface blur={blur} style={[styles().card, style]}>{children}</GlassSurface>; }
export function Label({ children }: React.PropsWithChildren) { return <Text style={styles().label}>{children}</Text>; }
export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  const s = styles();
  return <View style={{ gap: 7 }}><Label>{label}</Label><TextInput {...props} placeholderTextColor={C.muted} style={[s.input, props.style as any]} />{hint ? <Text style={s.hint}>{hint}</Text> : null}</View>;
}
export function Pill({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const s = styles();
  return <Pressable onPress={() => { void Haptics.selectionAsync(); onPress(); }} style={({ pressed }) => [s.pill, selected && s.pillActive, pressed && { transform: [{ scale: .97 }] }]}><Text style={[s.pillText, selected && { color: C.paper }]}>{label}</Text></Pressable>;
}
export function Button({ title, onPress, secondary, disabled, icon }: { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean; icon?: string }) {
  const s = styles();
  const [pressed, setPressed] = useState(false); const animated = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(pressed ? .97 : 1, { damping: 14, reduceMotion: ReduceMotion.System }) }] }));
  return <Animated.View style={animated}><Pressable disabled={disabled} onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }} onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)} style={[s.button, secondary && s.buttonSecondary, disabled && { opacity: .45 }]}><Text style={[s.buttonText, secondary && { color: C.green }]}>{icon ? `${icon}  ` : ''}{title}</Text></Pressable></Animated.View>;
}
export function Row({ children, style }: React.PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) { return <View style={[styles().row, style]}>{children}</View>; }
export function Tag({ children }: React.PropsWithChildren) { const s = styles(); return <View style={s.tag}><Text style={s.tagText}>{children}</Text></View>; }
export function MacroBreakdown({ protein, carbs, fat, caption = 'Macro balance' }: { protein: number; carbs: number; fat: number; caption?: string }) {
  const values = [protein * 4, carbs * 4, fat * 9]; const total = values.reduce((a, b) => a + b, 0) || 1;
  const entries = [{ label: 'Protein', grams: protein, color: C.green }, { label: 'Carbs', grams: carbs, color: C.orange }, { label: 'Fat', grams: fat, color: C.muted }];
  return <View style={{ gap: 12 }}><Text style={{ color: C.label, fontSize: 11, fontWeight: '800', letterSpacing: .6 }}>{caption.toUpperCase()}</Text>
    <View style={{ flexDirection: 'row', height: 8, borderRadius: 6, overflow: 'hidden', backgroundColor: C.line }}>{entries.map((entry, i) => <View key={entry.label} style={{ width: `${values[i] / total * 100}%`, height: 8, backgroundColor: entry.color }} />)}</View>
    <View style={{ flexDirection: 'row', gap: 5 }}>{entries.map((entry, i) => <View key={entry.label} style={{ flex: 1, backgroundColor: C.input, borderRadius: 12, padding: 10 }}><Text style={{ color: C.muted, fontSize: 10 }}>{entry.label}</Text><Text style={{ color: C.ink, fontSize: 15, fontWeight: '800', marginTop: 3 }}>{entry.grams} g</Text><Text style={{ color: C.muted, fontSize: 10, marginTop: 2 }}>{Math.round(values[i] / total * 100)}% energy</Text></View>)}</View>
  </View>;
}

function styles() { return StyleSheet.create({
  page: { paddingHorizontal: 21, paddingTop: 22, paddingBottom: 112, gap: 18 },
  blob: { position: 'absolute', width: 220, height: 220, borderRadius: 120 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 8 },
  eyebrow: { color: C.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.65, marginBottom: 7 },
  title: { color: C.ink, fontSize: 29, letterSpacing: -1.1, fontWeight: '700', fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) },
  subtitle: { color: C.muted, marginTop: 5, fontSize: 14, lineHeight: 20, fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) },
  card: { backgroundColor: C.paper + 'C9', borderRadius: 26, padding: 17, borderWidth: 1, borderColor: C.border + 'D9' },
  glass: { overflow: 'hidden', borderRadius: 26, borderWidth: 1, borderColor: '#FFFFFF70', shadowColor: C.shadow, shadowOffset: { width: 0, height: 8 }, shadowOpacity: .09, shadowRadius: 18, elevation: 3 },
  specular: { position: 'absolute', zIndex: 2, top: 0, left: 14, right: 14, height: 1, backgroundColor: '#FFFFFFAA' },
  label: { color: C.label, fontSize: 12, fontWeight: '700', letterSpacing: .15, fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }) },
  hint: { color: C.muted, fontSize: 11, lineHeight: 16, fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) },
  input: { backgroundColor: C.input, borderWidth: 1, borderColor: C.line, color: C.ink, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) },
  pill: { backgroundColor: C.paper + 'B8', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: C.line },
  pillActive: { backgroundColor: C.green, borderColor: C.green }, pillText: { color: C.label, fontSize: 12, fontWeight: '700', fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }) },
  button: { minHeight: 53, paddingHorizontal: 18, borderRadius: 21, backgroundColor: C.green, borderWidth: 1, borderColor: '#FFFFFF58', shadowColor: C.shadow, shadowOffset: { width: 0, height: 5 }, shadowOpacity: .12, shadowRadius: 11, elevation: 2, justifyContent: 'center', alignItems: 'center' },
  buttonSecondary: { backgroundColor: C.greenSoft }, buttonText: { color: C.paper, fontSize: 15, fontWeight: '700', letterSpacing: .1, fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }) },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  tag: { backgroundColor: C.greenSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 }, tagText: { color: C.green, fontSize: 11, fontWeight: '700' },
}); }
