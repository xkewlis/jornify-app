// Claves de TanStack Query del feature: invalidar `all` refresca todo lo de asistencia tras una mutación.
export const attendanceKeys = {
  all: ['attendance'] as const,
  range: (from: string, to: string) => [...attendanceKeys.all, 'range', from, to] as const,
};
