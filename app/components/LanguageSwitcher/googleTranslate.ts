import { LANGUAGES } from '../../lib/locale';

interface TranslateWindow extends Window {
  google?: { translate: { TranslateElement: new (options: object, id: string) => unknown } };
  startGoogleTranslate?: () => void;
}

/**
 * Google swaps text nodes for its own <font> elements. React would crash when it later removes, or inserts
 * before, a node that is no longer there (facebook/react#11538).
 */
function guardReact() {
  const { removeChild, insertBefore } = Node.prototype;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    return child.parentNode === this ? (removeChild.call(this, child) as T) : child;
  };
  Node.prototype.insertBefore = function <T extends Node>(node: T, before: Node | null): T {
    return insertBefore.call(this, node, before?.parentNode === this ? before : null) as T;
  };
}

/**
 * Google's free website widget, without its own menu. It translates to the language in the googtrans cookie.
 * shortcut: if Google's request fails the page stays English until a reload, use a paid translation API if that matters
 */
export function loadGoogleTranslate() {
  const w = window as TranslateWindow;
  if (w.startGoogleTranslate) return;
  guardReact();

  const holder = document.createElement('div');
  holder.id = 'google-translate';
  holder.hidden = true;
  document.body.append(holder);

  w.startGoogleTranslate = () => {
    new w.google!.translate.TranslateElement(
      { pageLanguage: 'en', includedLanguages: LANGUAGES.map(({ code }) => code).join(','), autoDisplay: false },
      holder.id,
    );
  };
  const script = document.createElement('script');
  script.src = 'https://translate.google.com/translate_a/element.js?cb=startGoogleTranslate';
  script.async = true;
  document.head.append(script);
}
