import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';
import { Text } from '@/shared/ui/Text';

/** Fila de ajuste: etiqueta, valor actual y, al tocarla, su editor. */
export function SettingRow({ label, value, onPress, divider }: { label: string; value: string; onPress: () => void; divider: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}. Cambiar`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
      <Text color="text2">{value}</Text>
      <ChevronRight color={colors.text2} size={16} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
});
