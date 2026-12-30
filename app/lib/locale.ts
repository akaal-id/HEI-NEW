/** Languages in the navbar. Our own translations (data/translations) go first, Google translates the rest. */
export const LANGUAGES = [
  { code: 'en', short: 'EN', name: 'English', contact: 'Contact Us' },
  { code: 'id', short: 'ID', name: 'Indonesia', contact: 'Kontak' },
  { code: 'tr', short: 'TR', name: 'Türkçe', contact: 'İletişim' },
  { code: 'fa', short: 'FA', name: 'فارسی', contact: 'تماس با ما' },
  { code: 'ar', short: 'AR', name: 'العربية', contact: 'اتصل بنا' },
  { code: 'zh-CN', short: 'ZH', name: '中文', contact: '联系我们' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

/** Google Translate reads the chosen language from this cookie, and may write it itself. */
const COOKIE = 'googtrans';

/** Call this in the browser only. */
export function siteLanguage(): Language {
  const code = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/;]+\/([^;]+)/)?.[1];
  return LANGUAGES.find((language) => language.code === code)?.code ?? 'en';
}

/** Reloads, so every page starts from the original English and React never meets half-translated text. */
export function setSiteLanguage(code: Language) {
  const host = window.location.hostname;
  // Google also sets it on the parent domains, and a leftover there would win.
  const parents = host.split('.').map((_, index, parts) => `; domain=.${parts.slice(index).join('.')}`);
  for (const domain of ['', ...parents]) document.cookie = `${COOKIE}=; path=/; max-age=0${domain}`;
  if (code !== 'en') document.cookie = `${COOKIE}=/en/${code}; path=/; max-age=31536000; samesite=lax`;
  window.location.reload();
}

/** The registration has its own texts in every language. */
export type LocalText = Record<Language, string>;
