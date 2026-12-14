import { useMutation, useQueryClient } from '@tanstack/react-query';

import { request } from '@/shared/api/http';

import { attendanceKeys } from '../attendance.keys';
import { punchSchema } from '../attendance.schema';

/** Cambia la hora de una marcación del mismo día; el backend guarda la hora original. */
export function useUpdatePunch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ uuid, time }: { uuid: string; time: string }) =>
      request(`/attendance/punches/${uuid}`, { method: 'PATCH', body: { time }, schema: punchSchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}
