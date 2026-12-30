'use client';

import { useEffect } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

const OPTIONS = {
  // Pauses while html is overflow: hidden (open sidebar or modal, see globals.css).
  autoToggle: true,
  // Lets modals and the sidebar scroll their own content.
  allowNestedScroll: true,
  stopInertiaOnNavigate: true,
  // Arrow keys, space and page up/down scroll smoothly too, and reach the theme snap in the hero.
  smoothKeyboard: true,
};

/** Site-wide smooth scrolling, including same-page #anchor links. */
export default function SmoothScroll() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const scrollToAnchor = (event: MouseEvent) => {
      // #contact opens the contact modal instead (ContactButton prevents the default).
      if (event.defaultPrevented) return;
      const hash = (event.target as Element).closest('a[href^="#"]')?.getAttribute('href');
      const target = hash && document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target);
    };
    document.addEventListener('click', scrollToAnchor);
    return () => document.removeEventListener('click', scrollToAnchor);
  }, [lenis]);

  return <ReactLenis root options={OPTIONS} />;
}
