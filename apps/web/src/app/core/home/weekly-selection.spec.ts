import { weeklySelection } from './weekly-selection';

describe('weeklySelection', () => {
  const maps = ['a', 'b', 'c', 'd', 'e'];
  const on = (date: string) => weeklySelection(maps, 2, Date.parse(date));

  it('should stay the same from Monday to Sunday', () => {
    expect(on('2026-12-27T23:59:59Z')).toEqual(on('2026-12-21T00:00:00Z'));
  });

  it('should show other maps the next week', () => {
    const thisWeek = on('2026-12-27T23:59:59Z');
    expect(on('2026-12-28T00:00:00Z').some(map => thisWeek.includes(map))).toBeFalse();
  });

  it('should never repeat a map', () => {
    expect(weeklySelection(maps, 9, Date.parse('2026-12-23')).sort()).toEqual(maps);
  });
});
