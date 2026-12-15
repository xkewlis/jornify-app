import { workdaysBetween } from './workdays';

describe('workdaysBetween', () => {
  it('counts Monday to Friday and skips holidays', () => {
    // Diciembre 2026: el 8 (martes) es feriado; el 12 y 13 son fin de semana.
    const holidays = new Map([['2026-12-08', 'Inmaculada Concepción']]);
    expect(workdaysBetween('2026-12-07', '2026-12-13', holidays)).toEqual(['2026-12-07', '2026-12-09', '2026-12-10', '2026-12-11']);
  });

  it('is empty for an inverted range', () => {
    expect(workdaysBetween('2026-12-10', '2026-12-01', new Map())).toEqual([]);
  });
});
