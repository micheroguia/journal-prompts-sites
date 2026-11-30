import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { LOCALES, type Locale } from './i18n/locales';
import { DEALS, TYPES, DISTRICTS, ENERGY_CLASSES, ENERGY_SOURCES, CERTIFICATES } from './data/enums';

// Un texte traduit : une chaîne non vide par langue. Une traduction manquante fait échouer la construction.
const localized = () =>
  z.object(Object.fromEntries(LOCALES.map((l) => [l, z.string().min(1)])) as { [K in Locale]: z.ZodString });
// Une liste traduite : au moins un élément par langue.
const localizedList = () =>
  z.object(Object.fromEntries(LOCALES.map((l) => [l, z.array(z.string().min(1)).min(1)])) as { [K in Locale]: z.ZodArray<z.ZodString> });


const properties = defineCollection({
  loader: file('src/content/properties.json'),
  schema: ({ image }) =>
    z
      .object({
        id: z.string(),
        order: z.number().int(), // 1 = le plus récent
        number: z.string().regex(/^KM-\d{3}$/), // « Objekt-Nr. »
        featured: z.boolean().default(false),
        deal: z.enum(DEALS),
        type: z.enum(TYPES),
        district: z.enum(DISTRICTS),
        title: localized(),
        teaser: localized(),
        description: localized(), // paragraphes séparés par une ligne vide
        highlights: localizedList(),
        price: z.number().positive(), // prix d'achat, ou loyer froid mensuel, en euros
        serviceCharge: z.number().positive().optional(), // charges mensuelles (location)
        area: z.number().positive(), // m²
        plot: z.number().positive().optional(), // terrain, m²
        rooms: z.number().positive(),
        bedrooms: z.number().int().positive(),
        bathrooms: z.number().int().positive(),
        year: z.number().int(),
        renovated: z.number().int().optional(),
        floor: localized(),
        outdoor: localized(),
        available: localized(),
        // mentions obligatoires d'une annonce (GEG § 87) : si l'une manque, la construction échoue
        energy: z.object({
          certificate: z.enum(CERTIFICATES),
          value: z.number().positive(), // kWh/(m²·a)
          source: z.enum(ENERGY_SOURCES),
          year: z.number().int(),
          class: z.enum(ENERGY_CLASSES),
        }),
        photos: z.array(z.object({ src: image(), alt: localized() })).length(4),
      })
      .refine((p) => p.deal === 'kauf' || p.serviceCharge !== undefined, {
        message: 'Une location doit indiquer ses charges (serviceCharge).',
      }),
});

const districts = defineCollection({
  loader: file('src/content/districts.json'),
  schema: ({ image }) =>
    z.object({
      id: z.enum(DISTRICTS),
      order: z.number().int(),
      name: z.string(),
      text: localized(),
      sqm: z.number().positive(), // prix moyen d'exemple, €/m² (sert aussi à l'estimation)
      photo: image(),
      alt: localized(),
    }),
});

const team = defineCollection({
  loader: file('src/content/team.json'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      order: z.number().int(),
      partner: z.boolean().default(false),
      name: z.string(),
      role: localized(),
      bio: localized(),
      languages: localized(),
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
  schema: z.object({ id: z.string(), order: z.number().int(), quote: localized(), name: z.string(), context: localized() }),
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

export const collections = { properties, districts, team, faq, reviews, legal };
