import { describe, expect, it } from 'vitest';
import {
  addGame, compareConsistency, consistencyOf, enterText, foundToCount, giveUp, isCounted, newTimeTrial, tick, type LastGames,
} from './index';

const NAMES = ['Ain', 'Lot', 'Var', 'Gers', 'Jura'];

/** A game out of five territories, of which the first ones are found. */
const play = (found: number) => NAMES.slice(0, found).reduce(
  (game, name) => enterText(game, name, 0).game,
  enterText(newTimeTrial(NAMES.map((name) => ({ id: name, answers: [name] }))), 'x', 0).game,
);

describe('counted game', () => {
  it.each([[195, 49], [101, 26], [100, 25], [9, 3]])('asks for a quarter of %i territories, rounded up', (total, expected) => {
    expect(foundToCount(total)).toBe(expected);
  });

  it.each([
    ['given up below a quarter', giveUp(play(1), 1), false],
    ['given up from a quarter', giveUp(play(2), 1), true],
    ['out of time with one territory', tick(play(1), 30_000), true],
    ['out of time with nothing', tick(play(0), 30_000), false],
    ['won', play(5), true],
    ['still going on', play(4), false],
  ])('tells a game %s', (_, game, expected) => {
    expect(isCounted(game)).toBe(expected);
  });
});

describe('consistency', () => {
  it('only keeps the last ten games', () => {
    let lastGames: LastGames = [];
    for (const found of [false, false, ...Array<boolean>(9).fill(true)]) lastGames = addGame(lastGames, found);
    expect(lastGames).toHaveLength(10);
    expect(consistencyOf(lastGames)).toEqual({ found: 9, asked: 10 });
  });

  it('says nothing before two games', () => {
    expect(consistencyOf([])).toBeUndefined();
    expect(consistencyOf([true])).toBeUndefined();
    expect(consistencyOf([true, false])).toEqual({ found: 1, asked: 2 });
  });

  it('puts the least often found first, and the unknown last', () => {
    const [never, half, always] = [{ found: 0, asked: 2 }, { found: 5, asked: 10 }, { found: 3, asked: 3 }];
    expect([undefined, always, half, undefined, never].sort((one, other) => compareConsistency(one, other)))
      .toEqual([never, half, always, undefined, undefined]);
    // sort() never compares undefined itself
    expect(compareConsistency(undefined, never)).toBeGreaterThan(0);
    expect(compareConsistency(never, undefined)).toBeLessThan(0);
    expect(compareConsistency(undefined, undefined)).toBe(0);
  });
});
