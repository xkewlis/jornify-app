import { addDays, addMonths, clockOf, dateOf, eachDay, endOfMonth, longDay, monthLabel, setTimeZone, startOfWeek, timeZoneLabel, weekdayIndex } from './date';

describe('date helpers (America/Lima)', () => {
  it('uses the Lima calendar day, not UTC', () => {
    // 2026-12-11 03:00 UTC is still the 10th in Lima (UTC-5).
    expect(dateOf(new Date('2026-12-11T03:00:00Z'))).toBe('2026-12-10');
    expect(clockOf(new Date('2026-12-11T13:05:00Z'))).toBe('08:05');
  });

  it('moves across months and weeks', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-01');
    expect(endOfMonth('2026-02-10')).toBe('2026-02-28');
    expect(weekdayIndex('2026-12-11')).toBe(4);
    expect(startOfWeek('2026-12-11')).toBe('2026-12-07');
    expect(eachDay('2026-12-07', '2026-12-09')).toEqual(['2026-12-07', '2026-12-08', '2026-12-09']);
  });

  it('formats labels in Spanish', () => {
    expect(longDay('2026-12-10')).toBe('Jueves 10 de diciembre');
    expect(monthLabel('2026-12-01')).toBe('Diciembre 2026');
  });
});

describe('user time zone', () => {
  afterEach(() => setTimeZone('America/Lima'));

  it('computes days and clocks in the zone of the user', () => {
    const instant = new Date('2026-12-11T03:30:00Z');
    expect(dateOf(instant)).toBe('2026-12-10');

    setTimeZone('Europe/Madrid');
    expect(dateOf(instant)).toBe('2026-12-11');
    expect(clockOf(instant)).toBe('04:30');
  });

  it('labels a zone with its city and UTC offset', () => {
    expect(timeZoneLabel('America/Lima')).toBe('Lima · GMT-5');
    expect(timeZoneLabel('America/Argentina/Buenos_Aires')).toBe('Buenos Aires · GMT-3');
    expect(timeZoneLabel('UTC')).toBe('UTC · GMT');
  });
});
