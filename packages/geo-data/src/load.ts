import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { z } from 'zod';
import { mapGroupSchema, mapSchema, tagsSchema, territorySchema, type GeoData } from './schema.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUTLINE_SUFFIX = '.svg.json';

const outlineSchema = z.object({
  contentPath: z.array(z.object({ id: z.string() })),
  contentGroup: z.array(z.object({ id: z.string() })),
});

function filesIn(directory: string, suffix: string): string[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith(suffix))
    .sort()
    .map((file) => join(directory, file));
}

function readYaml<T extends z.ZodTypeAny>(file: string, schema: T): z.infer<T> {
  const result = schema.safeParse(parse(readFileSync(file, 'utf8')));
  if (result.success) return result.data;
  const issues = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`${file}\n  ${issues.join('\n  ')}`);
}

function readOutline(file: string): [string, string[]] {
  const outline = outlineSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
  const ids = [...outline.contentPath, ...outline.contentGroup].map((area) => area.id);
  return [basename(file, OUTLINE_SUFFIX), ids.filter(Boolean)];
}

export function loadGeoData(root = ROOT): GeoData {
  return {
    territories: filesIn(join(root, 'data/territories'), '.yaml').flatMap((file) =>
      readYaml(file, z.array(territorySchema)),
    ),
    maps: filesIn(join(root, 'data/maps'), '.yaml').map((file) => readYaml(file, mapSchema)),
    mapGroups: readYaml(join(root, 'data/map-groups.yaml'), z.array(mapGroupSchema)),
    tags: readYaml(join(root, 'data/tags.yaml'), tagsSchema),
    outlines: Object.fromEntries(
      filesIn(join(root, 'outlines'), OUTLINE_SUFFIX).map(readOutline),
    ),
  };
}
