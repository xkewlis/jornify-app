import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

export function Card({ style, ...props }: ViewProps) {
  const { colors, shadow } = useTheme();
  return <View {...props} style={[styles.card, { backgroundColor: colors.surface }, shadow, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, gap: 12 },
});
