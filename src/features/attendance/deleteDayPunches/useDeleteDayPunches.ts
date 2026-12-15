import { useMutation, useQueryClient } from '@tanstack/react-query';

import { request } from '@/shared/api/http';

import { attendanceKeys } from '../attendance.keys';
import { successSchema } from '../attendance.schema';

/** Borra todas las marcaciones de un día (los registros manuales se quedan). */
export function useDeleteDayPunches() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (date: string) => request(`/attendance/days/${date}/punches`, { method: 'DELETE', schema: successSchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}
