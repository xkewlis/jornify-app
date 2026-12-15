import { z } from 'zod';

export const holidaySchema = z.object({ date: z.string(), name: z.string() });
export const holidaysSchema = z.object({ year: z.number(), holidays: z.array(holidaySchema) });

export type Holiday = z.infer<typeof holidaySchema>;
