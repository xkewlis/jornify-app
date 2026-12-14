import { StyleSheet, View } from 'react-native';

import type { Colors } from '@/shared/theme/colors';
import { useTheme } from '@/shared/theme/useTheme';

type Segment = readonly [start: number, end: number, tone: 'working' | 'lunch' | 'away'];

// Cinco días abstractos con sus tramos: sin cifras, solo la idea de "jornadas divididas en tramos".
const WEEK: readonly { id: string; offset: number; segments: readonly Segment[] }[] = [
  { id: 'mon', offset: 0, segments: [[0, 0.48, 'working'], [0.5, 0.58, 'lunch'], [0.6, 0.92, 'working']] },
  { id: 'tue', offset: -0.05, segments: [[0.06, 0.44, 'working'], [0.46, 0.55, 'lunch'], [0.57, 0.74, 'working'], [0.76, 0.82, 'away'], [0.84, 1, 'working']] },
  { id: 'wed', offset: 0.03, segments: [[0.02, 0.5, 'working'], [0.52, 0.62, 'lunch'], [0.64, 0.96, 'working']] },
  { id: 'thu', offset: -0.02, segments: [[0.1, 0.46, 'working'], [0.48, 0.56, 'lunch'], [0.58, 0.88, 'working']] },
  { id: 'fri', offset: 0.06, segments: [[0.04, 0.49, 'working'], [0.51, 0.6, 'lunch'], [0.62, 0.78, 'working'], [0.8, 0.86, 'away']] },
];

export function WeekIllustration() {
  const { colors } = useTheme();
  return (
    <View style={styles.week} aria-hidden>
      {WEEK.map((day, row) => (
        <View key={day.id} style={[styles.track, { backgroundColor: colors.muted }]}>
          {day.segments.map(([start, end, tone]) => {
            const left = Math.max(0, start + day.offset);
            const width = Math.min(1, end + day.offset) - left;
            return (
              <View
                key={`${day.id}-${start}`}
                style={[
                  styles.segment,
                  { left: `${left * 100}%`, width: `${width * 100}%`, backgroundColor: colors[tone as keyof Colors] },
                  { opacity: row === 2 ? 1 : 0.9 - Math.abs(row - 2) * 0.18 },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { width: '100%', gap: 14 },
  track: { height: 18, borderRadius: 9 },
  segment: { position: 'absolute', top: 0, bottom: 0, borderRadius: 9, marginRight: 2 },
});
