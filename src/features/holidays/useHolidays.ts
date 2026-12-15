import { useQueries } from '@tanstack/react-query';

import { request } from '@/shared/api/http';
import { useSession } from '@/shared/session/SessionProvider';
import { useSettings } from '@/shared/settings/useSettings';

import { holidaysSchema } from './holidays.schema';

const DAY_MS = 86_400_000;

export const holidayKeys = { year: (country: string, year: number) => ['holidays', country, year] as const };

/**
 * Feriados del país del usuario (Perfil) entre dos fechas ("YYYY-MM-DD"), como mapa fecha → nombre.
 * Si el backend no tiene feriados (sin clave de feriados.io o caído), el mapa queda vacío y todo sigue
 * funcionando como antes: lunes a viernes son laborables.
 */
export function useHolidays(from: string, to: string): Map<string, string> {
  const { user } = useSession();
  const { country } = useSettings();
  const years = [...new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))])];
  const results = useQueries({
    queries: years.map((year) => ({
      queryKey: holidayKeys.year(country, year),
      queryFn: ({ signal }: { signal: AbortSignal }) => request(`/holidays?year=${year}`, { schema: holidaysSchema, signal }),
      enabled: !!user,
      staleTime: DAY_MS,
      retry: false,
    })),
  });

  const holidays = new Map<string, string>();
  for (const result of results) {
    for (const holiday of result.data?.holidays ?? []) {
      if (holiday.date >= from && holiday.date <= to) holidays.set(holiday.date, holiday.name);
    }
  }
  return holidays;
}
