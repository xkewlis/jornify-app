import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';

import type { Colors } from '@/shared/theme/colors';
import { type FontWeight, fonts, fontSize } from '@/shared/theme/typography';
import { useTheme } from '@/shared/theme/useTheme';

export type TextProps = RNTextProps & {
  size?: keyof typeof fontSize | number;
  weight?: FontWeight;
  color?: keyof Colors;
  align?: 'left' | 'center' | 'right';
  /** Números de ancho fijo para horas y contadores. */
  tabular?: boolean;
};

export function Text({ size = 'body', weight = 'regular', color = 'text', align, tabular, style, ...props }: TextProps) {
  const { colors } = useTheme();
  const value = typeof size === 'number' ? size : fontSize[size];
  return (
    <RNText
      {...props}
      maxFontSizeMultiplier={1.4}
      style={[
        styles.base,
        { fontFamily: fonts[weight], fontSize: value, lineHeight: Math.round(value * 1.3), color: colors[color], textAlign: align },
        tabular && styles.tabular,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { includeFontPadding: false },
  tabular: { fontVariant: ['tabular-nums'] },
});
