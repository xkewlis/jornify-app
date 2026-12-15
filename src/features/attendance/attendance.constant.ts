import { DayStatus, ManualEntryType, PunchType, SegmentKind } from './attendance.enum';

export const WORKDAY = {
  // La meta diaria y el almuerzo son del usuario (ajustes): ver useWorkdayRules.
  WORKDAYS_PER_WEEK: 5,
  /** Ventana que dibuja la barra del día. */
  BAR_START_HOUR: 8,
  BAR_END_HOUR: 18,
  /** El backend no deja pedir más de 62 días por consulta. */
  MAX_RANGE_DAYS: 62,
} as const;

export const PUNCH_LABEL: Record<PunchType, string> = {
  [PunchType.IN]: 'Entrada',
  [PunchType.LUNCH_OUT]: 'Salida a almorzar',
  [PunchType.LUNCH_IN]: 'Regreso del almuerzo',
  [PunchType.EXIT_OUT]: 'Salida temporal',
  [PunchType.EXIT_IN]: 'Regreso',
  [PunchType.OUT]: 'Salida',
};

export const STATUS_LABEL: Record<DayStatus, string> = {
  [DayStatus.NOT_STARTED]: 'Sin fichar',
  [DayStatus.WORKING]: 'Trabajando',
  [DayStatus.ON_LUNCH]: 'En almuerzo',
  [DayStatus.OUT_OF_OFFICE]: 'Fuera',
  [DayStatus.FINISHED]: 'Finalizada',
};

export const SEGMENT_LABEL: Record<SegmentKind, string> = {
  [SegmentKind.WORK]: 'Trabajo',
  [SegmentKind.LUNCH]: 'Almuerzo',
  [SegmentKind.AWAY]: 'Salida temporal',
};

export const MANUAL_ENTRY_LABEL: Record<ManualEntryType, string> = {
  [ManualEntryType.REMOTE]: 'Trabajo remoto',
  [ManualEntryType.HOLIDAY]: 'Feriado',
  [ManualEntryType.MEDICAL]: 'Cita médica',
};

/** Qué marcación lleva a qué estado (igual que la máquina de estados del backend). */
export const TRANSITIONS: Record<DayStatus, Partial<Record<PunchType, DayStatus>>> = {
  [DayStatus.NOT_STARTED]: { [PunchType.IN]: DayStatus.WORKING },
  [DayStatus.WORKING]: { [PunchType.LUNCH_OUT]: DayStatus.ON_LUNCH, [PunchType.EXIT_OUT]: DayStatus.OUT_OF_OFFICE, [PunchType.OUT]: DayStatus.FINISHED },
  [DayStatus.ON_LUNCH]: { [PunchType.LUNCH_IN]: DayStatus.WORKING },
  [DayStatus.OUT_OF_OFFICE]: { [PunchType.EXIT_IN]: DayStatus.WORKING },
  [DayStatus.FINISHED]: {},
};
