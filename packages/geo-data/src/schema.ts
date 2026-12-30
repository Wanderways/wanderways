import { z } from 'zod';

export const LANGUAGES = ['fr', 'en', 'de', 'es', 'pt'] as const;
export type Language = (typeof LANGUAGES)[number];

const text = z
  .string()
  .min(1)
  .refine((value) => value === value.trim(), 'must not start or end with a space');

const perLanguage = <T extends z.ZodTypeAny>(value: T) =>
  z.object({ fr: value, en: value, de: value, es: value, pt: value }).strict();

/** Every accepted spelling, the first one being displayed to the player. */
const spellings = perLanguage(z.array(text).nonempty());
const translation = perLanguage(text);
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must only have lowercase letters, digits and hyphens');

export const territorySchema = z
  .object({
    id: text,
    name: spellings,
    capital: spellings.optional(),
    parent: text.optional(),
    numericCode: text.optional(),
  })
  .strict();

const mapBase = {
  id: z.string().regex(/^[A-Z0-9_]+$/),
  group: text,
  answer: z.enum(['name', 'capital']),
  outline: text,
  /** Its address on the site. Never change a published one: it would break links. */
  slug: perLanguage(slug),
  name: translation,
  description: translation,
  tags: z.array(text),
  sharedAnswers: z.array(text).default([]),
  /** Maps that are not listed can only be opened by their address. */
  listed: z.boolean().default(true),
  /** The map whose photos it shows. Such a map has no tile on the home page, and its list comes last on the page of its group. */
  photosFrom: text.optional(),
};

/** A map either lists its territories or reuses those of another map. */
export const mapSchema = z.union([
  z
    .object({
      ...mapBase,
      /** The short name of its list of territories, to choose it on the page of a group that has several. */
      list: translation.optional(),
      sources: z.array(z.object({ label: text, url: z.string().url() }).strict()).nonempty(),
      territories: z.array(text).nonempty(),
      /** Other areas of the outline to colour with a territory, such as Greenland with Denmark. */
      attached: z.record(text, z.array(text).nonempty()).optional(),
      /** Splits the list by parent, such as the countries by continent, for a list too long to be read at a glance. */
      sectors: z
        .object({
          /** Names the sector of the territories without a parent. It comes last. */
          others: translation.optional(),
          /** The parents that come after the others, instead of in alphabetical order. */
          last: z.array(text).nonempty().optional(),
        })
        .strict()
        .optional(),
    })
    .strict(),
  z.object({ ...mapBase, territoriesFrom: text }).strict(),
]);

/** The maps about the same place, presented together on one page. */
export const mapGroupSchema = z
  .object({
    id: z.string().regex(/^[A-Z0-9_]+$/),
    kind: z.enum(['world', 'continent', 'country']),
    /** Its address on the site, among those of the maps. Never change a published one. */
    slug: perLanguage(slug),
    name: translation,
    description: translation,
    /** The maps that own its lists of territories, in the order shown to the player. */
    lists: z.array(text).nonempty().optional(),
    /** Explains the surprising choices of its list of territories. */
    note: translation.optional(),
    /** The territory whose flag represents the group. */
    flag: text.optional(),
  })
  .strict();

const labelled = z.object({ id: text, name: translation });

export const tagsSchema = z
  .object({
    groups: z.array(labelled.strict()),
    tags: z.array(labelled.extend({ group: text }).strict()),
  })
  .strict();

export type Territory = z.infer<typeof territorySchema>;
export type MapDefinition = z.infer<typeof mapSchema>;
export type Tags = z.infer<typeof tagsSchema>;
export type MapGroup = z.infer<typeof mapGroupSchema>;

export interface GeoData {
  territories: Territory[];
  maps: MapDefinition[];
  mapGroups: MapGroup[];
  tags: Tags;
  /** Ids of the drawable areas of each outline. */
  outlines: Record<string, string[]>;
}
