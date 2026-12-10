// Les langues du site. Ajouter une langue : une entrée ici, une dans astro.config.mjs,
// un fichier de textes (de.ts sert de modèle) et les champs traduits des collections.
export const LOCALES = ['de', 'en', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'de';

export const LOCALE_META: Record<Locale, { label: string; short: string; htmlLang: string; ogLocale: string; intl: string }> = {
  de: { label: 'Deutsch', short: 'DE', htmlLang: 'de-DE', ogLocale: 'de_DE', intl: 'de-DE' },
  en: { label: 'English', short: 'EN', htmlLang: 'en', ogLocale: 'en_GB', intl: 'en-GB' },
  fr: { label: 'Français', short: 'FR', htmlLang: 'fr-FR', ogLocale: 'fr_FR', intl: 'fr-FR' },
};

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);
