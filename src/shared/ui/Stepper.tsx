import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { fonts, fontSize } from '@/shared/theme/typography';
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
  /**
   * Si se pasa, el valor también se puede escribir: el texto se lee con esta función al terminar
   * (salir del campo o "Listo"). Un texto inválido vuelve al valor anterior; uno fuera de rango se ajusta al límite.
   */
  parse?: (text: string) => number | null;
};

/** Valor numérico con botones − / + (accesible como "adjustable") y, opcionalmente, escribible. */
export function Stepper({ value, onChange, min, max, step, format, label, parse }: StepperProps) {
  const { colors } = useTheme();
  // Mientras se escribe, el texto es libre; al terminar se convierte en valor.
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const change = (delta: number) => onChange(clamp(value + delta));

  const commit = () => {
    if (draft === null || !parse) return;
    const parsed = parse(draft);
    if (parsed !== null) onChange(clamp(parsed));
    setDraft(null);
  };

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
      accessible={!parse}
      accessibilityRole={parse ? undefined : 'adjustable'}
      accessibilityLabel={label}
      accessibilityValue={{ text: format(value) }}
      onAccessibilityAction={(event) => change(event.nativeEvent.actionName === 'increment' ? step : -step)}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      style={styles.row}
    >
      {button(-step, Minus, 'Disminuir', value <= min)}
      {parse ? (
        <TextInput
          accessibilityLabel={label}
          value={draft ?? format(value)}
          onChangeText={setDraft}
          onFocus={() => setDraft(format(value))}
          onBlur={commit}
          onSubmitEditing={commit}
          selectTextOnFocus
          keyboardType="numbers-and-punctuation"
          inputMode="numeric"
          returnKeyType="done"
          maxLength={5}
          maxFontSizeMultiplier={1.4}
          style={[
            styles.value,
            styles.input,
            { fontFamily: fonts.bold, fontSize: fontSize.title, color: colors.text, backgroundColor: colors.muted, borderColor: draft === null ? 'transparent' : colors.accent },
          ]}
        />
      ) : (
        <Text size="title" weight="bold" tabular style={styles.value} align="center">{format(value)}</Text>
      )}
      {button(step, Plus, 'Aumentar', value >= max)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  button: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 64 },
  input: { height: 40, borderRadius: 10, borderWidth: 1.5, paddingHorizontal: 8, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
