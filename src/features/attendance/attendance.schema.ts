import { z } from 'zod';

import { DayStatus, ManualEntryType, PunchSource, PunchType } from './attendance.enum';

// Respuestas de la API validadas en tiempo de ejecución: si el backend cambia, falla aquí y no en la UI.
export const punchSchema = z.object({
  uuid: z.string(),
  type: z.enum(PunchType),
  punchedAt: z.coerce.date(),
  date: z.string(),
  time: z.string(),
  source: z.enum(PunchSource),
  originalPunchedAt: z.coerce.date().nullable(),
});

export const manualEntrySchema = z.object({
  uuid: z.string(),
  date: z.string(),
  type: z.enum(ManualEntryType),
  minutes: z.number().int(),
  from: z.string().nullable(),
  to: z.string().nullable(),
  note: z.string().nullable(),
});

export const daySchema = z.object({
  date: z.string(),
  status: z.enum(DayStatus).nullable(),
  punches: z.array(punchSchema),
  manualEntries: z.array(manualEntrySchema).default([]),
});

export const rangeSchema = z.object({
  from: z.string(),
  to: z.string(),
  timezone: z.string(),
  days: z.array(daySchema),
});

export const punchRegisteredSchema = z.object({
  punch: punchSchema,
  status: z.enum(DayStatus),
  allowedActions: z.array(z.enum(PunchType)),
});

export const successSchema = z.object({ success: z.literal(true) });

export type Punch = z.infer<typeof punchSchema>;
export type ManualEntry = z.infer<typeof manualEntrySchema>;
export type Day = z.infer<typeof daySchema>;
export type Range = z.infer<typeof rangeSchema>;
