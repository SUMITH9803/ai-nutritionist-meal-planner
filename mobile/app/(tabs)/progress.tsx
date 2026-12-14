import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useAppStore } from '../../src/store';
import { C } from '../../src/theme';
import { Button, Card, Field, Heading, Page, Row } from '../../src/ui';

const mondayKey = (date: Date) => { const d = new Date(date); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
export default function ProgressScreen() {
  const { weights, saveWeight, bodyProfile, calorieTarget, proteinTarget, setTargets } = useAppStore();
  const [weight, setWeight] = useState(''); const [width, setWidth] = useState(320); const [dismissed, setDismissed] = useState(false);
  const points = useMemo(() => weights.slice(-8), [weights]); const latest = points.at(-1); const goal = bodyProfile.goal;
  const threeWeeksAgo = points.length >= 4 ? points[points.length - 4] : undefined; const elapsedDays = threeWeeksAgo && latest ? (new Date(latest.date).getTime() - new Date(threeWeeksAgo.date).getTime()) / 86400000 : 0;
  const stalled = Boolean(threeWeeksAgo && latest && elapsedDays >= 14 && elapsedDays <= 28 && ((goal === 'lose' && latest.weightKg >= threeWeeksAgo.weightKg - .2) || (goal === 'gain' && latest.weightKg <= threeWeeksAgo.weightKg + .2)));
  const values = points.map(item => item.weightKg); const smoothed = values.map((value, index) => { const before = values[Math.max(0, index - 1)]; const after = values[Math.min(values.length - 1, index + 1)]; return (before + 2 * value + after) / 4; });
  const margin = smoothed.length ? Math.max(.5, (Math.max(...smoothed) - Math.min(...smoothed)) * .2) : 1; const min = (smoothed.length ? Math.min(...smoothed) : 0) - margin, max = (smoothed.length ? Math.max(...smoothed) : 1) + margin, span = Math.max(.5, max - min); const xPad = 14, yPad = 14, chartHeight = 130;
  const coords = smoothed.map((value, index) => ({ x: xPad + index * (width - xPad * 2) / Math.max(1, smoothed.length - 1), y: chartHeight - yPad - ((value - min) / span) * (chartHeight - yPad * 2) }));
  const path = coords.map((point, i) => { if (!i) return `M ${point.x} ${point.y}`; const prev = coords[i - 1]; const mid = (point.x + prev.x) / 2; return `Q ${prev.x} ${prev.y} ${mid} ${(prev.y + point.y) / 2} T ${point.x} ${point.y}`; }).join(' ');
  const log = async () => { const parsed = Number(weight); if (!(parsed > 0 && parsed < 500)) return Alert.alert('Check your weight', 'Enter a weight between 1 and 500 kg.'); await saveWeight({ id: mondayKey(new Date()), date: mondayKey(new Date()), weightKg: parsed }); setWeight(''); };
  const adjust = async () => { await setTargets(Math.max(1000, calorieTarget + (goal === 'gain' ? 100 : -100)), proteinTarget); setDismissed(true); };
  return <Page><Heading eyebrow="Your wellness" title="Progress" subtitle="A gentle weekly view. Trends can fluctuate from week to week." />
    <Card style={{ gap: 12 }}><Text style={{ color: C.ink, fontSize: 16, fontWeight: '800' }}>Weekly weight</Text><Field label="This week’s weight (kg)" value={weight || (weights.find(item => item.date === mondayKey(new Date()))?.weightKg.toString() || '')} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="e.g. 68.4" hint="One entry per week. Saving again edits this week’s value." /><Button title="Save this week’s weight" onPress={() => void log()} />
      {points.length ? <><View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ width: '100%', height: 145, marginTop: 8 }}><Svg width="100%" height="140" viewBox={`0 0 ${width} ${chartHeight}`}><Path d={path} fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round" />{coords.map((point, i) => <Circle key={i} cx={point.x} cy={point.y} r="4" fill={C.paper} stroke={C.green} strokeWidth="2" />)}</Svg></View><Row>{points.map(item => <Text key={item.id} style={{ color: C.muted, fontSize: 9, flex: 1, textAlign: 'center' }}>{new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>)}</Row><Text style={{ color: C.green, fontSize: 13, fontWeight: '800' }}>{latest?.weightKg.toFixed(1)} kg latest</Text></> : <Text style={{ color: C.muted, fontSize: 12 }}>Your trend chart will appear after you log a weekly weight.</Text>}
    </Card>
    {stalled && !dismissed ? <Card style={{ gap: 10, backgroundColor: C.warning, borderColor: C.warningBorder }}><Text style={{ color: C.warningText, fontSize: 15, fontWeight: '800' }}>A gentle check-in</Text><Text style={{ color: C.warningText, fontSize: 12, lineHeight: 18 }}>Your recent trend looks steady for a few weeks. If it feels right, you could adjust your daily calorie target by 100 kcal. Your target will not change unless you choose to accept.</Text><Row><Button title="Adjust target by 100 kcal" onPress={() => void adjust()} /><Pressable onPress={() => setDismissed(true)}><Text style={{ color: C.warningText, fontWeight: '700' }}>Dismiss</Text></Pressable></Row></Card> : null}
    <Card><Text style={{ color: C.ink, fontWeight: '800' }}>Your current targets</Text><Text style={{ color: C.muted, marginTop: 7, fontSize: 13 }}>{calorieTarget.toLocaleString()} kcal · {proteinTarget} g protein per day</Text></Card>
  </Page>;
}
