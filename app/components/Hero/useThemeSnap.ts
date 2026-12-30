import { useEffect, type RefObject } from 'react';
import { useLenis } from 'lenis/react';
import type { VirtualScrollData } from 'lenis';

const DURATION_S = 1.3;
/** A trackpad keeps sending events after the fingers lift. They are ignored until this long a pause... */
const QUIET_MS = 120;
/** ...but never longer than this after arriving, so the page does not feel stuck. */
const MAX_HOLD_MS = 500;
/** Coming from below, the snap starts once the hero fills this much of the screen. */
const HERO_SHARE = 0.35;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Scrolling towards the 2027 theme, down from the hero or up from the next section, glides straight to it.
 * Scrolling away from it is free. Only reacts to the visitor's own input, not to menu links or "scroll to top".
 */
export function useThemeSnap(heroRef: RefObject<HTMLElement | null>, themeY: RefObject<number>) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    let isGliding = false;
    let holdUntil = 0;
    let lastInput = 0;
    let direction = 0;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const shouldSnap = () => {
      const hero = heroRef.current;
      const target = themeY.current;
      if (!hero || !target || lenis.isStopped || lenis.prefersReducedMotion) return false;
      const y = window.scrollY;
      if (direction > 0) return y < target - 2;
      return y > target + 2 && y < hero.offsetHeight - window.innerHeight * HERO_SHARE;
    };

    const glide = () => {
      isGliding = true;
      lenis.scrollTo(themeY.current, {
        duration: DURATION_S,
        easing: easeInOut,
        lock: true,
        force: true,
        onComplete: () => {
          isGliding = false;
          holdUntil = performance.now() + MAX_HOLD_MS;
        },
      });
    };

    const handleInput = ({ deltaX, deltaY, event }: VirtualScrollData) => {
      if ((event as MouseEvent).ctrlKey || lenis.isStopped) return;
      const now = performance.now();
      const isQuiet = now - lastInput > QUIET_MS;
      const swallow = () => {
        (event as Event & { lenisStopPropagation?: boolean }).lenisStopPropagation = true;
        if (event.cancelable) event.preventDefault();
      };
      if (deltaY === 0 || Math.abs(deltaX) > Math.abs(deltaY)) return;
      lastInput = now;
      if (isGliding || (now < holdUntil && !isQuiet)) return swallow();
      holdUntil = 0;
      direction = Math.sign(deltaY);
      // A touch scroll the browser already runs cannot be taken over; handleScroll catches it when it ends.
      if (!shouldSnap() || !event.cancelable) return;
      swallow();
      glide();
    };

    const handleScroll = () => {
      clearTimeout(settleTimer);
      if (isGliding || !direction) return;
      settleTimer = setTimeout(() => {
        if (!isGliding && !lenis.isTouching && performance.now() - lastInput < 3000 && shouldSnap()) glide();
        direction = 0;
      }, QUIET_MS);
    };

    const offInput = lenis.on('virtual-scroll', handleInput);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      clearTimeout(settleTimer);
      offInput();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lenis, heroRef, themeY]);
}
