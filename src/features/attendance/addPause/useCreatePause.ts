import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { request } from '@/shared/api/http';

import type { PauseType } from '../attendance.enum';
import { attendanceKeys } from '../attendance.keys';
import { punchSchema } from '../attendance.schema';

export type CreatePauseInput = { date: string; type: PauseType; from: string; to: string };

/** Registra después una pausa que no se fichó: la salida y el regreso a sus horas reales. */
export function useCreatePause() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePauseInput) =>
      request('/attendance/pauses', { method: 'POST', body: input, schema: z.object({ punches: z.array(punchSchema) }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}
