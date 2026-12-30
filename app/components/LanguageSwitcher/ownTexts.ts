import type { Language } from '../../lib/locale';

/** English text to our own translation. A heading made of several pieces has one entry per piece. */
type Texts = Record<string, string | string[]>;

const FILES: Record<Exclude<Language, 'en'>, () => Promise<{ default: Texts }>> = {
  id: () => import('../../data/translations/id.json'),
  tr: () => import('../../data/translations/tr.json'),
  fa: () => import('../../data/translations/fa.json'),
  ar: () => import('../../data/translations/ar.json'),
  'zh-CN': () => import('../../data/translations/zh-CN.json'),
};

/** Stay as they are in every language. */
const NAMES = new Set([
  'D-8 Halal Expo Indonesia 2027', 'D-8 Halal Expo Indonesia 2026', 'D-8 Halal Expo Indonesia', 'D-8 HEI 2027',
  'D-8 HEI 2026', 'D-8 HEI Talk', 'D-8 HEI TALK', 'HEI', 'D-8', 'ICE BSD', 'MICE', 'B2B', 'skyconnection', 'Skyconnection',
  'US$13,200,915', 'Rp4,500,000', 'US$450', 'Hotel Mulia', 'ARTOTEL Gelora Senayan Jakarta', 'Pertamina', 'Schlumberger',
  'Indosat', 'BPJS Ketenagakerjaan', 'Jl. Gotong Royong I No.50 RT.03/RW.01,', 'Ragunan, Ps. Minggu, Kota Jakarta Selatan,',
  'Daerah Khusus Ibukota Jakarta 12550', 'Jakarta Convention Center', 'Senayan Tennis Indoor Complex', 'AKAAL', 'Akaal',
]);

/** Google takes HEI for "higher education institution", a booth for a kiosk, and business matching for dating. */
const forGoogle = (text: string) =>
  text
    .replace(/(D-8 )?HEI Talk/g, 'the D-8 Halal Expo forum')
    .replace(/ \(HEI\)/g, '')
    .replace(/\bHEI\b/g, 'Halal Expo Indonesia')
    .replace(/\bbusiness matching\b/gi, 'B2B meetings')
    .replace(/\bbooth(s?)\b/gi, 'exhibition stand$1');

const SKIP = 'script, style, svg, font, .notranslate, #google-translate';
const clean = (text: string) => text.replace(/\s+/g, ' ').trim();

function textNodes(root: Element): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes.filter((node) => clean(node.data));
}

/**
 * Puts our own translations on the page and keeps doing so when it changes. Google skips what is done here
 * (translate="no") and translates the rest, so start this before Google Translate.
 */
export async function showOwnTexts(language: Exclude<Language, 'en'>) {
  const { default: texts } = await FILES[language]();
  /** What we wrote, to tell it from new English text that React puts there. */
  const done = new WeakMap<Text, string>();
  const locked = new WeakSet<Element>();

  const write = (node: Text, text: string) => {
    const [, before, after] = node.data.match(/^(\s*)[^]*?(\s*)$/)!;
    const data = before + text + after;
    if (node.data !== data) node.data = data;
    done.set(node, data);
  };

  const isDone = (node: Text) => done.get(node) === node.data || !/\p{L}/u.test(node.data);

  const translate = (element: Element) => {
    if (element.closest(SKIP)) return;
    if (!locked.has(element) && element.closest('[translate="no"]') && !locked.has(element.closest('[translate="no"]')!)) return;

    const heading = element.closest('h1, h2, h3, h4');
    if (heading) {
      const nodes = textNodes(heading);
      const pieces = texts[nodes.map((node) => clean(node.data)).join(' ')];
      if (Array.isArray(pieces) && pieces.length === nodes.length) nodes.forEach((node, index) => write(node, pieces[index]));
    }

    for (const node of element.childNodes) {
      if (!(node instanceof Text) || done.get(node) === node.data) continue;
      const source = clean(node.data);
      const own = texts[source];
      if (typeof own === 'string') write(node, own);
      else if (NAMES.has(source)) {
        done.set(node, node.data);
        // Or Turkish capitals turn INDONESIA into INDONESİA.
        if (element.childNodes.length === 1) element.setAttribute('lang', 'en');
      }
      else {
        const text = forGoogle(node.data);
        if (text !== node.data) node.data = text;
      }
    }

    for (const target of heading && heading !== element ? [element, heading] : [element]) {
      const nodes = textNodes(target);
      if (nodes.some((node) => done.has(node)) && nodes.every(isDone)) {
        locked.add(target);
        target.setAttribute('translate', 'no');
      } else if (locked.delete(target)) target.removeAttribute('translate');
    }
  };

  const visit = (root: Element) => {
    const parents = new Set(textNodes(root).map((node) => node.parentElement!));
    // Twice: an element is only finished once the ones inside it are.
    for (let round = 0; round < 2; round++) parents.forEach(translate);
    for (const input of root.querySelectorAll<HTMLInputElement>('input[placeholder]')) {
      const own = texts[input.placeholder];
      if (typeof own === 'string') input.placeholder = own;
    }
  };

  visit(document.body);
  new MutationObserver((changes) => {
    for (const { type, target, addedNodes } of changes) {
      if (type === 'characterData') {
        if (target.parentElement) translate(target.parentElement);
      } else {
        for (const node of addedNodes) {
          if (node instanceof Element) visit(node);
          else if (node instanceof Text && node.parentElement) translate(node.parentElement);
        }
      }
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
