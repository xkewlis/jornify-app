import { ThemePreference } from '@/shared/settings/settings.enum';

/** Zonas que se ofrecen además de la del dispositivo. */
export const TIME_ZONES = [
  'America/Lima',
  'America/Bogota',
  'America/Guayaquil',
  'America/Panama',
  'America/Mexico_City',
  'America/Caracas',
  'America/La_Paz',
  'America/Santiago',
  'America/Argentina/Buenos_Aires',
  'America/Montevideo',
  'America/Asuncion',
  'America/Sao_Paulo',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/Madrid',
  'Europe/London',
  'UTC',
] as const;

export const THEME_OPTIONS = [
  { value: ThemePreference.SYSTEM, label: 'Automático' },
  { value: ThemePreference.LIGHT, label: 'Claro' },
  { value: ThemePreference.DARK, label: 'Oscuro' },
];
