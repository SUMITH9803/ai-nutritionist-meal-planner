import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { AppStore, useAppStore } from '../src/store';
import { C } from '../src/theme';

export default function RootLayout() {
  return <AppStore><RootNavigator /></AppStore>;
}

function RootNavigator() {
  const { theme } = useAppStore();
  return <><StatusBar style={theme === 'dark' ? 'light' : 'dark'} /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}><Stack.Screen name="(tabs)" /><Stack.Screen name="settings" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} /><Stack.Screen name="nutrition-check" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} /><Stack.Screen name="plan/[id]" options={{ animation: 'slide_from_right' }} /></Stack></>;
}
