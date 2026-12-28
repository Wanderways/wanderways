/** The photos of the maps page in 32 pixels, written in the page itself: as files, they would arrive after the real ones. */
import AFRICA from './AFRICA.webp' with { loader: 'dataurl' };
import ASIA from './ASIA.webp' with { loader: 'dataurl' };
import EUROPE from './EUROPE.webp' with { loader: 'dataurl' };
import FRANCE from './FRANCE.webp' with { loader: 'dataurl' };
import JAPAN from './JAPAN.webp' with { loader: 'dataurl' };
import NORTH_AMERICA from './NORTH_AMERICA.webp' with { loader: 'dataurl' };
import OCEANIA from './OCEANIA.webp' with { loader: 'dataurl' };
import SOUTH_AMERICA from './SOUTH_AMERICA.webp' with { loader: 'dataurl' };
import WORLD from './WORLD.webp' with { loader: 'dataurl' };

export const TINY_PHOTOS: Readonly<Partial<Record<string, string>>> = { AFRICA, ASIA, EUROPE, FRANCE, JAPAN, NORTH_AMERICA, OCEANIA, SOUTH_AMERICA, WORLD };
