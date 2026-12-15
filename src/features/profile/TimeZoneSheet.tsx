import { Check } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { deviceTimeZone, timeZoneLabel } from '@/shared/lib/date';
import { useTheme } from '@/shared/theme/useTheme';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Sheet } from '@/shared/ui/Sheet';
import { Text } from '@/shared/ui/Text';

import { TIME_ZONES } from './profile.constant';

/** Lista de zonas: primero la del dispositivo, luego las más comunes. Elegir una guarda al instante. */
export function TimeZoneSheet({ value, error, onSelect, onClose }: { value: string; error: string | null; onSelect: (timeZone: string) => void; onClose: () => void }) {
  const { colors } = useTheme();
  const device = deviceTimeZone();
  const zones = [device, ...TIME_ZONES.filter((zone) => zone !== device)];

  return (
    <Sheet visible onClose={onClose} title="Zona horaria" subtitle="Con ella se calculan tus días y horas.">
      <ScrollView style={styles.list}>
        {zones.map((zone, index) => {
          const selected = zone === value;
          return (
            <Pressable
              key={zone}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onSelect(zone)}
              style={({ pressed }) => [styles.item, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }, pressed && styles.pressed]}
            >
              <Text weight={selected ? 'semibold' : 'regular'} style={styles.label}>
                {zone === device ? `${timeZoneLabel(zone)} (este dispositivo)` : timeZoneLabel(zone)}
              </Text>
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
