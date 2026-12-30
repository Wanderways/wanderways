import { describe, expect, it } from 'vitest';
import { elapsedMs, enterText, giveUp, newTimeTrial, remainingMs, tick, type Turn } from './index';

const territories = (...names: (string | string[])[]) =>
  names.map((name) => {
    const answers = [name].flat();
    return { id: answers[0]!, answers };
  });

const LOIRES = territories('Loire', 'Loiret', 'Loir-et-Cher', 'Ain');

/** Enters each text in turn, one second apart, the first one at 0. */
function play(names: ReturnType<typeof territories>, ...texts: string[]): Turn {
  return texts.reduce<Turn>(
    (turn, text, index) => enterText(turn.game, text, index * 1000),
    { game: newTimeTrial(names), reaction: { type: 'none' } },
  );
}

const reactionTo = (names: ReturnType<typeof territories>, ...texts: string[]) =>
  play(names, ...texts).reaction;

describe('time', () => {
  it('gives exactly 6 seconds per territory', () => {
    expect(newTimeTrial(LOIRES).durationMs).toBe(24_000);
  });

  it('waits for the first letter', () => {
    const game = newTimeTrial(LOIRES);
    expect(remainingMs(tick(game, 999_999), 999_999)).toBe(24_000);
    expect(enterText(game, ' ', 0).game.status).toBe('ready');

    const started = enterText(game, 'x', 1_000_000).game;
    expect(started.status).toBe('playing');
    expect(remainingMs(started, 1_005_000)).toBe(19_000);
  });

  it('is lost when the time is over, even if nobody was watching the clock', () => {
    const { game } = play(LOIRES, 'x');
    expect(tick(game, 23_999).status).toBe('playing');
    const over = tick(game, 60_000);
    expect(over.status).toBe('timed-out');
    expect(elapsedMs(over, 99_000)).toBe(24_000);
  });

  it('refuses an answer completed too late', () => {
    const { game } = play(LOIRES, 'x');
    expect(enterText(game, 'Ain', 23_999).game.found).toEqual(['Ain']);
    const late = enterText(game, 'Ain', 24_000);
    expect(late.game).toMatchObject({ status: 'timed-out', found: [] });
    expect(late.reaction).toEqual({ type: 'none' });
  });
});

describe('answers', () => {
  it('ignores a wrong answer', () => {
    expect(reactionTo(LOIRES, 'Paris')).toEqual({ type: 'none' });
  });

  it.each([
    ["Côte-d'Or", 'cote d or'],
    ["Côte-d'Or", 'COTEDOR'],
    ["Côte-d'Or", "côte-d'or "],
    ['Saint-Étienne', 'st etienne'],
    ['St. George’s', 'saint georges'],
    ['Sainte-Lucie', 'ste-lucie'],
    ['Straße', 'strasse'],
  ])('accepts %s written %s', (answer, text) => {
    expect(reactionTo(territories(answer, 'Ain'), text).type).toBe('found');
  });

  it.each([
    ['Loiret', 'loir et'],
    ['Loiret', 'loirret'],
    ['Saint-Étienne', 's etienne'],
  ])('does not accept %s written %s', (answer, text) => {
    expect(reactionTo(territories(answer, 'Ain'), text).type).toBe('none');
  });

  it('accepts any answer of a territory', () => {
    const map = territories(['Sucre et La Paz', 'Sucre', 'La Paz'], 'Lima');
    expect(reactionTo(map, 'la paz')).toEqual({ type: 'found', territoryIds: ['Sucre et La Paz'] });
    expect(reactionTo(map, 'la paz', 'sucre').type).toBe('already-found');
  });

  it('finds every territory sharing an answer', () => {
    const map = [
      { id: 'JM', answers: ['Kingston'] },
      { id: 'NF', answers: ['Kingston'] },
      { id: 'FR', answers: ['Paris'] },
    ];
    expect(play(map, 'Kingston').game.found).toEqual(['JM', 'NF']);
  });
});

describe('answers found again', () => {
  it('says nothing while a longer answer remains', () => {
    expect(reactionTo(LOIRES, 'Loire', 'Loire')).toEqual({ type: 'none' });
    expect(reactionTo(LOIRES, 'Loire', 'Loire', 'Loiret').type).toBe('found');
  });

  it('is reported once no longer answer remains', () => {
    expect(reactionTo(LOIRES, 'Loire', 'Loiret', 'Loir-et-Cher', 'Loire')).toEqual({
      type: 'already-found',
      territoryIds: ['Loire'],
    });
  });

  it('lets the player write Loir-et-Cher without stopping at Loiret', () => {
    expect(reactionTo(LOIRES, 'loir et')).toEqual({ type: 'none' });
    expect(reactionTo(LOIRES, 'loir et cher').type).toBe('found');
  });
});

describe('the end of a longer answer', () => {
  const CAPITALS = territories(['Washington D.C.', 'Washington'], ['Teerão', 'Teera'], 'Copenhague', 'Oslo', 'Madrid', 'Sofia');

  /** Types letter by letter, with the field emptied as the game does. "⌫" deletes a letter. */
  function type(names: ReturnType<typeof territories>, text: string) {
    const reactions: string[] = [];
    let game = newTimeTrial(names);
    let field = '';
    for (const letter of text) {
      const typed = letter === '⌫' ? field.slice(0, -1) : field + letter;
      const turn = enterText(game, typed, 0);
      game = turn.game;
      if (turn.reaction.type !== 'none') reactions.push(turn.reaction.type);
      field = turn.reaction.type === 'none' ? typed : '';
    }
    return { found: game.found, field, reactions };
  }

  it('does not stay in the field', () => {
    expect(type(CAPITALS, 'Washington D.C.').field).toBe('');
    expect(type(CAPITALS, 'washingtondc').field).toBe('');
    expect(type(CAPITALS, 'Washington D.C.Washington D.C.').field).toBe('');
    expect(type(territories(['Wake (base militaire, aucune ville)', 'Wake'], 'Ain'), 'Wake (base militaire, aucune ville)').field).toBe('');
    expect(type(territories(['Saint-Martin (France)', 'Saint-Martin'], 'Ain'), 'st martin france').field).toBe('');
  });

  it('takes no letter from the next answer', () => {
    const names = territories(['Washington D.C.', 'Washington'], 'Danemark', 'Dcity');
    expect(type(names, 'WashingtonDanemark').found).toEqual(['Washington D.C.', 'Danemark']);
    expect(type(names, 'WashingtonDcity').found).toEqual(['Washington D.C.', 'Dcity']);
    expect(type(names, 'Washington D.C.Dcity').found).toEqual(['Washington D.C.', 'Dcity']);
  });

  it('gives way to the next answer when another one starts like it', () => {
    expect(type(CAPITALS, 'TeeraOslo').found).toEqual(['Teerão', 'Oslo']);
    for (const next of ['Oslo', 'Madrid', 'Sofia']) {
      expect(type(CAPITALS, `Teerão${next}`)).toMatchObject({ found: ['Teerão', next], field: '' });
    }
  });

  it('lets the player correct a mistake in the next answer', () => {
    expect(type(CAPITALS, 'TeeraOl⌫slo').found).toEqual(['Teerão', 'Oslo']);
    expect(type(CAPITALS, 'TeerãoMe⌫adrid').found).toEqual(['Teerão', 'Madrid']);
    expect(type(CAPITALS, 'Washington D.X⌫C.Oslo').found).toEqual(['Washington D.C.', 'Oslo']);
    expect(type(CAPITALS, 'Teera´').field).toBe('´');
  });

  it('gives no hint: the field is the same whatever remains to be found', () => {
    expect(type(LOIRES, 'Loiret').field).toBe('t');
    expect(type(CAPITALS, 'Teerão').field).toBe('o');
    expect(type(CAPITALS, 'OsloTeerão').field).toBe('o');
  });

  it('is not reported as already found on the way', () => {
    const island = territories(['Sainte-Hélène, Ascension et Tristan da Cunha', 'Sainte-Hélène', 'Ascension'], 'Ain');
    expect(type(island, 'Sainte-Hélène, Ascension et Tristan da Cunha')).toEqual({
      found: ['Sainte-Hélène, Ascension et Tristan da Cunha'],
      field: '',
      reactions: ['found', 'completed', 'completed'], // The comma, then the end
    });
  });

  it('still finds another territory named in it', () => {
    expect(type(territories(['Svalbard et Jan Mayen', 'Svalbard'], 'Jan Mayen'), 'Svalbard Jan Mayen').found).toHaveLength(2);
  });
});

describe('end of the game', () => {
  it('is won once everything is found', () => {
    const { game } = play(territories('Ain', 'Aisne'), 'Ain', 'Aisne');
    expect(game).toMatchObject({ status: 'won', endedAt: 1000 });
    expect(tick(game, 999_999)).toBe(game);
  });

  it('can be given up, but only while playing', () => {
    expect(giveUp(newTimeTrial(LOIRES), 0).status).toBe('ready');
    const { game } = play(LOIRES, 'Ain');
    expect(giveUp(game, 5_000)).toMatchObject({ status: 'given-up', endedAt: 5_000, found: ['Ain'] });
    expect(giveUp(game, 30_000).status).toBe('timed-out');
  });

  it('accepts no more answers', () => {
    const { game } = play(LOIRES, 'Ain');
    const over = giveUp(game, 5_000);
    expect(enterText(over, 'Loire', 6_000)).toEqual({ game: over, reaction: { type: 'none' } });
  });
});
