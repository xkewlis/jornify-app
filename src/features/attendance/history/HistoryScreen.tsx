import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useNow } from '@/shared/hooks/useNow';
import { addDays, addMonths, endOfMonth, monthLabel, shortDate, startOfMonth, startOfWeek, today } from '@/shared/lib/date';
import { formatDuration } from '@/shared/lib/duration';
import { Card } from '@/shared/ui/Card';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { StateView } from '@/shared/ui/StateView';
import { Text } from '@/shared/ui/Text';

import { Tile } from '../components/Tile';
import { ManualEntrySheet } from '../manualEntry/ManualEntrySheet';
import { summarizeDay } from '../services/workday';
import { useRangeQuery } from '../useRangeQuery';
import { useWorkdayRules } from '../useWorkdayRules';

import { DayRow } from './DayRow';

export function HistoryScreen() {
  const date = today();
  const [month, setMonth] = useState(() => startOfMonth(date));
  const [adding, setAdding] = useState(false);
  const isCurrentMonth = month === startOfMonth(date);
  const to = isCurrentMonth ? date : endOfMonth(month);
  const range = useRangeQuery(month, to);
  const rules = useWorkdayRules();
  const now = useNow(isCurrentMonth, 60_000);

  const days = [...(range.data?.days ?? [])].reverse();
  const summaries = new Map(days.map((day) => [day.date, summarizeDay(day, now, rules)]));
  const totalMinutes = [...summaries.values()].reduce((sum, summary) => sum + summary.totalMinutes, 0);
  const edited = days.reduce((sum, day) => sum + day.punches.filter((punch) => punch.originalPunchedAt).length, 0);

  // Semanas de lunes a domingo, de la más reciente a la más antigua.
  const weeks = new Map<string, typeof days>();
  for (const day of days) {
    const key = startOfWeek(day.date);
    weeks.set(key, [...(weeks.get(key) ?? []), day]);
  }
  const currentWeek = startOfWeek(date);

  return (
    <Screen
      header={<ScreenHeader title="Fichajes" trailing={<IconButton icon={Plus} label="Registro manual" tone="accent" onPress={() => setAdding(true)} />} />}
      refreshing={range.isRefetching}
      onRefresh={() => range.refetch()}
    >
      <View style={styles.month}>
        <IconButton icon={ChevronLeft} label="Mes anterior" onPress={() => setMonth(addMonths(month, -1))} />
        <Text size="title" weight="semibold">{monthLabel(month)}</Text>
        <IconButton icon={ChevronRight} label="Mes siguiente" onPress={() => !isCurrentMonth && setMonth(addMonths(month, 1))} color={isCurrentMonth ? 'line' : 'text'} />
      </View>

      <View style={styles.tiles}>
        <Tile label="Días" value={String(days.length)} />
        <Tile label="Horas" value={formatDuration(totalMinutes)} />
        <Tile label="Editadas" value={String(edited)} />
      </View>

      {!range.data ? (
        <StateView loading={range.isPending} error={range.error} onRetry={() => range.refetch()} />
      ) : days.length === 0 ? (
        <StateView empty="No hay registros en este mes." />
      ) : (
        [...weeks.entries()].map(([weekStart, weekDays]) => {
          const weekMinutes = weekDays.reduce((sum, day) => sum + (summaries.get(day.date)?.totalMinutes ?? 0), 0);
          const title = weekStart === currentWeek ? 'Esta semana' : `${shortDate(weekStart)} – ${shortDate(addDays(weekStart, 6))} · ${formatDuration(weekMinutes)}`;
          return (
            <View key={weekStart} style={styles.group}>
              <Text size="label" weight="medium" color="text2">{title}</Text>
              <Card style={styles.card}>
                {weekDays.map((day, index) => {
                  const summary = summaries.get(day.date);
                  return summary ? <DayRow key={day.date} day={day} summary={summary} isToday={day.date === date} divider={index > 0} /> : null;
                })}
              </Card>
            </View>
          );
        })
      )}

      <ManualEntrySheet visible={adding} onClose={() => setAdding(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tiles: { flexDirection: 'row', gap: 10 },
  group: { gap: 8 },
  card: { paddingVertical: 4, gap: 0 },
});
