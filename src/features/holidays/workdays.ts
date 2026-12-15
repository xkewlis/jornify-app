import { eachDay, weekdayIndex } from '@/shared/lib/date';

/** Días laborables entre dos fechas: lunes a viernes que no son feriado. */
export const workdaysBetween = (from: string, to: string, holidays: ReadonlyMap<string, string>): string[] =>
  from > to ? [] : eachDay(from, to).filter((day) => weekdayIndex(day) < 5 && !holidays.has(day));
