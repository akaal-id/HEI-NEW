'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import { LANGUAGES, setSiteLanguage, siteLanguage, type Language } from '../../lib/locale';
import { loadGoogleTranslate } from './googleTranslate';
import { showOwnTexts } from './ownTexts';
import styles from './LanguageSwitcher.module.css';

/** The chosen language; English on the server and until hydration. It only changes with a reload. */
export function useLanguage() {
  const code = useSyncExternalStore(() => () => {}, siteLanguage, () => 'en');
  return LANGUAGES.find((language) => language.code === code)!;
}

/**
 * React reports an error for texts that change before it has taken over their part of the page, and some parts
 * load later. It leaves a __react… key on every element it has taken over.
 * shortcut: that key is React's own detail; without it this only waits the full 4 seconds
 */
async function pageReady() {
  const isTaken = (element: Element) => Object.keys(element).some((key) => key.startsWith('__react'));
  const end = performance.now() + 4000;
  while (performance.now() < end && ![...document.querySelectorAll('main, section, footer')].every(isTaken)) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

const Flag = ({ code }: { code: string }) => (
  <Image src={`/flags/${code}.svg`} alt="" width={20} height={20} unoptimized className={styles.flag} />
);

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const current = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // English visitors never load anything from Google.
  useEffect(() => {
    if (current.code === 'en' || document.documentElement.dataset.language) return;
    // The styles for translated and right-to-left pages follow this.
    document.documentElement.dataset.language = current.code;
    void pageReady()
      .then(() => showOwnTexts(current.code as Exclude<Language, 'en'>))
      .catch(() => {})
      .then(loadGoogleTranslate);
  }, [current.code]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // Or it would close the sidebar as well.
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className={`notranslate ${styles.root} ${className}`}
      translate="no"
      onBlur={(event) => {
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label={`Language: ${current.name}`}
        aria-expanded={isOpen}
        aria-controls="language-menu"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Flag code={current.code} />
        {current.short}
      </button>
      <div id="language-menu" className={styles.menu} hidden={!isOpen}>
        <ul>
          {LANGUAGES.map(({ code, name }) => (
            <li key={code}>
              <button
                type="button"
                lang={code}
                aria-current={code === current.code || undefined}
                onClick={() => (code === current.code ? setIsOpen(false) : setSiteLanguage(code))}
              >
                <Flag code={code} />
                <span>{name}</span>
                {code === current.code && <Check aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
