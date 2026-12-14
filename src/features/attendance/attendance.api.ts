import { request } from '@/shared/api/http';

import { rangeSchema } from './attendance.schema';

/** Lectura compartida por los slices: días con marcaciones y registros manuales de un rango (máx. 62 días). */
export const fetchRange = (from: string, to: string, signal?: AbortSignal) =>
  request('/attendance/punches', { query: { from, to }, schema: rangeSchema, signal });
