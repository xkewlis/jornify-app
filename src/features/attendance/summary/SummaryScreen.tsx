import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useNow } from '@/shared/hooks/useNow';
import { useHolidays } from '@/features/holidays/useHolidays';
import { workdaysBetween } from '@/features/holidays/workdays';
import { addDays, eachDay, endOfMonth, monthLabel, shortDate, shortWeekday, startOfMonth, startOfWeek, today, weekdayIndex } from '@/shared/lib/date';
import { formatDuration } from '@/shared/lib/duration';
import { useTheme } from '@/shared/theme/useTheme';
import { Card } from '@/shared/ui/Card';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Segmented } from '@/shared/ui/Segmented';
import { StateView } from '@/shared/ui/StateView';
import { Text } from '@/shared/ui/Text';

import { Tile } from '../components/Tile';
import { summarizeDay } from '../services/workday';
import { useRangeQuery } from '../useRangeQuery';
import { useWorkdayRules } from '../useWorkdayRules';

import { HoursChart } from './HoursChart';

type Period = 'week' | 'month';
const PERIODS = [{ value: 'week', label: 'Semana' }, { value: 'month', label: 'Mes' }] as const;

export function SummaryScreen() {
  const { colors } = useTheme();
  const date = today();
  const [period, setPeriod] = useState<Period>('week');
  const from = period === 'week' ? startOfWeek(date) : startOfMonth(date);
  const range = useRangeQuery(from, date);
  const rules = useWorkdayRules();
  const now = useNow(true, 60_000);

  const until = period === 'week' ? addDays(from, 4) : date;
  const holidays = useHolidays(from, period === 'week' ? addDays(from, 6) : endOfMonth(from));
  // Días laborables del periodo hasta hoy: lunes a viernes que no son feriado. La meta se cuenta solo sobre estos.
  const workdays = workdaysBetween(from, until, holidays).filter((day) => day <= date);
  const byDate = new Map((range.data?.days ?? []).map((day) => [day.date, summarizeDay(day, now, rules)]));
  // En el gráfico, un feriado aparece solo si ese día trabajaste.
  const chartDays = eachDay(from, until).filter((day) => weekdayIndex(day) < 5 && day <= date && (!holidays.has(day) || (byDate.get(day)?.totalMinutes ?? 0) > 0));
  const skippedHolidays = eachDay(from, until).filter((day) => weekdayIndex(day) < 5 && day <= date && holidays.has(day));
  const points = chartDays.map((day) => ({
    label: period === 'week' ? shortWeekday(day) : String(Number(day.slice(8))),
    minutes: byDate.get(day)?.totalMinutes ?? 0,
    current: day === date,
  }));

  const summaries = [...byDate.values()];
  const worked = summaries.reduce((sum, summary) => sum + summary.totalMinutes, 0);
  const lunch = summaries.reduce((sum, summary) => sum + summary.lunchMinutes, 0);
  const away = summaries.reduce((sum, summary) => sum + summary.awayMinutes, 0);
  const daysWithWork = summaries.filter((summary) => summary.totalMinutes > 0).length;
  const closedDays = workdays.filter((day) => day < date).length + (byDate.has(date) ? 1 : 0);
  const extra = worked - closedDays * rules.goalMinutes;
  const goal = workdays.length * rules.goalMinutes;
  const distribution = [
    { label: 'Trabajo', minutes: worked, color: colors.working },
    { label: 'Almuerzo', minutes: lunch, color: colors.lunch },
    { label: 'Salidas temporales', minutes: away, color: colors.away },
  ];
  const all = worked + lunch + away || 1;

  return (
    <Screen
      header={<ScreenHeader title="Resumen" subtitle={period === 'week' ? `Semana del ${shortDate(from)} al ${shortDate(addDays(from, 4))}` : monthLabel(from)} />}
      refreshing={range.isRefetching}
      onRefresh={() => range.refetch()}
    >
      <Segmented options={PERIODS} value={period} onChange={setPeriod} />
      {!range.data ? (
        <StateView loading={range.isPending} error={range.error} onRetry={() => range.refetch()} />
      ) : (
        <>
          <View style={styles.tiles}>
            <Tile label="Trabajado" value={formatDuration(worked)} />
            <Tile label="Promedio" value={formatDuration(daysWithWork ? worked / daysWithWork : 0)} />
            <Tile label="Extra" value={formatDuration(extra, { signed: true })} />
          </View>

          <View style={styles.group}>
            <View style={styles.between}>
              <Text size="title" weight="semibold">Horas por día</Text>
              <Text size="label" color="text2" tabular>{`${formatDuration(worked)} / ${formatDuration(goal)}`}</Text>
            </View>
            <Card>
              <HoursChart points={points} goalMinutes={rules.goalMinutes} />
              {skippedHolidays.length > 0 ? (
                <Text size="small" color="text2">{`Sin meta en feriados: ${skippedHolidays.map((day) => `${shortDate(day)} (${holidays.get(day)})`).join(', ')}`}</Text>
              ) : null}
            </Card>
          </View>

          <View style={styles.group}>
            <Text size="title" weight="semibold">Distribución</Text>
            <Card style={styles.list}>
              {distribution.map((item, index) => (
                <View key={item.label} style={[styles.item, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }]}>
                  <View style={[styles.swatch, { backgroundColor: item.color }]} />
                  <Text style={styles.label}>{item.label}</Text>
                  <Text size="label" color="text2" tabular>{`${Math.round((item.minutes / all) * 100)} %`}</Text>
                  <Text weight="semibold" tabular style={styles.value}>{formatDuration(item.minutes)}</Text>
                </View>
              ))}
            </Card>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 10 },
  group: { gap: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  list: { paddingVertical: 4, gap: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  swatch: { width: 12, height: 3, borderRadius: 2 },
  label: { flex: 1 },
  value: { minWidth: 92, textAlign: 'right' },
});
