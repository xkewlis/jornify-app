import { useMemo } from 'react';
import { useColorScheme, type ViewStyle } from 'react-native';

import { ThemePreference } from '@/shared/settings/settings.enum';
import { useSettings } from '@/shared/settings/useSettings';

import { ACCENTS, withAccent } from './accents';
import { type Colors, palette } from './colors';

export type Theme = {
  dark: boolean;
  colors: Colors;
  /** Sombra suave de las tarjetas (en oscuro no se usa: se separan por color). */
  shadow: ViewStyle;
};

// boxShadow funciona igual en web, Android e iOS (nueva arquitectura de React Native).
const lightShadow: ViewStyle = { boxShadow: '0 4px 16px rgba(15,15,20,0.06), 0 1px 2px rgba(15,15,20,0.05)' };

/** Tema y color elegidos en los ajustes; en "Automático", el modo claro/oscuro del sistema. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const { theme, accent } = useSettings();
  const dark = theme === ThemePreference.SYSTEM ? system === 'dark' : theme === ThemePreference.DARK;
  const tones = ACCENTS[accent] ?? ACCENTS.CORAL;
  const colors = useMemo(() => withAccent(dark ? palette.dark : palette.light, dark ? tones.dark : tones.light), [dark, tones]);
  return { dark, colors, shadow: dark ? {} : lightShadow };
}
