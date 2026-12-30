/** Languages on offer. Adding one here makes TypeScript point at every text that still needs it. */
export const LOCALES = { en: 'English', id: 'Indonesia' } as const;

export type Locale = keyof typeof LOCALES;
/** The language of the whole site is the one on <html lang>. Call this in the browser only. */
export const siteLocale = (): Locale => {
  const { lang } = document.documentElement;
  return lang in LOCALES ? (lang as Locale) : 'en';
};

export type LocalText = Record<Locale, string>;
