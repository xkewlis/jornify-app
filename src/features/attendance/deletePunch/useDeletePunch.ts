import { useMutation, useQueryClient } from '@tanstack/react-query';

import { request } from '@/shared/api/http';

import { attendanceKeys } from '../attendance.keys';
import { successSchema } from '../attendance.schema';

export function useDeletePunch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uuid: string) => request(`/attendance/punches/${uuid}`, { method: 'DELETE', schema: successSchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}
