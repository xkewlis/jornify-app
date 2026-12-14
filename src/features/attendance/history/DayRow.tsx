import { Link } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { clockOf, shortWeekday } from '@/shared/lib/date';
import { formatDuration } from '@/shared/lib/duration';
import { useTheme } from '@/shared/theme/useTheme';
import { Text } from '@/shared/ui/Text';

import { DayBar } from '../components/DayBar';
import { KindIcon } from '../components/KindIcon';
import { MANUAL_ENTRY_LABEL } from '../attendance.constant';
import type { Day } from '../attendance.schema';
import { type DaySummary, fullDayEntry } from '../services/workday';

/** Un día del historial: fecha, rango o tipo, barra del día y total. Abre el detalle. */
export function DayRow({ day, summary, isToday, divider }: { day: Day; summary: DaySummary; isToday: boolean; divider: boolean }) {
  const { colors } = useTheme();
  const entry = fullDayEntry(day);
  const range = summary.firstIn
    ? `${clockOf(summary.firstIn)} – ${summary.lastOut ? clockOf(summary.lastOut) : isToday ? 'en curso' : '…'}`
    : entry ? MANUAL_ENTRY_LABEL[entry.type] : 'Registro manual';

  return (
    <Link href={{ pathname: '/history/[date]', params: { date: day.date } }} asChild>
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [styles.row, divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }, pressed && styles.pressed]}
      >
        <View style={styles.date}>
          <Text size="small" color={isToday ? 'accentInk' : 'text2'}>{shortWeekday(day.date)}</Text>
          <Text size="title" weight="bold" tabular color={isToday ? 'accentInk' : 'text'}>{day.date.slice(8)}</Text>
        </View>
        <View style={styles.body}>
          <View style={styles.line}>
            {entry ? <KindIcon kind={entry.type} size={16} /> : null}
            <Text weight="medium" tabular numberOfLines={1}>{isToday && summary.firstIn ? `Hoy · ${range}` : range}</Text>
            {summary.edited ? <Text size="small" color="lunch">editada</Text> : null}
          </View>
          {summary.segments.length > 0 ? <DayBar date={day.date} segments={summary.segments} height={6} /> : null}
        </View>
        <Text weight="semibold" tabular>{formatDuration(summary.totalMinutes)}</Text>
        <ChevronRight color={colors.text2} size={18} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.6 },
  date: { width: 36, alignItems: 'center' },
  body: { flex: 1, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
