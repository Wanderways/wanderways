import { ConsistencyService } from './consistency.service';

const KEY = 'wanderways.consistency';

describe('ConsistencyService', () => {
  const consistency = new ConsistencyService();
  const ofKenya = () => consistency.of('name', ['KE']).get('KE');

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should share a territory between maps, from its second game', () => {
    consistency.add('name', ['KE', 'TD'], ['KE']);
    expect(consistency.of('name', ['KE', 'TD']).size).toBe(0);
    consistency.add('name', ['KE', 'FR'], []);
    expect([...consistency.of('name', ['KE', 'TD', 'FR'])]).toEqual([['KE', { found: 1, asked: 2 }]]);
  });

  it('should count names and capitals apart', () => {
    consistency.add('name', ['KE'], ['KE']);
    consistency.add('capital', ['KE'], []);
    consistency.add('capital', ['KE'], []);
    expect(ofKenya()).toBeUndefined();
    expect(consistency.of('capital', ['KE']).get('KE')).toEqual({ found: 0, asked: 2 });
  });

  it('should only keep the last ten games', () => {
    consistency.add('name', ['KE'], []);
    for (let game = 0; game < 10; game++) consistency.add('name', ['KE'], ['KE']);
    expect(ofKenya()).toEqual({ found: 10, asked: 10 });
  });

  it('should erase everything', () => {
    expect(consistency.isEmpty).toBe(true);
    consistency.add('name', ['KE'], ['KE']);
    expect(consistency.isEmpty).toBe(false);
    consistency.erase();
    expect(consistency.isEmpty).toBe(true);
    expect(localStorage.length).toBe(0);
  });

  it.each(['not json', '[1]', '{"name":null}', '{"name":["01"]}', '{"name":{"KE":3}}', '{"name":{"KE":"01x"}}'])('should ignore %s', stored => {
    localStorage.setItem(KEY, stored);
    expect(ofKenya()).toBeUndefined();
    consistency.add('name', ['KE'], ['KE']);
    consistency.add('name', ['KE'], ['KE']);
    expect(ofKenya()).toEqual({ found: 2, asked: 2 });
  });

  it('should let the game go on when the browser refuses to keep anything', () => {
    for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new DOMException('refused'); });
    }
    expect(() => consistency.add('name', ['KE'], ['KE'])).not.toThrow();
    expect(ofKenya()).toBeUndefined();
    expect(() => consistency.erase()).not.toThrow();
  });
});
