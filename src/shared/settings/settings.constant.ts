import { AccentColor, ThemePreference } from './settings.enum';

/** Lo mismo que aplica el backend cuando el usuario nunca cambió nada. */
export const DEFAULT_SETTINGS = {
  dailyGoalMinutes: 480,
  lunchMinutes: 60,
  timezone: 'America/Lima',
  theme: ThemePreference.SYSTEM,
  accent: AccentColor.CORAL,
} as const;

/** Rangos que acepta el backend. */
export const SETTINGS_LIMITS = {
  dailyGoalMinutes: { min: 60, max: 720, step: 30 },
  lunchMinutes: { min: 0, max: 180, step: 15 },
} as const;
