import { parseClock, parseInteger } from './duration';

describe('parseClock', () => {
  it.each([
    ['13:07', 787],
    ['13.07', 787],
    ['1307', 787],
    ['13', 780],
    ['9:5', 545],
    [' 08:30 ', 510],
    ['0:00', 0],
  ])('reads %s', (text, minutes) => {
    expect(parseClock(text)).toBe(minutes);
  });

  it.each(['24:00', '12:60', 'ab', '', '1:2:3'])('rejects %s', (text) => {
    expect(parseClock(text)).toBeNull();
  });
});

describe('parseInteger', () => {
  it('reads whole numbers and rejects the rest', () => {
    expect(parseInteger('08')).toBe(8);
    expect(parseInteger('-1')).toBeNull();
    expect(parseInteger('7.5')).toBeNull();
  });
});
