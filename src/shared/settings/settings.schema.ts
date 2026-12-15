import { z } from 'zod';

import { ThemePreference } from './settings.enum';

export const settingsSchema = z.object({
  dailyGoalMinutes: z.number().int(),
  lunchMinutes: z.number().int(),
  timezone: z.string().min(1),
  theme: z.enum(ThemePreference),
});

export type Settings = z.infer<typeof settingsSchema>;
