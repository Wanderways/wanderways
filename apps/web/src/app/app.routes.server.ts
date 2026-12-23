import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RenderMode, ServerRoute } from '@angular/ssr';
import { MAPS_PATH } from './shared/addresses/addresses';

/** The geo-data export, read at build time from the folder the site serves (see external/README.md). */
const GEO_DATA = join(process.cwd(), 'external/geo-data');

/** Every map and group of this build's language. Maps that are not listed can be opened too, so read the folder. */
function slugs(): { slug: string }[] {
  const language = ($localize.locale ?? 'en').slice(0, 2);
  const maps = readdirSync(join(GEO_DATA, language, 'maps')).map(file => file.replace('.json', ''));
  const groups: { slug: string }[] = JSON.parse(readFileSync(join(GEO_DATA, language, 'map-groups.json'), 'utf8'));
  return [...maps, ...groups.map(({ slug }) => slug)].map(slug => ({ slug }));
}

/** Every page is generated at build time: the site stays static (docs/adr/0005-adresses-et-referencement.md). */
export const serverRoutes: ServerRoute[] = [
  {
    path: `${MAPS_PATH}/:slug`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => slugs()
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
