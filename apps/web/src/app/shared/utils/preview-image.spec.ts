import { previewImage } from './preview-image';

describe('previewImage', () => {
  it('should give the picture of a map', () => {
    expect(previewImage('JAPAN_PREFECTURES')).toBe('https://wanderways.pages.dev/assets/thumbnails/JAPAN_PREFECTURES/preview.jpg');
  });

  it('should give the world for a map without picture, or a page without map', () => {
    expect(previewImage('FRANCE_REGIONS')).toBe('https://wanderways.pages.dev/assets/thumbnails/WORLD_COUNTRIES_ISO3166/preview.jpg');
    expect(previewImage()).toBe(previewImage('WORLD_COUNTRIES_ISO3166'));
  });
});
