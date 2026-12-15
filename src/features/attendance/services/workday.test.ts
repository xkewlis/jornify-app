import { DayStatus, ManualEntryType, PunchSource, PunchType, SegmentKind } from '../attendance.enum';
import type { ManualEntry, Punch } from '../attendance.schema';

import { allowedActions, buildSegments, estimatedExit, fullDayEntry, summarizeDay } from './workday';

const punch = (type: PunchType, iso: string, originalPunchedAt: Date | null = null): Punch => ({
  uuid: `${type}-${iso}`,
  type,
  punchedAt: new Date(iso),
  date: iso.slice(0, 10),
  time: iso.slice(11, 19),
  source: originalPunchedAt ? PunchSource.EDITED : PunchSource.APP,
  originalPunchedAt,
});

const entry = (type: ManualEntryType, minutes: number): ManualEntry => ({ uuid: type, date: '2026-12-10', type, minutes, from: null, to: null, note: null });

const RULES = { goalMinutes: 480, lunchMinutes: 60 };

// Horas en UTC: 13:00Z = 08:00 en Lima.
const fullDay = [
  punch(PunchType.IN, '2026-12-10T13:01:00Z'),
  punch(PunchType.LUNCH_OUT, '2026-12-10T18:01:00Z'),
  punch(PunchType.LUNCH_IN, '2026-12-10T18:53:00Z'),
  punch(PunchType.OUT, '2026-12-10T22:20:00Z'),
];

describe('workday', () => {
  it('splits the day into work and lunch segments', () => {
    const segments = buildSegments(fullDay, new Date('2026-12-11T00:00:00Z'));

    expect(segments.map((segment) => segment.kind)).toEqual([SegmentKind.WORK, SegmentKind.LUNCH, SegmentKind.WORK]);
    expect(segments.every((segment) => !segment.open)).toBe(true);
  });

  it('sums worked minutes and the balance against 8 h', () => {
    const summary = summarizeDay({ punches: fullDay, manualEntries: [] }, new Date(), RULES);

    expect(summary.workedMinutes).toBe(300 + 207);
    expect(summary.lunchMinutes).toBe(52);
    expect(summary.balanceMinutes).toBe(27);
    expect(summary.hasLunched).toBe(true);
    expect(summary.firstIn?.toISOString()).toBe('2026-12-10T13:01:00.000Z');
  });

  it('keeps the open segment running until now', () => {
    const now = new Date('2026-12-10T15:00:00Z');
    const summary = summarizeDay({ punches: [punch(PunchType.IN, '2026-12-10T13:00:00Z')], manualEntries: [] }, now, RULES);

    expect(summary.segments[0]?.open).toBe(true);
    expect(summary.workedMinutes).toBe(120);
    expect(estimatedExit(DayStatus.WORKING, summary, now, RULES)?.toISOString()).toBe('2026-12-10T21:00:00.000Z');
  });

  it('waits for the whole lunch before estimating the exit', () => {
    const now = new Date('2026-12-10T18:10:00Z');
    const punches = [punch(PunchType.IN, '2026-12-10T13:00:00Z'), punch(PunchType.LUNCH_OUT, '2026-12-10T18:00:00Z')];
    const summary = summarizeDay({ punches, manualEntries: [] }, now, RULES);

    expect(estimatedExit(DayStatus.ON_LUNCH, summary, now, RULES)?.toISOString()).toBe('2026-12-10T22:00:00.000Z');
  });

  it('counts manual entries as worked time and marks edited days', () => {
    const edited = [punch(PunchType.IN, '2026-12-10T13:00:00Z', new Date('2026-12-10T13:08:00Z')), punch(PunchType.OUT, '2026-12-10T17:00:00Z')];
    const summary = summarizeDay({ punches: edited, manualEntries: [entry(ManualEntryType.MEDICAL, 150)] }, new Date(), RULES);

    expect(summary.totalMinutes).toBe(240 + 150);
    expect(summary.edited).toBe(true);
    expect(fullDayEntry({ manualEntries: [entry(ManualEntryType.HOLIDAY, 480)] })?.type).toBe(ManualEntryType.HOLIDAY);
  });

  it('offers lunch only once a day', () => {
    expect(allowedActions(DayStatus.WORKING, false)).toEqual([PunchType.LUNCH_OUT, PunchType.EXIT_OUT, PunchType.OUT]);
    expect(allowedActions(DayStatus.WORKING, true)).toEqual([PunchType.EXIT_OUT, PunchType.OUT]);
    expect(allowedActions(DayStatus.FINISHED, true)).toEqual([]);
  });
});

describe('workday with personal rules', () => {
  it('uses the daily goal and lunch length of the user', () => {
    const rules = { goalMinutes: 360, lunchMinutes: 30 };
    const now = new Date('2026-12-10T18:10:00Z');
    const punches = [punch(PunchType.IN, '2026-12-10T13:00:00Z'), punch(PunchType.LUNCH_OUT, '2026-12-10T18:00:00Z')];
    const summary = summarizeDay({ punches, manualEntries: [] }, now, rules);

    expect(summary.balanceMinutes).toBe(300 - 360);
    // Vuelve a las 18:30Z (30 min de almuerzo) y le falta 1 h.
    expect(estimatedExit(DayStatus.ON_LUNCH, summary, now, rules)?.toISOString()).toBe('2026-12-10T19:30:00.000Z');
  });
});
