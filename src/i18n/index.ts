import {bn} from './bn';
import {en, type TranslationDictionary} from './en';
import {EXTRA_DICTIONARIES} from './extraLocales';

export type SupportedLocale =
  | 'en'
  | 'bn'
  | 'ar'
  | 'es'
  | 'hi'
  | 'fr'
  | 'pt'
  | 'de'
  | 'id';

export interface LocaleDescriptor {
  code: SupportedLocale;
  nativeName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  enabled: boolean;
}

export const LOCALE_REGISTRY: LocaleDescriptor[] = [
  {code: 'en', nativeName: 'English', shortLabel: 'EN', dir: 'ltr', enabled: true},
  {code: 'bn', nativeName: 'বাংলা', shortLabel: 'BN', dir: 'ltr', enabled: true},
  {code: 'ar', nativeName: 'العربية', shortLabel: 'AR', dir: 'rtl', enabled: true},
  {code: 'es', nativeName: 'Español', shortLabel: 'ES', dir: 'ltr', enabled: true},
  {code: 'hi', nativeName: 'हिन्दी', shortLabel: 'HI', dir: 'ltr', enabled: true},
  {code: 'fr', nativeName: 'Français', shortLabel: 'FR', dir: 'ltr', enabled: true},
  {code: 'pt', nativeName: 'Português', shortLabel: 'PT', dir: 'ltr', enabled: true},
  {code: 'de', nativeName: 'Deutsch', shortLabel: 'DE', dir: 'ltr', enabled: true},
  {code: 'id', nativeName: 'Bahasa Indonesia', shortLabel: 'ID', dir: 'ltr', enabled: true},
];

const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  en,
  bn,
  ar: EXTRA_DICTIONARIES.ar,
  es: EXTRA_DICTIONARIES.es,
  hi: EXTRA_DICTIONARIES.hi,
  fr: EXTRA_DICTIONARIES.fr,
  pt: EXTRA_DICTIONARIES.pt,
  de: EXTRA_DICTIONARIES.de,
  id: EXTRA_DICTIONARIES.id,
};

export function getDictionary(locale: SupportedLocale): TranslationDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

export function getLocaleDirection(locale: SupportedLocale): 'ltr' | 'rtl' {
  return LOCALE_REGISTRY.find((item) => item.code === locale)?.dir ?? 'ltr';
}
