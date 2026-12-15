import { Check } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { COUNTRIES } from '@/shared/settings/settings.constant';
import { useTheme } from '@/shared/theme/useTheme';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Sheet } from '@/shared/ui/Sheet';
import { Text } from '@/shared/ui/Text';

/** País de los feriados. Elegir uno guarda al instante. */
export function CountrySheet({ value, error, onSelect, onClose }: { value: string; error: string | null; onSelect: (country: string) => void; onClose: () => void }) {
  const { colors } = useTheme();
  return (
    <Sheet visible onClose={onClose} title="País" subtitle="Sus feriados no cuentan en tu meta y se marcan en el calendario.">
      <ScrollView style={styles.list}>
        {COUNTRIES.map((country, index) => {
          const selected = country.code === value;
          return (
            <Pressable
              key={country.code}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onSelect(country.code)}
              style={({ pressed }) => [styles.item, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }, pressed && styles.pressed]}
            >
              <Text weight={selected ? 'semibold' : 'regular'} style={styles.label}>{country.name}</Text>
              {selected ? <Check color={colors.accentInk} size={18} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <ErrorText message={error} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: { maxHeight: 360 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 8 },
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
});
