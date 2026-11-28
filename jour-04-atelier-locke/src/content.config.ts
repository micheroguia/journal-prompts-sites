import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { LOCALES, type Locale } from './i18n/locales';

// Un texte traduit : une chaîne non vide par langue. Une traduction manquante fait échouer la construction.
const localized = () =>
  z.object(Object.fromEntries(LOCALES.map((l) => [l, z.string().min(1)])) as { [K in Locale]: z.ZodString });

export const CATEGORIES = ['schnitt', 'farbe', 'pflege', 'styling', 'herren'] as const;
export const STYLES = ['schnitt', 'farbe', 'locken', 'herren'] as const;

const services = defineCollection({
  loader: file('src/content/services.json'),
  schema: z.object({
    id: z.string(),
    order: z.number().int(),
    category: z.enum(CATEGORIES),
    featured: z.boolean().default(false),
    name: localized(),
    note: localized(),
    duration: z.number().int().positive(), // minutes
    priceFrom: z.number().positive(), // euros
  }),
});

const team = defineCollection({
  loader: file('src/content/team.json'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      order: z.number().int(),
      name: z.string(),
      role: localized(),
      bio: localized(),
      categories: z.array(z.enum(CATEGORIES)).min(1),
      photo: image(),
      alt: localized(),
    }),
});

const looks = defineCollection({
  loader: file('src/content/looks.json'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      order: z.number().int(),
      style: z.enum(STYLES),
      title: localized(),
      by: z.string(), // id d'une personne de l'équipe
      photo: image(),
      alt: localized(),
    }),
});

const faq = defineCollection({
  loader: file('src/content/faq.json'),
  schema: z.object({ id: z.string(), order: z.number().int(), q: localized(), a: localized() }),
});

const reviews = defineCollection({
  loader: file('src/content/reviews.json'),
  schema: z.object({ id: z.string(), order: z.number().int(), quote: localized(), name: z.string(), service: localized() }),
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

export const collections = { services, team, looks, faq, reviews, legal };
