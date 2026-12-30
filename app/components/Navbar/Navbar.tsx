'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { DEFAULT_NAV_MENU, type NavMenuItem, type NavMenuLink } from '../../lib/navMenu';
import Button from '../Button/Button';
import LanguageSwitcher, { useLanguage } from '../LanguageSwitcher/LanguageSwitcher';
import { openPage } from '../LoadingScreen/usePageLoader';
import styles from './Navbar.module.css';

/** Home page sections, in page order. Each id must exist on the home page. */
const HOME_SECTIONS = [
  { id: 'business-matching-intro', label: 'Trade Floor' },
  { id: 'business-matching', label: 'Business Matching' },
  { id: 'milestone', label: 'Milestones' },
  { id: 'audience', label: 'Exhibitor & Visitor' },
  { id: 'packages', label: 'Booth Packages' },
  { id: 'brochure', label: 'Brochure' },
  { id: 'articles', label: 'Articles' },
  { id: 'archive', label: 'HEI 2026 Archive' },
];

/** Has an X instead of the menu, so nothing distracts from the registration. */
export const EXHIBITOR_PATH = '/register/exhibitor';

/** Lets the sidebar start sliding out, and the page unlock, before scrolling. */
const SCROLL_DELAY_MS = 300;

interface NavbarProps {
  navMenu?: NavMenuItem[];
  registerButtonVisible?: boolean;
}

function isPathActive(pathname: string | null, href: string): boolean {
  if (pathname === href) return true;
  if (href === '/') return false;
  return Boolean(pathname?.startsWith(`${href}/`));
}

export default function Navbar({
  navMenu = DEFAULT_NAV_MENU,
  registerButtonVisible = true,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  const language = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [pendingSection, setPendingSection] = useState<{ id: string; isJump: boolean } | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstPath = useRef(pathname);
  const hasHistory = useRef(false);

  useEffect(() => {
    if (pathname !== firstPath.current) hasHistory.current = true;
  }, [pathname]);

  // Slide away on scroll down, come back on scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setIsAtTop(y < 8);
      if (Math.abs(y - lastY) < 4) return;
      setIsHidden(y > lastY && y > 80);
      lastY = y;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock page scroll while the sidebar is open (rule in globals.css); Esc closes it.
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    root.setAttribute('data-menu-open', '');
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      root.removeAttribute('data-menu-open');
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  // Runs once the home page is showing, so it also works for sections picked from another page.
  useEffect(() => {
    if (!pendingSection || pathname !== '/') return;
    const timer = setTimeout(() => {
      const target = document.getElementById(pendingSection.id);
      if (target) {
        // Right after a page change lenis still knows the old page's height, so jumps are left to the browser.
        if (lenis && !pendingSection.isJump) lenis.scrollTo(target, { duration: 1.4 });
        else target.scrollIntoView();
      }
      setPendingSection(null);
    }, SCROLL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pendingSection, pathname, lenis]);

  const close = () => setIsOpen(false);
  const isExit = pathname === EXHIBITOR_PATH;
  // Only these pages start with a background made to show through.
  const isTransparent = isAtTop && (pathname === '/' || isExit) && !isOpen;

  /** Back to the page they came from, or home when they opened the registration directly. */
  const exit = () => {
    if (hasHistory.current || document.referrer.startsWith(`${window.location.origin}/`)) router.back();
    else openPage('/');
  };

  const goToSection = (event: React.MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    close();
    // From another page the loading screen opens the home page, and the section is there when it lifts.
    setPendingSection({ id, isJump: pathname !== '/' });
  };

  const renderLink = (item: NavMenuLink, className: string, parentEnabled = true) =>
    item.enabled && parentEnabled ? (
      <Link
        href={item.href}
        className={className}
        aria-current={isPathActive(pathname, item.href) ? 'page' : undefined}
        onClick={close}
      >
        {item.label}
      </Link>
    ) : (
      <span className={`${className} ${styles.disabled}`} aria-disabled="true">
        {item.label}
      </span>
    );

  const renderPageItem = (item: NavMenuItem) => {
    const children = item.children?.filter((child) => child.visible) ?? [];
    if (children.length === 0) return <li key={item.key}>{renderLink(item, styles.link)}</li>;

    const expanded = openGroup === item.key;
    return (
      <li key={item.key}>
        <button
          type="button"
          className={`${styles.link} ${styles.groupToggle}`}
          aria-expanded={expanded}
          aria-controls={`nav-group-${item.key}`}
          onClick={() => setOpenGroup(expanded ? null : item.key)}
        >
          {item.label}
          <ChevronDown className={styles.chevron} aria-hidden="true" />
        </button>
        <div
          id={`nav-group-${item.key}`}
          className={`${styles.group} ${expanded ? styles.groupOpen : ''}`}
          inert={!expanded}
        >
          <ul className={styles.groupList}>
            {children.map((child) => (
              <li key={child.key}>{renderLink(child, styles.subLink, item.enabled)}</li>
            ))}
          </ul>
        </div>
      </li>
    );
  };

  return (
    <>
      <header
        className={`${styles.navbar} ${isOpen ? styles.open : ''} ${isExit ? styles.exit : ''} ${isTransparent ? styles.transparent : ''} ${isHidden && !isOpen ? styles.hidden : ''}`}
        onFocus={() => setIsHidden(false)}
      >
        <div className={styles.bar}>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-label={isExit ? 'Leave registration' : isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isExit ? undefined : isOpen}
            aria-controls={isExit ? undefined : 'site-sidebar'}
            onClick={isExit ? exit : () => setIsOpen(!isOpen)}
          >
            <span className={styles.strip} />
            <span className={styles.strip} />
          </button>

          <Link href="/" className={styles.logoLink} onClick={close}>
            <Image
              src="/icon/D8 HEI Logo Long.svg"
              alt="D-8 Halal Expo Indonesia 2027"
              width={281}
              height={60}
              className={styles.logo}
              priority
            />
          </Link>

          <div className={styles.actions}>
            <LanguageSwitcher className={styles.language} />
            {registerButtonVisible && (
              /* Its own short translations: Google's can be too long to fit beside the centred logo. */
              <Button href="#contact" size="sm" onDark={isOpen} className={`notranslate ${styles.cta}`} onClick={close}>
                {language.contact}
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className={`${styles.backdrop} ${isOpen ? styles.backdropOpen : ''}`} onClick={close} />

      <nav
        id="site-sidebar"
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}
        aria-label="Main menu"
        inert={!isOpen}
      >
        <p className={styles.eyebrow}>Page</p>
        <ul className={styles.list}>
          {navMenu.filter((item) => item.visible).map(renderPageItem)}
        </ul>

        <p className={styles.eyebrow}>Section</p>
        <ul className={styles.list}>
          {HOME_SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a href={`/#${id}`} className={styles.link} onClick={(event) => goToSection(event, id)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
