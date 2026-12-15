import { AccentColor } from '@/shared/settings/settings.enum';

import { ACCENTS, withAccent } from './accents';
import { palette } from './colors';

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};
const contrast = (a: string, b: string): number => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05);
};

describe.each(Object.values(AccentColor))('accent %s', (accent) => {
  it.each(['light', 'dark'] as const)('is readable in %s mode', (mode) => {
    const colors = withAccent(palette[mode], ACCENTS[accent][mode]);
    // Texto de acento (enlaces, etiquetas) sobre la tarjeta y el fondo: AA.
    expect(contrast(colors.accentInk, colors.surface)).toBeGreaterThanOrEqual(4.5);
    // Texto del botón (16 px seminegrita) sobre el acento: AA para texto grande.
    expect(contrast(colors.onAccent, colors.accent)).toBeGreaterThanOrEqual(3);
  });

  it('keeps work, lunch and away in different colors', () => {
    for (const mode of ['light', 'dark'] as const) {
      const colors = withAccent(palette[mode], ACCENTS[accent][mode]);
      expect(new Set([colors.working, colors.lunch, colors.away]).size).toBe(3);
    }
  });
});
