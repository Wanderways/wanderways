import { describe, expect, it } from 'vitest';
import { enterText, giveUp, isBetter, newTimeTrial, resultOf } from './index';

const result = (found: number, seconds: number) => ({ found, total: 10, seconds });

describe('result', () => {
  it('counts the territories found and the whole seconds used', () => {
    const territories = ['Loire', 'Ain'].map((name) => ({ id: name, answers: [name] }));
    const { game } = enterText(newTimeTrial(territories), 'Ain', 1_000);
    expect(resultOf(giveUp(game, 4_999), 60_000)).toEqual({ found: 1, total: 2, seconds: 3 });
  });

  it('never counts a negative time, even if the clock of the device is set back', () => {
    const { game } = enterText(newTimeTrial([{ id: 'Ain', answers: ['Ain'] }, { id: 'Lot', answers: ['Lot'] }]), 'Ain', 60_000);
    expect(resultOf(giveUp(game, 1_000), 1_000).seconds).toBe(0);
  });

  it.each([
    ['the first one', result(1, 60), undefined, true],
    ['more territories, even in more time', result(5, 60), result(4, 10), true],
    ['fewer territories, even in less time', result(4, 10), result(5, 60), false],
    ['as many territories in less time', result(5, 59), result(5, 60), true],
    ['as many territories in more time', result(5, 61), result(5, 60), false],
    ['the same again', result(5, 60), result(5, 60), false],
    ['nothing found', result(0, 1), undefined, false],
  ])('compares %s', (_, one, former, expected) => {
    expect(isBetter(one, former)).toBe(expected);
  });
});
