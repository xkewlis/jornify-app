import { useColorScheme, type ViewStyle } from 'react-native';

import { ThemePreference } from '@/shared/settings/settings.enum';
import { useSettings } from '@/shared/settings/useSettings';

import { type Colors, palette } from './colors';

export type Theme = {
  dark: boolean;
  colors: Colors;
  /** Sombra suave de las tarjetas (en oscuro no se usa: se separan por color). */
  shadow: ViewStyle;
};

// boxShadow funciona igual en web, Android e iOS (nueva arquitectura de React Native).
const lightShadow: ViewStyle = { boxShadow: '0 4px 16px rgba(15,15,20,0.06), 0 1px 2px rgba(15,15,20,0.05)' };

/** Tema elegido en los ajustes; en "Automático", el modo claro/oscuro del sistema. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const { theme } = useSettings();
  const dark = theme === ThemePreference.SYSTEM ? system === 'dark' : theme === ThemePreference.DARK;
  return { dark, colors: dark ? palette.dark : palette.light, shadow: dark ? {} : lightShadow };
}
