import { weeklySelection } from './weekly-selection';

describe('weeklySelection', () => {
  const maps = ['a', 'b', 'c', 'd', 'e'];
  const on = (date: string) => weeklySelection(maps, 2, Date.parse(date));

  it('should stay the same from Monday to Sunday', () => {
    expect(on('2026-12-27T23:59:59Z')).toEqual(on('2026-12-21T00:00:00Z'));
  });

  it('should show other maps the next week', () => {
    const thisWeek = on('2026-12-27T23:59:59Z');
    expect(on('2026-12-28T00:00:00Z').some(map => thisWeek.includes(map))).toBe(false);
  });

  it('should show every map in turn, whatever their number', () => {
    for (const count of [4, 18, 20, 23, 24]) {
      const many = Array.from({ length: count }, (_, index) => index);
      const weeks = Array.from({ length: Math.ceil(count / 4) }, (_, week) => weeklySelection(many, 4, Date.parse('2026-12-28') + week * 7 * 24 * 60 * 60 * 1000));
      expect(new Set(weeks.flat()).size, `${count} maps`).toBe(count);
    }
  });

  it('should never repeat a map', () => {
    expect(weeklySelection(maps, 9, Date.parse('2026-12-23')).sort()).toEqual(maps);
  });
});
