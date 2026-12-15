import { z } from 'zod';

import { AccentColor, ThemePreference } from './settings.enum';

export const settingsSchema = z.object({
  dailyGoalMinutes: z.number().int(),
  lunchMinutes: z.number().int(),
  timezone: z.string().min(1),
  theme: z.enum(ThemePreference),
  // Un color que esta versión no conoce (o un backend que aún no lo manda) cae en el de siempre.
  accent: z.enum(AccentColor).catch(AccentColor.CORAL),
  // Sin país (backend anterior) se usa el de por defecto.
  country: z.string().length(2).catch('EC'),
});

export type Settings = z.infer<typeof settingsSchema>;
