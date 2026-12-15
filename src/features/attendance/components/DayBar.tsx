import { StyleSheet, View } from 'react-native';

import { clockOf } from '@/shared/lib/date';
import { minutesOfDay } from '@/shared/lib/duration';
import { useTheme } from '@/shared/theme/useTheme';

import { WORKDAY } from '../attendance.constant';
import { SegmentKind } from '../attendance.enum';
import type { Segment } from '../services/workday';

const TONE = { [SegmentKind.WORK]: 'working', [SegmentKind.LUNCH]: 'lunch', [SegmentKind.AWAY]: 'away' } as const;

/** Barra del día (08:00–18:00) con un tramo de color por trabajo, almuerzo y salida temporal. */
export function DayBar({ segments, height = 8 }: { segments: Segment[]; height?: number }) {
  const { colors } = useTheme();
  // Posición por la hora local (zona del usuario), no por el instante: así la ventana es la misma en cualquier zona.
  const windowStart = WORKDAY.BAR_START_HOUR * 60;
  const windowMinutes = (WORKDAY.BAR_END_HOUR - WORKDAY.BAR_START_HOUR) * 60;
  const toPercent = (time: Date) => Math.min(1, Math.max(0, (minutesOfDay(clockOf(time)) - windowStart) / windowMinutes)) * 100;

  return (
    <View style={[styles.track, { height, borderRadius: height / 2, backgroundColor: colors.muted }]} aria-hidden>
      {segments.map((segment) => {
        const left = toPercent(segment.start);
        const width = Math.max(toPercent(segment.end) - left, 0.6);
        return (
          <View
            key={`${segment.kind}-${segment.start.getTime()}`}
            style={[styles.segment, { left: `${left}%`, width: `${width}%`, backgroundColor: colors[TONE[segment.kind]] }]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  segment: { position: 'absolute', top: 0, bottom: 0 },
});
