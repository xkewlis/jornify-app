import { formatDuration, formatTimer, minutesOfDay, timeOfMinutes } from './duration';

describe('formatDuration', () => {
  it('shows hours and minutes in words', () => {
    expect(formatDuration(38 * 60 + 24)).toBe('38 h 24 min');
    expect(formatDuration(480)).toBe('8 h');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(0)).toBe('0 min');
  });

  it('adds the sign when asked', () => {
    expect(formatDuration(24, { signed: true })).toBe('+24 min');
    expect(formatDuration(-65, { signed: true })).toBe('−1 h 5 min');
  });
});

describe('time helpers', () => {
  it('formats the live timer', () => {
    expect(formatTimer(6 * 3600 + 24 * 60 + 18)).toBe('06:24:18');
    expect(formatTimer(-5)).toBe('00:00:00');
  });

  it('converts between HH:mm and minutes', () => {
    expect(minutesOfDay('09:30')).toBe(570);
    expect(timeOfMinutes(570)).toBe('09:30');
    expect(timeOfMinutes(24 * 60)).toBe('23:59');
  });
});
