import { TRANSITIONS } from '../attendance.constant';
import { DayStatus, ManualEntryType, PunchType, SegmentKind } from '../attendance.enum';
import type { Day, Punch } from '../attendance.schema';

export type Segment = {
  kind: SegmentKind;
  start: Date;
  /** Fin real, o `now` si el tramo sigue abierto. */
  end: Date;
  open: boolean;
};

/** Reglas personales de la jornada (vienen de los ajustes del usuario). */
export type WorkdayRules = {
  /** Minutos que el usuario quiere trabajar al día. */
  goalMinutes: number;
  /** Duración del almuerzo. */
  lunchMinutes: number;
};

export type DaySummary = {
  segments: Segment[];
  workedMinutes: number;
  lunchMinutes: number;
  awayMinutes: number;
  /** Minutos de registros manuales (remoto, feriado, cita médica): cuentan como trabajados. */
  manualMinutes: number;
  totalMinutes: number;
  /** totalMinutes − jornada esperada. */
  balanceMinutes: number;
  hasLunched: boolean;
  edited: boolean;
  firstIn: Date | null;
  lastOut: Date | null;
};

const OPENS: Partial<Record<PunchType, SegmentKind>> = {
  [PunchType.IN]: SegmentKind.WORK,
  [PunchType.LUNCH_IN]: SegmentKind.WORK,
  [PunchType.EXIT_IN]: SegmentKind.WORK,
  [PunchType.LUNCH_OUT]: SegmentKind.LUNCH,
  [PunchType.EXIT_OUT]: SegmentKind.AWAY,
};

const minutesBetween = (start: Date, end: Date) => Math.max(0, (end.getTime() - start.getTime()) / 60_000);

/** Tramos del día a partir de sus marcaciones en orden. Un tramo abierto termina en `now`. */
export function buildSegments(punches: Punch[], now: Date): Segment[] {
  const sorted = [...punches].sort((a, b) => a.punchedAt.getTime() - b.punchedAt.getTime());
  const segments: Segment[] = [];
  let current: { kind: SegmentKind; start: Date } | null = null;

  for (const punch of sorted) {
    if (current) segments.push({ kind: current.kind, start: current.start, end: punch.punchedAt, open: false });
    const kind = OPENS[punch.type];
    current = kind ? { kind, start: punch.punchedAt } : null;
  }
  if (current) segments.push({ kind: current.kind, start: current.start, end: now, open: true });
  return segments;
}

/** Totales de un día; `now` solo importa si el día sigue abierto. */
export function summarizeDay(day: Pick<Day, 'punches' | 'manualEntries'>, now: Date, rules: WorkdayRules): DaySummary {
  const segments = buildSegments(day.punches, now);
  const total = (kind: SegmentKind) => segments.filter((segment) => segment.kind === kind).reduce((sum, segment) => sum + minutesBetween(segment.start, segment.end), 0);

  const workedMinutes = total(SegmentKind.WORK);
  const manualMinutes = day.manualEntries.reduce((sum, entry) => sum + entry.minutes, 0);
  const totalMinutes = workedMinutes + manualMinutes;
  const sorted = [...day.punches].sort((a, b) => a.punchedAt.getTime() - b.punchedAt.getTime());

  return {
    segments,
    workedMinutes,
    lunchMinutes: total(SegmentKind.LUNCH),
    awayMinutes: total(SegmentKind.AWAY),
    manualMinutes,
    totalMinutes,
    balanceMinutes: totalMinutes - rules.goalMinutes,
    hasLunched: sorted.some((punch) => punch.type === PunchType.LUNCH_OUT),
    edited: day.punches.some((punch) => punch.originalPunchedAt !== null),
    firstIn: sorted.find((punch) => punch.type === PunchType.IN)?.punchedAt ?? null,
    lastOut: sorted.findLast((punch) => punch.type === PunchType.OUT)?.punchedAt ?? null,
  };
}

/** Botones que se pueden mostrar en un estado (el almuerzo, una sola vez al día). */
export function allowedActions(status: DayStatus, hasLunched: boolean): PunchType[] {
  return (Object.keys(TRANSITIONS[status]) as PunchType[]).filter((type) => !(type === PunchType.LUNCH_OUT && hasLunched));
}

/** Hora estimada de salida si no hay más pausas; null si aún no empezó o ya terminó. */
export function estimatedExit(status: DayStatus, summary: DaySummary, now: Date, rules: WorkdayRules): Date | null {
  if (status === DayStatus.FINISHED) return summary.lastOut;
  if (status === DayStatus.NOT_STARTED) return null;

  const remaining = Math.max(0, rules.goalMinutes - summary.totalMinutes);
  let from = now.getTime();
  if (status === DayStatus.ON_LUNCH) {
    const lunch = summary.segments.findLast((segment) => segment.kind === SegmentKind.LUNCH);
    if (lunch) from = Math.max(now.getTime(), lunch.start.getTime() + rules.lunchMinutes * 60_000);
  }
  return new Date(from + remaining * 60_000);
}

/** Un día remoto o feriado no tiene marcaciones: se muestra con su tipo. */
export const fullDayEntry = (day: Pick<Day, 'manualEntries'>) =>
  day.manualEntries.find((entry) => entry.type === ManualEntryType.REMOTE || entry.type === ManualEntryType.HOLIDAY) ?? null;
