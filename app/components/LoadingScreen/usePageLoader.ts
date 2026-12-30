import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/** How long the screen takes to cover the old page (.screen in the css). */
const COVER_MS = 350;
/** From the click until the logo is fully drawn. */
const MIN_MS = 1200;
/** Lets the new page find its height and scroll position before it is shown. */
const SETTLE_MS = 400;
/** Never blocks the site longer than this, whatever happens to the new page. */
const MAX_MS = 15000;

const OPEN_PAGE = 'hei:open-page';

/** router.push() with the loading screen. Links do not need it, they get the loading screen by themselves. */
export const openPage = (href: string) => window.dispatchEvent(new CustomEvent(OPEN_PAGE, { detail: href }));

const currentPage = () => window.location.pathname + window.location.search;

/** Where a plain click leads when that is another page of this site, else null. */
function otherPage(event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return null;
  const { origin, pathname, search, hash } = new URL(link.href);
  // Files and the admin dashboard load the normal way.
  if (origin !== window.location.origin || /\.\w+$/.test(pathname) || /^\/(admin|api)(\/|$)/.test(pathname)) return null;
  return pathname === window.location.pathname ? null : pathname + search + hash;
}

/**
 * Covers the old page first, changes the page behind the screen, and uncovers the new one once it is there.
 * Works for links, openPage() and the browser's back and forward buttons.
 */
export function usePageLoader() {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<{ phase: 'intro' | 'cover' | 'leave'; run: number }>({ phase: 'intro', run: 0 });
  const visit = useRef<{ from: string; start: number; restoreY?: number } | null>(null);
  const failsafe = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const scrollPositions = new Map<string, number>();
    let page = currentPage();
    let path = window.location.pathname;
    let coverTimer: ReturnType<typeof setTimeout> | undefined;
    let isReplay = false;

    const uncover = () => {
      visit.current = null;
      setState((previous) => ({ ...previous, phase: 'leave' }));
    };

    const cover = (change: () => void, restoreY?: number) => {
      scrollPositions.set(page, window.scrollY);
      visit.current = { from: path, start: performance.now(), restoreY };
      setState((previous) => ({ phase: 'cover', run: previous.run + 1 }));
      coverTimer = setTimeout(change, COVER_MS);
      clearTimeout(failsafe.current);
      failsafe.current = setTimeout(uncover, MAX_MS);
    };

    const open = (href: string) => {
      if (visit.current) return;
      cover(() => router.push(href));
      const target = new URL(href, window.location.origin);
      page = target.pathname + target.search;
      path = target.pathname;
    };

    const handleClick = (event: MouseEvent) => {
      const href = otherPage(event);
      if (!href) return;
      event.preventDefault();
      open(href);
    };
    const handleOpen = (event: Event) => open((event as CustomEvent<string>).detail);

    // Holds the event back until the screen covers the page, then lets Next.js have it.
    const handlePopState = (event: PopStateEvent) => {
      if (isReplay) return;
      const isOtherPage = window.location.pathname !== path;
      if (!isOtherPage || !event.state || visit.current) {
        // Back during a page change can lead to the page it started from, which never counts as arriving.
        if (visit.current) {
          clearTimeout(failsafe.current);
          failsafe.current = setTimeout(uncover, MIN_MS);
        }
        page = currentPage();
        path = window.location.pathname;
        return;
      }
      event.stopImmediatePropagation();
      cover(() => {
        isReplay = true;
        window.dispatchEvent(new PopStateEvent('popstate', { state: event.state }));
        isReplay = false;
      }, scrollPositions.get(currentPage()) ?? 0);
      page = currentPage();
      path = window.location.pathname;
    };

    // The browser would scroll the old page while it is being covered. A reload still keeps its place.
    const takeScroll = () => { history.scrollRestoration = 'manual'; };
    const returnScroll = () => { history.scrollRestoration = 'auto'; };

    takeScroll();
    document.addEventListener('click', handleClick, true);
    window.addEventListener(OPEN_PAGE, handleOpen);
    window.addEventListener('popstate', handlePopState, true);
    window.addEventListener('pageshow', takeScroll);
    window.addEventListener('pagehide', returnScroll);
    return () => {
      returnScroll();
      clearTimeout(coverTimer);
      clearTimeout(failsafe.current);
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener(OPEN_PAGE, handleOpen);
      window.removeEventListener('popstate', handlePopState, true);
      window.removeEventListener('pageshow', takeScroll);
      window.removeEventListener('pagehide', returnScroll);
    };
  }, [router]);

  // The new page is in place behind the screen.
  useEffect(() => {
    const current = visit.current;
    if (!current || pathname === current.from) return;
    const timer = setTimeout(() => {
      if (current.restoreY !== undefined) window.scrollTo({ top: current.restoreY, behavior: 'instant' });
      clearTimeout(failsafe.current);
      visit.current = null;
      setState((previous) => ({ ...previous, phase: 'leave' }));
    }, Math.max(SETTLE_MS, current.start + MIN_MS - performance.now()));
    return () => clearTimeout(timer);
  }, [pathname]);

  return state;
}
