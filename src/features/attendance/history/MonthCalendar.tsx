import { Pressable, StyleSheet, View } from 'react-native';

import { eachDay, endOfMonth, weekdayIndex } from '@/shared/lib/date';
import { useTheme } from '@/shared/theme/useTheme';
import { Text } from '@/shared/ui/Text';

import type { DaySummary } from '../services/workday';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** "8h", "7h30": cabe en una celda del calendario. */
const compactHours = (minutes: number): string => {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, '0')}`;
};

type MonthCalendarProps = {
  /** Primer día del mes ("YYYY-MM-01"). */
  month: string;
  today: string;
  summaries: ReadonlyMap<string, DaySummary>;
  holidays: ReadonlyMap<string, string>;
  goalMinutes: number;
  onSelect: (date: string) => void;
};

/**
 * Mes en cuadrícula (lunes a domingo) con las horas de cada día y los feriados.
 * Las horas van en el color de la app si llegaron a la meta, en gris si no.
 */
export function MonthCalendar({ month, today, summaries, holidays, goalMinutes, onSelect }: MonthCalendarProps) {
  const { colors } = useTheme();
  const lead = weekdayIndex(month);
  const days = eachDay(month, endOfMonth(month));
  const trail = (7 - ((lead + days.length) % 7)) % 7;
  const cells: { key: string; date: string | null }[] = [
    ...Array.from({ length: lead }, (_, n) => ({ key: `lead-${n}`, date: null })),
    ...days.map((date) => ({ key: date, date })),
    ...Array.from({ length: trail }, (_, n) => ({ key: `trail-${n}`, date: null })),
  ];
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));

  return (
    <View style={styles.calendar}>
      <View style={styles.row}>
        {WEEKDAYS.map((label, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: los días de la semana son fijos y tienen letras repetidas.
          <Text key={index} size="small" weight="medium" color="text2" align="center" style={styles.cell}>{label}</Text>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0]?.key} style={styles.row}>
          {week.map(({ key, date }, index) => {
            if (!date) return <View key={key} style={styles.cell} />;
            const summary = summaries.get(date);
            const minutes = summary?.totalMinutes ?? 0;
            const holiday = holidays.get(date);
            const weekend = index >= 5;
            const isToday = date === today;
            const label = [date, holiday ? `feriado: ${holiday}` : null, minutes > 0 ? `${compactHours(minutes)} trabajadas` : null].filter(Boolean).join(', ');
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={label}
                disabled={!summary}
                onPress={() => onSelect(date)}
                style={({ pressed }) => [styles.cell, styles.day, pressed && styles.pressed]}
              >
                <View
                  style={[
                    styles.number,
                    holiday && { backgroundColor: colors.muted },
                    isToday && { borderWidth: 1.5, borderColor: colors.accent },
                  ]}
                >
                  <Text size="label" weight={isToday ? 'semibold' : 'regular'} color={isToday ? 'accentInk' : weekend || holiday ? 'text2' : 'text'}>
                    {Number(date.slice(8))}
                  </Text>
                </View>
                {minutes > 0 ? (
                  <Text size={11} weight="semibold" tabular color={minutes >= goalMinutes ? 'accentInk' : 'text2'}>{compactHours(minutes)}</Text>
                ) : holiday ? (
                  <View style={[styles.dot, { backgroundColor: colors.lunch }]} />
                ) : (
                  <View style={styles.dotSpace} />
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: 4 },
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center' },
  day: { height: 52, gap: 2, paddingTop: 2 },
  number: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 4 },
  dotSpace: { height: 9 },
  pressed: { opacity: 0.6 },
});
