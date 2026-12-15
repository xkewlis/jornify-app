import { StyleSheet, View } from 'react-native';

import { formatDuration, formatTimer } from '@/shared/lib/duration';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Text } from '@/shared/ui/Text';

import { DayBar } from '../components/DayBar';
import { STATUS_LABEL } from '../attendance.constant';
import { DayStatus, PunchType, SegmentKind } from '../attendance.enum';
import type { DaySummary, WorkdayRules } from '../services/workday';

const STATUS_COLOR = {
  [DayStatus.NOT_STARTED]: 'idle',
  [DayStatus.WORKING]: 'working',
  [DayStatus.ON_LUNCH]: 'lunch',
  [DayStatus.OUT_OF_OFFICE]: 'away',
  [DayStatus.FINISHED]: 'done',
} as const;

const PRIMARY: Partial<Record<DayStatus, [PunchType, string]>> = {
  [DayStatus.NOT_STARTED]: [PunchType.IN, 'Fichar entrada'],
  [DayStatus.WORKING]: [PunchType.OUT, 'Fichar salida'],
  [DayStatus.ON_LUNCH]: [PunchType.LUNCH_IN, 'Volver del almuerzo'],
  [DayStatus.OUT_OF_OFFICE]: [PunchType.EXIT_IN, 'Volver'],
};

type ClockCardProps = {
  rules: WorkdayRules;
  status: DayStatus;
  summary: DaySummary;
  actions: PunchType[];
  now: Date;
  pending: PunchType | null;
  error: string | null;
  onPunch: (type: PunchType) => void;
};

function caption(status: DayStatus, summary: DaySummary, now: Date, rules: WorkdayRules): string {
  if (status === DayStatus.NOT_STARTED) return `Meta ${formatDuration(rules.goalMinutes)}`;
  if (status === DayStatus.FINISHED) return formatDuration(summary.balanceMinutes, { signed: true });
  if (status === DayStatus.ON_LUNCH) {
    const lunch = summary.segments.findLast((segment) => segment.kind === SegmentKind.LUNCH);
    const minutes = lunch ? Math.floor((now.getTime() - lunch.start.getTime()) / 60_000) : 0;
    return `Almuerzo ${minutes} / ${rules.lunchMinutes} min`;
  }
  const remaining = rules.goalMinutes - summary.totalMinutes;
  return remaining > 0 ? `Faltan ${formatDuration(remaining)}` : `${formatDuration(-remaining, { signed: true })} sobre tu jornada`;
}

/** Tarjeta principal: estado, contador en vivo, barra del día y botones de fichaje. */
export function ClockCard({ status, summary, rules, actions, now, pending, error, onPunch }: ClockCardProps) {
  const primary = PRIMARY[status];
  const canLunch = actions.includes(PunchType.LUNCH_OUT);
  const canExit = actions.includes(PunchType.EXIT_OUT);
  const busy = pending !== null;

  return (
    <Card>
      <View style={styles.row}>
        <Text size="label" weight="medium" color="text2">Jornada de hoy</Text>
        <Text size="label" weight="semibold" color={STATUS_COLOR[status]}>{STATUS_LABEL[status]}</Text>
      </View>
      <View>
        <Text size="display" weight="bold" tabular accessibilityLabel={`Trabajado hoy: ${formatDuration(summary.workedMinutes)}`}>
          {formatTimer(summary.workedMinutes * 60)}
        </Text>
        <Text size="label" color="text2">{caption(status, summary, now, rules)}</Text>
      </View>
      <DayBar segments={summary.segments} />
      {primary ? (
        <Button label={primary[1]} loading={pending === primary[0]} disabled={busy} onPress={() => onPunch(primary[0])} />
      ) : null}
      {status === DayStatus.WORKING ? (
        <View style={styles.row}>
          <Button label="Almuerzo" variant="secondary" disabled={!canLunch || busy} loading={pending === PunchType.LUNCH_OUT} onPress={() => onPunch(PunchType.LUNCH_OUT)} />
          <Button label="Salida temporal" variant="secondary" disabled={!canExit || busy} loading={pending === PunchType.EXIT_OUT} onPress={() => onPunch(PunchType.EXIT_OUT)} />
        </View>
      ) : null}
      <ErrorText message={error} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
});
