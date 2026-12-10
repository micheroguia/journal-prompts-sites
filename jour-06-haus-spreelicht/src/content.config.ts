import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { LOCALES, type Locale } from './i18n/locales';
import { VIEWS, AMENITIES } from './data/enums';

// Un texte traduit : une chaîne non vide par langue. Une traduction manquante fait échouer la construction.
const localized = () =>
  z.object(Object.fromEntries(LOCALES.map((l) => [l, z.string().min(1)])) as { [K in Locale]: z.ZodString });

const rooms = defineCollection({
  loader: file('src/content/rooms.json'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      order: z.number().int(), // ordre d'affichage (du moins cher au plus cher)
      number: z.string().regex(/^\d{2}$/), // la plaque de porte
      featured: z.boolean().default(false),
      name: localized(),
      teaser: localized(),
      description: localized(), // paragraphes séparés par une ligne vide
      area: z.number().positive(), // m²
      beds: localized(),
      capacity: z.number().int().min(1).max(6),
      view: z.enum(VIEWS),
      amenities: z.array(z.enum(AMENITIES)).min(2),
      rate: z.number().positive(), // euros par nuit, TVA comprise, sans petit-déjeuner
      photos: z.array(z.object({ src: image(), alt: localized() })).length(4),
    }),
});

const places = defineCollection({
  loader: file('src/content/places.json'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      order: z.number().int(),
      name: z.string(),
      minutes: z.number().int().positive(), // à pied depuis l'hôtel
      text: localized(),
      photo: image(),
      alt: localized(),
    }),
});

const reviews = defineCollection({
  loader: file('src/content/reviews.json'),
  schema: z.object({ id: z.string(), order: z.number().int(), quote: localized(), name: z.string(), context: localized() }),
});

const faq = defineCollection({
  loader: file('src/content/faq.json'),
  schema: z.object({ id: z.string(), order: z.number().int(), q: localized(), a: localized() }),
});

// pages légales : un fichier Markdown par page et par langue (src/content/legal/<langue>/<page>.md)
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    locale: z.enum(LOCALES),
    page: z.enum(['imprint', 'privacy']),
  }),
});

export const collections = { rooms, places, reviews, faq, legal };
