import { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { formatDuration } from '@/shared/lib/duration';
import { fonts } from '@/shared/theme/typography';
import { useTheme } from '@/shared/theme/useTheme';

import { WORKDAY } from '../attendance.constant';

export type ChartPoint = { label: string; minutes: number; current: boolean };

const HEIGHT = 190;
const PAD = { left: 30, right: 12, top: 28, bottom: 26 };

/** Curva suave (Catmull-Rom → Bézier) que pasa por todos los puntos. */
const smoothPath = (points: [number, number][]): string =>
  points.reduce((path, point, index) => {
    if (index === 0) return `M ${point[0]} ${point[1]}`;
    const p0 = points[index - 2] ?? points[index - 1]!;
    const p1 = points[index - 1]!;
    const p3 = points[index + 1] ?? point;
    const c1 = [p1[0] + (point[0] - p0[0]) / 6, p1[1] + (point[1] - p0[1]) / 6];
    const c2 = [point[0] - (p3[0] - p1[0]) / 6, point[1] - (p3[1] - p1[1]) / 6];
    return `${path} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${point[0]} ${point[1]}`;
  }, '');

/** Horas por día con la meta de 8 h punteada; el día en curso va punteado y marcado. */
export function HoursChart({ points }: { points: ChartPoint[] }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  const values = points.map((point) => point.minutes / 60);
  const min = Math.max(0, Math.floor(Math.min(5, ...values)));
  const max = Math.ceil(Math.max(9, ...values));
  const innerWidth = Math.max(0, width - PAD.left - PAD.right);
  const x = (index: number) => PAD.left + (points.length > 1 ? (index * innerWidth) / (points.length - 1) : innerWidth / 2);
  const y = (hours: number) => PAD.top + (1 - (hours - min) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom);
  const coords = values.map((value, index) => [x(index), y(value)] as [number, number]);

  const currentIndex = points.findIndex((point) => point.current);
  const closedEnd = currentIndex > 0 ? currentIndex : coords.length;
  const solid = coords.slice(0, closedEnd);
  const ticks = Array.from({ length: 4 }, (_, index) => Math.round(min + ((max - min) * (index + 1)) / 4));
  const goal = WORKDAY.EXPECTED_MINUTES / 60;
  const best = values.indexOf(Math.max(...values));
  const labelEvery = Math.ceil(points.length / 7);

  return (
    <View onLayout={onLayout} style={styles.chart} accessibilityLabel={points.map((point) => `${point.label}: ${formatDuration(point.minutes)}`).join(', ')}>
      {width > 0 && coords.length > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {ticks.map((tick) => (
            <Line key={tick} x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke={colors.line} strokeWidth={1} />
          ))}
          {ticks.map((tick) => (
            // biome-ignore lint/correctness/noReactNativeRawText: es <Text> de react-native-svg, que sí admite texto.
            <SvgText key={`l${tick}`} x={0} y={y(tick) + 4} fontSize={11} fontFamily={fonts.regular} fill={colors.text2}>{`${tick} h`}</SvgText>
          ))}
          <Line x1={PAD.left} x2={width - PAD.right} y1={y(goal)} y2={y(goal)} stroke={colors.text2} strokeDasharray="4 4" strokeWidth={1} />
          <Path d={`${smoothPath(coords)} L ${coords.at(-1)![0]} ${HEIGHT - PAD.bottom} L ${coords[0]![0]} ${HEIGHT - PAD.bottom} Z`} fill={colors.working} opacity={0.1} />
          {solid.length > 1 ? <Path d={smoothPath(solid)} stroke={colors.working} strokeWidth={2.5} strokeLinecap="round" fill="none" /> : null}
          {currentIndex > 0 ? (
            <Path d={smoothPath(coords.slice(currentIndex - 1, currentIndex + 1))} stroke={colors.working} strokeWidth={2.5} strokeDasharray="1 6" strokeLinecap="round" fill="none" />
          ) : null}
          {currentIndex >= 0 ? (
            <Circle cx={coords[currentIndex]![0]} cy={coords[currentIndex]![1]} r={5} fill={colors.surface} stroke={colors.working} strokeWidth={3} />
          ) : null}
          {best >= 0 && best !== currentIndex && values[best]! > 0 ? (
            <SvgText x={coords[best]![0]} y={coords[best]![1] - 10} textAnchor="middle" fontSize={11} fontFamily={fonts.semibold} fill={colors.accentInk}>
              {formatDuration(points[best]!.minutes)}
            </SvgText>
          ) : null}
          {points.map((point, index) =>
            index % labelEvery === 0 || point.current ? (
              <SvgText
                key={point.label}
                x={x(index)}
                y={HEIGHT - 6}
                textAnchor="middle"
                fontSize={12}
                fontFamily={point.current ? fonts.semibold : fonts.regular}
                fill={point.current ? colors.text : colors.text2}
              >
                {point.label}
              </SvgText>
            ) : null,
          )}
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { width: '100%', height: HEIGHT },
});
