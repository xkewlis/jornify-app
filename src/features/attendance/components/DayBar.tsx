import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { WORKDAY } from '../attendance.constant';
import { SegmentKind } from '../attendance.enum';
import type { Segment } from '../services/workday';

const TONE = { [SegmentKind.WORK]: 'working', [SegmentKind.LUNCH]: 'lunch', [SegmentKind.AWAY]: 'away' } as const;

/** Barra del día (08:00–18:00) con un tramo de color por trabajo, almuerzo y salida temporal. */
export function DayBar({ segments, date, height = 8 }: { segments: Segment[]; date: string; height?: number }) {
  const { colors } = useTheme();
  const windowStart = new Date(`${date}T${String(WORKDAY.BAR_START_HOUR).padStart(2, '0')}:00:00-05:00`).getTime();
  const windowMs = (WORKDAY.BAR_END_HOUR - WORKDAY.BAR_START_HOUR) * 3_600_000;
  const toPercent = (time: Date) => Math.min(1, Math.max(0, (time.getTime() - windowStart) / windowMs)) * 100;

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
