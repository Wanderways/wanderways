import { describe, expect, it } from 'vitest';
import type { GeoData, MapDefinition, MapGroup, Territory } from './schema.js';
import { validate } from './validate.js';

const everywhere = <T>(value: T) => ({ fr: value, en: value, de: value, es: value, pt: value });
const spelled = (...names: [string, ...string[]]) => everywhere(names);

const territory = (id: string, extra: Partial<Territory> = {}): Territory => ({
  id,
  name: spelled(`Name ${id}`),
  capital: spelled(`Capital ${id}`),
  ...extra,
});

const map = (extra: object = {}): MapDefinition => ({
  id: 'MAP',
  group: 'GROUP',
  answer: 'name',
  outline: 'outline',
  slug: everywhere('map'),
  name: everywhere('Map'),
  description: everywhere('A map'),
  tags: [],
  sharedAnswers: [],
  listed: true,
  sources: [{ label: 'Source', url: 'https://example.com' }],
  territories: ['A', 'B'],
  ...extra,
}) as MapDefinition;

const group = (extra: Partial<MapGroup> = {}): MapGroup => ({
  id: 'GROUP',
  kind: 'country',
  slug: everywhere('group'),
  name: everywhere('Group'),
  description: everywhere('A group'),
  ...extra,
});

const data = (extra: Partial<GeoData> = {}): GeoData => ({
  territories: [territory('A'), territory('B')],
  maps: [map()],
  mapGroups: [group()],
  tags: { groups: [], tags: [] },
  outlines: { outline: ['A', 'B'] },
  ...extra,
});

describe('validate', () => {
  it('accepts consistent data', () => {
    expect(validate(data())).toEqual([]);
  });

  it('reports areas attached to an unknown territory, not drawn, or shared by two territories', () => {
    const attached = { A: ['C', 'D'], B: ['C'], Z: ['E'] };
    const outlines = { outline: ['A', 'B', 'C', 'E'] };
    expect(validate(data({ maps: [map({ attached })], outlines }))).toEqual([
      'MAP: attaches areas to Z, which it does not list',
      'MAP: attaches D, which is not drawn',
      'MAP: area C belongs to several territories',
    ]);
  });

  it('reports an address used by two maps', () => {
    const other = map({ id: 'OTHER', slug: { ...everywhere('other'), fr: 'map' }, list: everywhere('Other') });
    expect(validate(data({ maps: [map({ list: everywhere('List') }), other] }))).toEqual(['slug map (fr) is used twice']);
  });

  it('reports a group and a map sharing an address', () => {
    const groups = [group({ slug: { ...everywhere('group'), en: 'map' } })];
    expect(validate(data({ mapGroups: groups }))).toEqual(['slug map (en) is used twice']);
  });

  it('reports unknown groups, groups defined twice and groups without a listed map', () => {
    const problems = validate(
      data({
        maps: [map({ group: 'NOWHERE' })],
        mapGroups: [group(), group({ slug: everywhere('other') })],
      }),
    );
    expect(problems).toEqual([
      'group GROUP is defined twice',
      'group GROUP has no listed map',
      'group GROUP has no listed map',
      'MAP: unknown group NOWHERE',
    ]);
  });

  it('reports a territory listed twice', () => {
    expect(validate(data({ maps: [map({ territories: ['A', 'B', 'A'] })] }))).toEqual([
      'MAP: lists A twice',
    ]);
  });

  it('asks for the name of each list in a group that has several', () => {
    const maps = [map(), map({ id: 'CAPITALS', slug: everywhere('capitals'), answer: 'capital', territories: undefined, territoriesFrom: 'MAP' })];
    delete (maps[1] as { territories?: unknown }).territories;
    expect(validate(data({ maps }))).toEqual([]);
    const other = map({ id: 'OTHER', slug: everywhere('other') });
    expect(validate(data({ maps: [...maps, other] }))).toEqual([
      'group GROUP has several lists: MAP needs a name for its own',
      'group GROUP has several lists: OTHER needs a name for its own',
    ]);
    expect(validate(data({ maps: [map({ list: everywhere('List') }), { ...other, listed: false }] }))).toEqual([]);
    const named = (list: object) => validate(data({ maps: [map({ list: everywhere('List') }), map({ id: 'OTHER', slug: everywhere('other'), list })] }));
    expect(named(everywhere('Other'))).toEqual([]);
    expect(named({ ...everywhere('Other'), de: 'List' })).toEqual(['group GROUP has two lists named List (de)']);
  });

  it('orders all the lists of a group, and only them', () => {
    const maps = [map({ list: everywhere('List') }), map({ id: 'OTHER', slug: everywhere('other'), list: everywhere('Other') })];
    const ordered = (...lists: [string, ...string[]]) => {
      const valid = data({ maps });
      return validate({ ...valid, mapGroups: valid.mapGroups.map((group) => ({ ...group, lists })) });
    };
    expect(ordered('OTHER', 'MAP')).toEqual([]);
    for (const lists of [['MAP'], ['MAP', 'OTHER', 'OTHER'], ['MAP', 'NOWHERE']] as [string, ...string[]][]) {
      expect(ordered(...lists)).toEqual([`group GROUP orders ${lists.join(', ')}, but its lists are MAP, OTHER`]);
    }
  });

  it('only borrows photos from a map that has its own', () => {
    const lender = map({ id: 'LENDER', slug: everywhere('lender'), photosFrom: 'OTHER' });
    expect(validate(data({ maps: [map({ photosFrom: 'NOWHERE' })] })).join()).toContain('NOWHERE has none of its own');
    expect(validate(data({ maps: [map({ photosFrom: 'LENDER' }), lender] })).join()).toContain('LENDER has none of its own');
    expect(validate(data({ maps: [map(), map({ id: 'OTHER', slug: everywhere('other'), photosFrom: 'MAP' })] })).join()).not.toContain('none of its own');
  });

  it('reports territories without a sector, and sectors that do not exist', () => {
    const territories = [territory('A', { parent: 'REGION' }), territory('B'), territory('REGION')];
    const problems = (sectors: object) => validate(data({ territories, maps: [map({ sectors })] })).filter((problem) => problem.includes('sector'));
    expect(problems({ others: everywhere('Others') })).toEqual([]);
    expect(problems({ last: ['ELSEWHERE'] })).toEqual([
      'MAP: B has no parent, so no sector',
      'MAP: puts ELSEWHERE last, which is not one of its sectors',
    ]);
    territories[1] = territory('B', { parent: 'REGION' });
    expect(problems({ others: everywhere('Others') })).toEqual(['MAP: names a sector for territories without a parent, but has none']);
  });

  it('reports unknown territories, parents, tags and outlines', () => {
    const problems = validate(
      data({
        territories: [territory('A', { parent: 'NOWHERE' }), territory('B')],
        maps: [map({ territories: ['A', 'C'], tags: ['TAG'], outline: 'missing' })],
      }),
    );
    expect(problems).toEqual([
      'territory A has an unknown parent NOWHERE',
      'MAP: unknown territory C',
      'MAP: unknown tag TAG',
      'MAP: unknown outline missing',
    ]);
  });

  it('reports an answer designating two territories, whatever its spelling', () => {
    const territories = [
      territory('A', { name: spelled('Saint-Étienne') }),
      territory('B', { name: spelled('saint etienne') }),
    ];
    expect(validate(data({ territories }))).toContain(
      'MAP: "saintetienne" (fr) designates A, B',
    );
    expect(validate(data({ territories, maps: [map({ sharedAnswers: ['Saint-Étienne'] })] }))).toEqual([]);
  });

  it('requires a capital only when it is the expected answer', () => {
    const territories = [territory('A', { capital: undefined }), territory('B')];
    expect(validate(data({ territories }))).toEqual([]);
    expect(validate(data({ territories, maps: [map({ answer: 'capital' })] }))).toEqual([
      'MAP: A has no capital',
    ]);
  });

  it('draws a territory through the territories it contains', () => {
    const territories = [territory('A', { parent: 'REGION' }), territory('B'), territory('REGION')];
    const maps = [map({ territories: ['REGION'] })];
    expect(validate(data({ territories, maps }))).toEqual([]);
    expect(validate(data({ territories, maps, outlines: { outline: ['B'] } }))).toEqual([
      'MAP: REGION cannot be drawn',
    ]);
  });

  it('reports a cycle instead of looping', () => {
    const territories = [territory('A', { parent: 'B' }), territory('B', { parent: 'A' })];
    expect(validate(data({ territories }))).toEqual([
      'territory A is its own ancestor',
      'territory B is its own ancestor',
    ]);
  });
});
