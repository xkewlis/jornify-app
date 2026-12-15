import { AccentColor, ThemePreference } from './settings.enum';

/** Lo mismo que aplica el backend cuando el usuario nunca cambió nada. */
export const DEFAULT_SETTINGS = {
  dailyGoalMinutes: 480,
  lunchMinutes: 60,
  timezone: 'America/Lima',
  theme: ThemePreference.SYSTEM,
  accent: AccentColor.CORAL,
  country: 'EC',
} as const;

/** Rangos que acepta el backend. */
export const SETTINGS_LIMITS = {
  dailyGoalMinutes: { min: 60, max: 720, step: 30 },
  lunchMinutes: { min: 0, max: 180, step: 15 },
} as const;

/** Países con feriados disponibles (los que cubre feriados.io), en el orden en que se muestran. */
export const COUNTRIES = [
  { code: 'AR', name: 'Argentina' },
  { code: 'BO', name: 'Bolivia' },
  { code: 'CL', name: 'Chile' },
  { code: 'CO', name: 'Colombia' },
  { code: 'CR', name: 'Costa Rica' },
  { code: 'EC', name: 'Ecuador' },
  { code: 'MX', name: 'México' },
  { code: 'PA', name: 'Panamá' },
  { code: 'PY', name: 'Paraguay' },
  { code: 'PE', name: 'Perú' },
  { code: 'UY', name: 'Uruguay' },
] as const;

export const countryName = (code: string): string => COUNTRIES.find((country) => country.code === code)?.name ?? code;
