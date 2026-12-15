import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSession } from '@/shared/session/SessionProvider';
import { ApiError } from '@/shared/api/apiError';
import { useNow } from '@/shared/hooks/useNow';
import { useHolidays } from '@/features/holidays/useHolidays';
import { workdaysBetween } from '@/features/holidays/workdays';
import { addDays, clockOf, longDay, startOfWeek, today } from '@/shared/lib/date';
import { formatDuration } from '@/shared/lib/duration';
import { useTheme } from '@/shared/theme/useTheme';
import { Avatar } from '@/shared/ui/Avatar';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { StateView } from '@/shared/ui/StateView';
import { Text } from '@/shared/ui/Text';

import { AddPauseSheet } from '../addPause/AddPauseSheet';
import { Tile } from '../components/Tile';
import { DayStatus, type PunchType } from '../attendance.enum';
import { allowedActions, estimatedExit, summarizeDay } from '../services/workday';
import { useRangeQuery } from '../useRangeQuery';
import { useWorkdayRules } from '../useWorkdayRules';

import { ClockCard } from './ClockCard';
import { TodayRecords } from './TodayRecords';
import { useCreatePunch } from './useCreatePunch';

const EMPTY_DAY = { punches: [], manualEntries: [] };

/** 409: el día ya cambió (otro dispositivo, o un toque que llegó antes); la lista se refresca sola. */
const punchErrorMessage = (error: Error | null): string | null => {
  if (!error) return null;
  if (error instanceof ApiError && error.isConflict) return 'Tu jornada ya cambió. Revisa el estado actual e inténtalo de nuevo si hace falta.';
  return error instanceof ApiError ? error.message : 'No se pudo fichar. Inténtalo de nuevo.';
};

export function TodayScreen() {
  const { colors } = useTheme();
  const { user } = useSession();
  const date = today();
  const weekStart = startOfWeek(date);
  const week = useRangeQuery(weekStart, date);
  const createPunch = useCreatePunch();
  const [pending, setPending] = useState<PunchType | null>(null);
  const [addingPause, setAddingPause] = useState(false);

  const days = week.data?.days ?? [];
  const day = days.find((item) => item.date === date);
  const status = day?.status ?? DayStatus.NOT_STARTED;
  const live = status === DayStatus.WORKING || status === DayStatus.ON_LUNCH || status === DayStatus.OUT_OF_OFFICE;
  const now = useNow(live);

  // Un aviso de fichaje (p. ej. un 409 porque el día cambió en otra pantalla o en otro dispositivo) solo vale
  // para el estado en que ocurrió: cuando el día se refresca y su estado cambia, el aviso ya no aplica.
  const { reset: resetPunch } = createPunch;
  useEffect(() => {
    void status;
    resetPunch();
  }, [status, resetPunch]);

  const rules = useWorkdayRules();
  const holidays = useHolidays(weekStart, addDays(weekStart, 6));
  const summary = summarizeDay(day ?? EMPTY_DAY, now, rules);
  const weekMinutes = days.reduce((sum, item) => sum + (item.date === date ? summary.totalMinutes : summarizeDay(item, now, rules).totalMinutes), 0);
  // Meta de la semana: la meta diaria por cada día laborable (lunes a viernes sin feriados).
  const weekGoal = workdaysBetween(weekStart, addDays(weekStart, 4), holidays).length * rules.goalMinutes;
  const exit = estimatedExit(status, summary, now, rules);

  // Un doble toque no debe mandar dos fichajes: el ref bloquea antes de que React vuelva a pintar el botón deshabilitado.
  const punching = useRef(false);
  const onPunch = (type: PunchType) => {
    if (punching.current) return;
    punching.current = true;
    setPending(type);
    createPunch.mutate(type, {
      onSettled: () => {
        punching.current = false;
        setPending(null);
      },
    });
  };

  const firstName = user?.displayName?.split(' ')[0];
  const header = (
    <ScreenHeader
      title={firstName ? `Hola, ${firstName}` : 'Hola'}
      subtitle={longDay(date)}
      trailing={
        <Link href="/profile" accessibilityLabel="Perfil">
          <Avatar name={user?.displayName} photoUrl={user?.photoURL} />
        </Link>
      }
    />
  );

  if (!week.data) {
    return (
      <Screen header={header}>
        <StateView loading={week.isPending} error={week.error} onRetry={() => week.refetch()} />
      </Screen>
    );
  }

  return (
    <Screen header={header} refreshing={week.isRefetching} onRefresh={() => week.refetch()}>
      <ClockCard
        rules={rules}
        status={status}
        summary={summary}
        actions={allowedActions(status, summary.hasLunched)}
        now={now}
        pending={pending}
        error={punchErrorMessage(createPunch.error)}
        onPunch={onPunch}
      />
      <View style={styles.tiles}>
        <Tile label={status === DayStatus.FINISHED ? 'Salida' : 'Salida estimada'} value={exit ? clockOf(exit) : '—'} />
        <Tile label="Esta semana" value={formatDuration(weekMinutes)}>
          <View style={[styles.progress, { backgroundColor: colors.muted }]}>
            <View style={[styles.progressFill, { width: `${Math.min(100, (weekMinutes / weekGoal) * 100)}%`, backgroundColor: colors.accent }]} />
          </View>
          <Link href="/summary">
            <Text size="small" weight="medium" color="accentInk">{`de ${formatDuration(weekGoal)} · Ver resumen`}</Text>
          </Link>
        </Tile>
      </View>
      <TodayRecords date={date} segments={summary.segments} onAddPause={() => setAddingPause(true)} />
      {addingPause ? <AddPauseSheet date={date} segments={summary.segments} onClose={() => setAddingPause(false)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 12 },
  progress: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%' },
});
