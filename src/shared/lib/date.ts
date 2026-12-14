// Fechas de calendario "YYYY-MM-DD" en la zona horaria de la jornada, sin depender de la zona del teléfono.
export const TIMEZONE = 'America/Lima';
const LOCALE = 'es-PE';

const isoFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const clockFormatter = new Intl.DateTimeFormat(LOCALE, { timeZone: TIMEZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const pad = (value: number): string => String(value).padStart(2, '0');

/** Día local ("YYYY-MM-DD") de un instante. */
export const dateOf = (instant: Date): string => isoFormatter.format(instant);

export const today = (): string => dateOf(new Date());

/** "HH:mm" local de un instante. */
export const clockOf = (instant: Date): string => clockFormatter.format(instant);

// Las fechas de calendario se operan como mediodía UTC: sumar días nunca cruza un cambio de horario.
const toUtc = (date: string): Date => new Date(`${date}T12:00:00Z`);
const fromUtc = (value: Date): string => `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`;

export const addDays = (date: string, days: number): string => {
  const value = toUtc(date);
  value.setUTCDate(value.getUTCDate() + days);
  return fromUtc(value);
};

/** 0 = lunes … 6 = domingo. */
export const weekdayIndex = (date: string): number => (toUtc(date).getUTCDay() + 6) % 7;

export const startOfWeek = (date: string): string => addDays(date, -weekdayIndex(date));

export const startOfMonth = (date: string): string => `${date.slice(0, 7)}-01`;

export const endOfMonth = (date: string): string => {
  const value = toUtc(startOfMonth(date));
  value.setUTCMonth(value.getUTCMonth() + 1, 0);
  return fromUtc(value);
};

export const addMonths = (date: string, months: number): string => {
  const value = toUtc(startOfMonth(date));
  value.setUTCMonth(value.getUTCMonth() + months);
  return fromUtc(value);
};

export const daysBetween = (from: string, to: string): number => Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000);

/** Todas las fechas de un rango, ambos extremos incluidos. */
export const eachDay = (from: string, to: string): string[] =>
  Array.from({ length: daysBetween(from, to) + 1 }, (_, index) => addDays(from, index));

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const formatUtc = (date: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...options }).format(toUtc(date));

/** "Jueves 10 de diciembre" */
export const longDay = (date: string): string => capitalize(formatUtc(date, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''));

/** "Jue" */
export const shortWeekday = (date: string): string => capitalize(formatUtc(date, { weekday: 'short' }).replace('.', ''));

/** "Diciembre 2026" */
export const monthLabel = (date: string): string => capitalize(formatUtc(date, { month: 'long', year: 'numeric' }).replace(' de ', ' '));

/** "7 dic" */
export const shortDate = (date: string): string => formatUtc(date, { day: 'numeric', month: 'short' }).replace('.', '');
