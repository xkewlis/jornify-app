export enum PunchType {
  IN = 'IN',
  LUNCH_OUT = 'LUNCH_OUT',
  LUNCH_IN = 'LUNCH_IN',
  EXIT_OUT = 'EXIT_OUT',
  EXIT_IN = 'EXIT_IN',
  OUT = 'OUT',
}

export enum PunchSource {
  APP = 'APP',
  EDITED = 'EDITED',
}

export enum DayStatus {
  NOT_STARTED = 'NOT_STARTED',
  WORKING = 'WORKING',
  ON_LUNCH = 'ON_LUNCH',
  OUT_OF_OFFICE = 'OUT_OF_OFFICE',
  FINISHED = 'FINISHED',
}

export enum ManualEntryType {
  REMOTE = 'REMOTE',
  HOLIDAY = 'HOLIDAY',
  MEDICAL = 'MEDICAL',
}

/** Tipo de tramo del día: trabajando, en almuerzo o fuera (salida temporal). */
export enum SegmentKind {
  WORK = 'WORK',
  LUNCH = 'LUNCH',
  AWAY = 'AWAY',
}

/** Pausa registrada después de ocurrida (se olvidó fichar la salida y el regreso). */
export enum PauseType {
  LUNCH = 'LUNCH',
  EXIT = 'EXIT',
}
