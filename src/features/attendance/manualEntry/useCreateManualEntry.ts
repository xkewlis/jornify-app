import { useMutation, useQueryClient } from '@tanstack/react-query';

import { request } from '@/shared/api/http';

import type { ManualEntryType } from '../attendance.enum';
import { attendanceKeys } from '../attendance.keys';
import { manualEntrySchema } from '../attendance.schema';

export type CreateManualEntryInput = {
  date: string;
  type: ManualEntryType;
  minutes?: number;
  from?: string;
  to?: string;
  note?: string;
};

export function useCreateManualEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateManualEntryInput) => request('/attendance/manual-entries', { method: 'POST', body: input, schema: manualEntrySchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}
