import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { addMonths, endOfMonth, eachDay, monthLabel, startOfMonth, weekdayIndex } from '@/shared/lib/date';
import { useTheme } from '@/shared/theme/useTheme';

import { IconButton } from './IconButton';
import { Text } from './Text';

const WEEKDAYS = [
  { key: 'mon', label: 'L' },
  { key: 'tue', label: 'M' },
  { key: 'wed', label: 'M' },
  { key: 'thu', label: 'J' },
  { key: 'fri', label: 'V' },
  { key: 'sat', label: 'S' },
  { key: 'sun', label: 'D' },
];

type CalendarProps = {
  value: string;
  onChange: (date: string) => void;
  today: string;
  /** Último día que se puede elegir (por defecto, hoy). */
  maxDate?: string;
};

/** Mes en cuadrícula (lunes a domingo) para elegir un día. */
export function Calendar({ value, onChange, today, maxDate = today }: CalendarProps) {
  const { colors } = useTheme();
  const [month, setMonth] = useState(() => startOfMonth(value));

  const first = startOfMonth(month);
  // Celdas vacías antes del día 1 y después del último día, para completar semanas de lunes a domingo.
  const lead = weekdayIndex(first);
  const days = eachDay(first, endOfMonth(month));
  const trail = (7 - ((lead + days.length) % 7)) % 7;
  const cells = [
    ...Array.from({ length: lead }, (_, n) => ({ key: `lead-${n}`, date: null })),
    ...days.map((date) => ({ key: date, date })),
    ...Array.from({ length: trail }, (_, n) => ({ key: `trail-${n}`, date: null })),
  ] as { key: string; date: string | null }[];
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <Text size="body" weight="semibold">{monthLabel(month)}</Text>
        <View style={styles.nav}>
          <IconButton icon={ChevronLeft} label="Mes anterior" color="text2" size={20} onPress={() => setMonth(addMonths(month, -1))} />
          <IconButton icon={ChevronRight} label="Mes siguiente" color="text2" size={20} onPress={() => setMonth(addMonths(month, 1))} />
        </View>
      </View>
      <View style={styles.row}>
        {WEEKDAYS.map((day) => (
          <Text key={day.key} size="small" weight="medium" color="text2" align="center" style={styles.cell}>{day.label}</Text>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0]?.key} style={styles.row}>
          {week.map(({ key, date }, index) => {
            if (!date) return <View key={key} style={styles.cell} />;
            const selected = date === value;
            const disabled = date > maxDate;
            const isToday = date === today;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={date}
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => onChange(date)}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.day,
                    selected && { backgroundColor: colors.accent },
                    !selected && isToday && { borderWidth: 1.5, borderColor: colors.accent },
                  ]}
                >
                  <Text
                    size="body"
                    weight={selected || isToday ? 'semibold' : 'regular'}
                    color={selected ? 'onAccent' : isToday ? 'accentInk' : index >= 5 ? 'text2' : 'text'}
                    style={disabled && styles.disabled}
                  >
                    {Number(date.slice(8))}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 4 },
  nav: { flexDirection: 'row' },
  row: { flexDirection: 'row' },
  cell: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.35 },
});
