import { CircleAlert } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { Text } from './Text';

export function ErrorText({ message }: { message: string | null | undefined }) {
  const { colors } = useTheme();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: colors.accentSoft }]}>
      <CircleAlert color={colors.accentInk} size={18} />
      <Text size="label" color="accentInk" style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12, alignItems: 'flex-start' },
  text: { flex: 1 },
});
