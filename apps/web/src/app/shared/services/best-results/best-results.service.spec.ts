import { BestResultsService } from './best-results.service';

const KEY = 'wanderways.best-results';
const result = (found: number, seconds: number, total = 10) => ({ found, total, seconds });

describe('BestResultsService', () => {
  const results = new BestResultsService();

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should keep the best result of each map, and tell the former one', () => {
    expect(results.isEmpty).toBe(true);
    expect(results.keep('JAPAN', result(4, 60))).toBeUndefined();
    expect(results.keep('JAPAN', result(6, 90))).toEqual(result(4, 60));
    expect(results.keep('JAPAN', result(5, 10))).toEqual(result(6, 90));
    results.keep('WORLD', result(1, 5));
    expect(results.of('JAPAN', 10)).toEqual(result(6, 90));
    expect(results.of('WORLD', 10)).toEqual(result(1, 5));
    expect(results.isEmpty).toBe(false);
  });

  it('should forget the result of a map whose number of territories changed', () => {
    results.keep('JAPAN', result(10, 60));
    expect(results.of('JAPAN', 11)).toBeUndefined();
    results.keep('JAPAN', result(2, 60, 11));
    expect(results.of('JAPAN', 11)).toEqual(result(2, 60, 11));
  });

  it('should erase everything', () => {
    results.keep('JAPAN', result(4, 60));
    results.erase();
    expect(results.isEmpty).toBe(true);
    expect(localStorage.length).toBe(0);
  });

  it.each(['not json', 'null', '[1]', '"text"', '{"JAPAN":null}', '{"JAPAN":{"found":"4"}}', '{"JAPAN":{"found":4,"total":10,"seconds":-60}}'])('should ignore %s', stored => {
    localStorage.setItem(KEY, stored);
    expect(results.of('JAPAN', 10)).toBeUndefined();
    results.keep('JAPAN', result(4, 60));
    expect(results.of('JAPAN', 10)).toEqual(result(4, 60));
  });

  it('should let the game go on when the browser refuses to keep anything', () => {
    for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new DOMException('refused'); });
    }
    expect(results.keep('JAPAN', result(4, 60))).toBeUndefined();
    expect(results.of('JAPAN', 10)).toBeUndefined();
    expect(() => results.erase()).not.toThrow();
  });
});
