import { AccentColor } from '@/shared/settings/settings.enum';

import type { Colors } from './colors';

type Tone = Pick<Colors, 'accent' | 'accentSoft' | 'accentInk' | 'onAccent'> & Partial<Pick<Colors, 'lunch' | 'away'>>;

type Accent = { label: string; light: Tone; dark: Tone };

/** Almuerzo en coral cuando el acento es ámbar: cada estado sigue teniendo su propio color. */
const CORAL_LUNCH = { light: '#E5574C', dark: '#EF7A70' };
/** Salida temporal en verde azulado cuando el acento es azul o índigo. */
const TEAL_AWAY = { light: '#2A9D8F', dark: '#5EC4B6' };

/**
 * Acentos de la app. Todos siguen la misma receta que el coral original:
 * `accent` para botones y el tramo de trabajo, `accentSoft` de fondo suave, `accentInk` para texto
 * (contraste AA sobre la superficie) y `onAccent` para el texto encima del botón.
 * Si un acento choca con el color de un estado (almuerzo, salida), ese estado cambia de tono.
 */
export const ACCENTS: Record<AccentColor, Accent> = {
  [AccentColor.CORAL]: {
    label: 'Coral',
    light: { accent: '#E5574C', accentSoft: '#FDEEEC', accentInk: '#B42A20', onAccent: '#FFFFFF' },
    dark: { accent: '#EF7A70', accentSoft: '#2E1A18', accentInk: '#F6A79F', onAccent: '#1C0B09' },
  },
  [AccentColor.PINK]: {
    label: 'Rosado',
    light: { accent: '#DB2777', accentSoft: '#FCE7F3', accentInk: '#9D174D', onAccent: '#FFFFFF' },
    dark: { accent: '#F472B6', accentSoft: '#331626', accentInk: '#F9A8D4', onAccent: '#2A0A1A' },
  },
  [AccentColor.VIOLET]: {
    label: 'Morado',
    light: { accent: '#7C3AED', accentSoft: '#EDE9FE', accentInk: '#5B21B6', onAccent: '#FFFFFF' },
    dark: { accent: '#A78BFA', accentSoft: '#221A38', accentInk: '#C4B5FD', onAccent: '#160B2E' },
  },
  [AccentColor.INDIGO]: {
    label: 'Índigo',
    light: { accent: '#4F46E5', accentSoft: '#E0E7FF', accentInk: '#3730A3', onAccent: '#FFFFFF', away: TEAL_AWAY.light },
    dark: { accent: '#818CF8', accentSoft: '#1C1D3A', accentInk: '#A5B4FC', onAccent: '#0E0F2E', away: TEAL_AWAY.dark },
  },
  [AccentColor.BLUE]: {
    label: 'Azul',
    light: { accent: '#2563EB', accentSoft: '#DBEAFE', accentInk: '#1E40AF', onAccent: '#FFFFFF', away: TEAL_AWAY.light },
    dark: { accent: '#60A5FA', accentSoft: '#142338', accentInk: '#93C5FD', onAccent: '#07172B', away: TEAL_AWAY.dark },
  },
  [AccentColor.MINT]: {
    label: 'Menta',
    light: { accent: '#2EC4A6', accentSoft: '#DDF7F1', accentInk: '#0B7A66', onAccent: '#04261F' },
    dark: { accent: '#5EE0C4', accentSoft: '#12302A', accentInk: '#8BEBD6', onAccent: '#04261F' },
  },
  [AccentColor.GREEN]: {
    label: 'Verde',
    light: { accent: '#16A34A', accentSoft: '#DCFCE7', accentInk: '#166534', onAccent: '#FFFFFF' },
    dark: { accent: '#4ADE80', accentSoft: '#13291B', accentInk: '#86EFAC', onAccent: '#052E16' },
  },
  [AccentColor.AMBER]: {
    label: 'Ámbar',
    light: { accent: '#F59E0B', accentSoft: '#FEF3C7', accentInk: '#92400E', onAccent: '#2A1600', lunch: CORAL_LUNCH.light },
    dark: { accent: '#FBBF24', accentSoft: '#2E2410', accentInk: '#FCD34D', onAccent: '#2A1600', lunch: CORAL_LUNCH.dark },
  },
};

/** El tramo de trabajo siempre va con el acento: es el color "de la app". */
export const withAccent = (base: Colors, tone: Tone): Colors => ({ ...base, ...tone, working: tone.accent });
