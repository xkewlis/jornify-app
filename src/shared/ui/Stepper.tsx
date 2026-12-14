import { Minus, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { Text } from './Text';

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  label: string;
};

/** Valor numérico con botones − / + (accesible como "adjustable"). */
export function Stepper({ value, onChange, min, max, step, format, label }: StepperProps) {
  const { colors } = useTheme();
  const change = (delta: number) => onChange(Math.min(max, Math.max(min, value + delta)));
  const button = (delta: number, Icon: typeof Plus, name: string, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name} ${label}`}
      disabled={disabled}
      onPress={() => change(delta)}
      style={({ pressed }) => [styles.button, { backgroundColor: colors.muted, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}
    >
      <Icon color={colors.text} size={18} />
    </Pressable>
  );

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: format(value) }}
      onAccessibilityAction={(event) => change(event.nativeEvent.actionName === 'increment' ? step : -step)}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      style={styles.row}
    >
      {button(-step, Minus, 'Disminuir', value <= min)}
      <Text size="title" weight="bold" tabular style={styles.value} align="center">{format(value)}</Text>
      {button(step, Plus, 'Aumentar', value >= max)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  button: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 64 },
});
