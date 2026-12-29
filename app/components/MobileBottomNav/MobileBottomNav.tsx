'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CalendarDays, Home, Phone } from 'lucide-react';
import styles from './MobileBottomNav.module.css';

export default function MobileBottomNav() {
  const pathname = usePathname();

  const isHome = pathname === '/';
  const isGuide = pathname === '/guide' || Boolean(pathname?.startsWith('/guide/'));
  const isSchedule =
    pathname === '/schedule' || Boolean(pathname?.startsWith('/schedule/'));

  return (
    <nav className={styles.nav} aria-label="Mobile navigation">
      <Link
        href="/"
        className={`${styles.item} ${isHome ? styles.itemActive : ''}`}
        aria-current={isHome ? 'page' : undefined}
      >
        <span className={styles.iconWrap} aria-hidden="true">
          <Home className={styles.icon} />
        </span>
        <span className={styles.label}>Home</span>
      </Link>

      <Link
        href="/guide"
        className={`${styles.item} ${isGuide ? styles.itemActive : ''}`}
        aria-current={isGuide ? 'page' : undefined}
      >
        <span className={styles.iconWrap} aria-hidden="true">
          <BookOpen className={styles.icon} />
        </span>
        <span className={styles.label}>Guide</span>
      </Link>

      <Link
        href="/schedule"
        className={`${styles.item} ${isSchedule ? styles.itemActive : ''}`}
        aria-current={isSchedule ? 'page' : undefined}
      >
        <span className={styles.iconWrap} aria-hidden="true">
          <CalendarDays className={styles.icon} />
        </span>
        <span className={styles.label}>Schedule</span>
      </Link>

      <a href="#contact" className={styles.item}>
        <span className={styles.iconWrap} aria-hidden="true">
          <Phone className={styles.icon} />
        </span>
        <span className={styles.label}>Contact</span>
      </a>
    </nav>
  );
}
