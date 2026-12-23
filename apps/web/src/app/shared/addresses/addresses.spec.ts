import { mapLink, slugIn, translateAddress } from './addresses';

describe('addresses', () => {
  it('should lead to a map', () => {
    expect(mapLink('french-departments').join('/')).toBe('//maps/french-departments');
  });

  it('should find the map of an address', () => {
    expect(slugIn('/maps/french-departments?from=home')).toBe('french-departments');
    expect(slugIn('/maps')).toBeUndefined();
    expect(slugIn('/credits')).toBeUndefined();
  });

  it('should translate a page', () => {
    expect(translateAddress('/', 'fr')).toBe('/fr/');
    expect(translateAddress('/maps', 'fr')).toBe('/fr/cartes');
    expect(translateAddress('/credits', 'de')).toBe('/de/quellen');
    expect(translateAddress('/maps/french-departments', 'fr', 'departements-francais')).toBe('/fr/cartes/departements-francais');
  });

  it('should lead to the list of maps when the map is unknown', () => {
    expect(translateAddress('/maps/nowhere', 'es')).toBe('/es/mapas');
  });
});
