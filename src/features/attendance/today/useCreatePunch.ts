import { useMutation, useQueryClient } from '@tanstack/react-query';

import { request } from '@/shared/api/http';

import type { PunchType } from '../attendance.enum';
import { attendanceKeys } from '../attendance.keys';
import { punchRegisteredSchema } from '../attendance.schema';

/** Ficha con la hora del servidor: la app solo manda el tipo. */
export function useCreatePunch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (type: PunchType) => request('/attendance/punches', { method: 'POST', body: { type }, schema: punchRegisteredSchema }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}
