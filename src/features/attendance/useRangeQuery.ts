import { useQuery } from '@tanstack/react-query';

import { fetchRange } from './attendance.api';
import { attendanceKeys } from './attendance.keys';

/** Días de un rango (lectura compartida por los slices del feature). */
export const useRangeQuery = (from: string, to: string) =>
  useQuery({
    queryKey: attendanceKeys.range(from, to),
    queryFn: ({ signal }) => fetchRange(from, to, signal),
  });
