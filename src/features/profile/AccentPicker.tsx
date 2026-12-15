import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AccentColor } from '@/shared/settings/settings.enum';
import { ACCENTS } from '@/shared/theme/accents';
import { useTheme } from '@/shared/theme/useTheme';

/** Muestras del color de acento en el modo actual (claro u oscuro). Tocar una la aplica al instante. */
export function AccentPicker({ value, onChange }: { value: AccentColor; onChange: (accent: AccentColor) => void }) {
  const { dark } = useTheme();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Color de la app">
      {Object.values(AccentColor).map((accent) => {
        const tone = dark ? ACCENTS[accent].dark : ACCENTS[accent].light;
        const selected = accent === value;
        return (
          <Pressable
            key={accent}
            accessibilityRole="radio"
            accessibilityLabel={ACCENTS[accent].label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(accent)}
            hitSlop={4}
            style={[styles.ring, { borderColor: selected ? tone.accent : 'transparent' }]}
          >
            <View style={[styles.swatch, { backgroundColor: tone.accent }]}>
              {selected ? <Check color={tone.onAccent} size={16} strokeWidth={3} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  ring: { padding: 2, borderRadius: 20, borderWidth: 2 },
  swatch: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
