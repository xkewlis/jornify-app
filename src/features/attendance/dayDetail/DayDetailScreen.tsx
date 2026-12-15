import { useLocalSearchParams } from 'expo-router';
import { Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useNow } from '@/shared/hooks/useNow';
import { clockOf, longDay, today } from '@/shared/lib/date';
import { formatDuration } from '@/shared/lib/duration';
import { useTheme } from '@/shared/theme/useTheme';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { StateView } from '@/shared/ui/StateView';
import { Text } from '@/shared/ui/Text';

import { AddPauseSheet } from '../addPause/AddPauseSheet';
import { DayBar } from '../components/DayBar';
import { KindIcon } from '../components/KindIcon';
import { MANUAL_ENTRY_LABEL, PUNCH_LABEL } from '../attendance.constant';
import type { ManualEntry, Punch } from '../attendance.schema';
import { DeleteDayPunchesDialog } from '../deleteDayPunches/DeleteDayPunchesDialog';
import { DeletePunchDialog } from '../deletePunch/DeletePunchDialog';
import { EditPunchSheet } from '../editPunch/EditPunchSheet';
import { useDeleteManualEntry } from '../manualEntry/useDeleteManualEntry';
import { summarizeDay } from '../services/workday';
import { useRangeQuery } from '../useRangeQuery';
import { useWorkdayRules } from '../useWorkdayRules';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function DayDetailScreen() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ date: string }>();
  const date = DATE_REGEX.test(params.date ?? '') ? params.date : today();
  const range = useRangeQuery(date, date);
  const now = useNow(date === today(), 30_000);
  const [editing, setEditing] = useState<Punch | null>(null);
  const [deleting, setDeleting] = useState<Punch | null>(null);
  const [addingPause, setAddingPause] = useState(false);
  const [clearingDay, setClearingDay] = useState(false);
  const deleteEntry = useDeleteManualEntry();
  const rules = useWorkdayRules();

  const day = range.data?.days[0];
  const header = <ScreenHeader leading="back" title={longDay(date)} />;

  if (!range.data) {
    return <Screen header={header}><StateView loading={range.isPending} error={range.error} onRetry={() => range.refetch()} /></Screen>;
  }
  if (!day) {
    return <Screen header={header}><StateView empty="No hay registros este día." /></Screen>;
  }

  const summary = summarizeDay(day, now, rules);
  const lunch = Math.round(summary.lunchMinutes);
  const divider = { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line };

  return (
    <Screen header={header} refreshing={range.isRefetching} onRefresh={() => range.refetch()}>
      <Card>
        <View style={styles.between}>
          <View>
            <Text size="small" color="text2">Tiempo trabajado</Text>
            <Text size={30} weight="bold" tabular>{formatDuration(summary.totalMinutes)}</Text>
          </View>
          <Text weight="semibold" color={summary.balanceMinutes >= 0 ? 'accentInk' : 'text2'}>{formatDuration(summary.balanceMinutes, { signed: true })}</Text>
        </View>
        {summary.segments.length > 0 ? <DayBar segments={summary.segments} /> : null}
        <View style={styles.between}>
          <Stat label="Entrada" value={summary.firstIn ? clockOf(summary.firstIn) : '—'} />
          <Stat label="Almuerzo" value={lunch > 0 ? formatDuration(lunch) : '—'} align="center" />
          <Stat label="Salida" value={summary.lastOut ? clockOf(summary.lastOut) : '—'} align="right" />
        </View>
      </Card>

      {day.punches.length > 0 ? (
        <View style={styles.group}>
          <Text size="title" weight="semibold">Marcaciones</Text>
          <Card style={styles.list}>
            {day.punches.map((punch, index) => (
              <View key={punch.uuid} style={[styles.item, index > 0 && divider]}>
                <KindIcon kind={punch.type} />
                <View style={styles.text}>
                  <Text weight="medium">{PUNCH_LABEL[punch.type]}</Text>
                  {punch.originalPunchedAt ? <Text size="small" color="lunch">{`Editada · original ${clockOf(punch.originalPunchedAt)}`}</Text> : null}
                </View>
                <Text weight="semibold" tabular>{punch.time.slice(0, 5)}</Text>
                <IconButton icon={Pencil} label={`Editar ${PUNCH_LABEL[punch.type]}`} color="text2" size={18} onPress={() => setEditing(punch)} />
                <IconButton icon={Trash2} label={`Eliminar ${PUNCH_LABEL[punch.type]}`} color="text2" size={18} onPress={() => setDeleting(punch)} />
              </View>
            ))}
          </Card>
          <Button label="Registrar salida pasada" variant="secondary" onPress={() => setAddingPause(true)} />
          {day.punches.length > 1 ? <Button label="Eliminar todas las marcaciones" variant="ghost" onPress={() => setClearingDay(true)} /> : null}
        </View>
      ) : null}

      {day.manualEntries.length > 0 ? (
        <View style={styles.group}>
          <Text size="title" weight="semibold">Registros manuales</Text>
          <Card style={styles.list}>
            {day.manualEntries.map((entry: ManualEntry, index) => (
              <View key={entry.uuid} style={[styles.item, index > 0 && divider]}>
                <KindIcon kind={entry.type} />
                <View style={styles.text}>
                  <Text weight="medium">{MANUAL_ENTRY_LABEL[entry.type]}</Text>
                  {entry.from && entry.to ? <Text size="small" color="text2" tabular>{`${entry.from} – ${entry.to}`}</Text> : null}
                  {entry.note ? <Text size="small" color="text2">{entry.note}</Text> : null}
                </View>
                <Text weight="semibold" tabular>{formatDuration(entry.minutes)}</Text>
                <IconButton
                  icon={Trash2}
                  label={`Eliminar ${MANUAL_ENTRY_LABEL[entry.type]}`}
                  color="text2"
                  size={18}
                  onPress={() => deleteEntry.mutate(entry.uuid)}
                />
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      {editing ? <EditPunchSheet key={editing.uuid} punch={editing} onClose={() => setEditing(null)} /> : null}
      {addingPause ? <AddPauseSheet date={date} segments={summary.segments} onClose={() => setAddingPause(false)} /> : null}
      {clearingDay ? <DeleteDayPunchesDialog date={date} count={day.punches.length} onClose={() => setClearingDay(false)} /> : null}
      {deleting ? <DeletePunchDialog key={deleting.uuid} punch={deleting} onClose={() => setDeleting(null)} /> : null}
    </Screen>
  );
}

function Stat({ label, value, align = 'left' }: { label: string; value: string; align?: 'left' | 'center' | 'right' }) {
  return (
    <View style={styles.stat}>
      <Text size="small" color="text2" align={align}>{label}</Text>
      <Text weight="semibold" tabular align={align}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stat: { flex: 1, gap: 2 },
  group: { gap: 8 },
  list: { paddingVertical: 4, gap: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  text: { flex: 1, gap: 2 },
});
