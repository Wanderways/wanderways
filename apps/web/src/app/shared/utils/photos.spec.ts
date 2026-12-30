import { photosOf } from './photos';

describe('photosOf', () => {
  it('should give the photos of the map itself', () => {
    expect(photosOf({ id: 'ASIA' })).toBe('ASIA');
  });

  it('should give the borrowed photos', () => {
    expect(photosOf({ id: 'ASIA_ISO', photosFrom: 'ASIA' })).toBe('ASIA');
  });
});
