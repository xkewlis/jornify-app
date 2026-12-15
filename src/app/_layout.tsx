import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { queryClient } from '@/shared/api/queryClient';
import { setTimeZone } from '@/shared/lib/date';
import { SessionProvider, useSession } from '@/shared/session/SessionProvider';
import { useSettings, useSettingsQuery } from '@/shared/settings/useSettings';
import { fontAssets } from '@/shared/theme/typography';
import { useTheme } from '@/shared/theme/useTheme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <RootNavigator />
        </SessionProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { dark, colors } = useTheme();
  const { user, initializing } = useSession();
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // Con sesión, se esperan los ajustes (zona horaria, tema) para no pintar con los de por defecto y saltar después.
  const settingsQuery = useSettingsQuery();
  const { timezone } = useSettings();
  const ready = (fontsLoaded || !!fontError) && !initializing && !settingsQuery.isLoading;

  // Las fechas se calculan en la zona del usuario. Es idempotente, así que basta con fijarla al renderizar.
  setTimeZone(timezone);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.bg);
  }, [colors.bg]);

  if (!ready) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: colors.bg, card: colors.surface, text: colors.text, border: colors.line, primary: colors.accent } }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {/* Si cambia la zona horaria se remonta la navegación: ninguna pantalla queda con fechas de la zona anterior. */}
      <Stack key={timezone} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
