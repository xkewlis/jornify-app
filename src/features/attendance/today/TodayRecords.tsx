import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { clockOf } from '@/shared/lib/date';
import { formatDuration } from '@/shared/lib/duration';
import { useTheme } from '@/shared/theme/useTheme';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Text } from '@/shared/ui/Text';

import { KindIcon } from '../components/KindIcon';
import { SEGMENT_LABEL } from '../attendance.constant';
import type { Segment } from '../services/workday';

/** Tramos de hoy, del más reciente al más antiguo. */
export function TodayRecords({ date, segments, onAddPause }: { date: string; segments: Segment[]; onAddPause?: () => void }) {
  const { colors } = useTheme();
  const items = [...segments].reverse();

  return (
    <View style={styles.group}>
      <View style={styles.header}>
        <Text size="title" weight="semibold">Registros de hoy</Text>
        {segments.length > 0 ? (
          <Link href={{ pathname: '/history/[date]', params: { date } }}>
            <Text size="label" weight="medium" color="accentInk">Editar</Text>
          </Link>
        ) : null}
      </View>
      <Card style={styles.card}>
        {items.length === 0 ? (
          <Text color="text2" style={styles.empty}>Todavía no fichaste hoy</Text>
        ) : (
          items.map((segment, index) => (
            <View
              key={segment.start.getTime()}
              style={[styles.item, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }]}
            >
              <KindIcon kind={segment.kind} />
              <View style={styles.text}>
                <Text weight="medium" tabular>{`${clockOf(segment.start)} – ${segment.open ? 'ahora' : clockOf(segment.end)}`}</Text>
                <Text size="small" color="text2">{SEGMENT_LABEL[segment.kind]}</Text>
              </View>
              <Text weight="semibold" tabular>{formatDuration((segment.end.getTime() - segment.start.getTime()) / 60_000)}</Text>
            </View>
          ))
        )}
      </Card>
      {segments.length > 0 && onAddPause ? <Button label="Registrar salida pasada" variant="secondary" onPress={onAddPause} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { paddingVertical: 4, gap: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  text: { flex: 1, gap: 2 },
  empty: { paddingVertical: 12 },
});
