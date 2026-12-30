'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Calendar } from 'lucide-react';
import ContactModal from '../ContactModal/ContactModal';
import styles from './ContactButton.module.css';

interface ContactButtonProps {
  guideVisible?: boolean;
  scheduleVisible?: boolean;
}

/** The contact popup, opened by any link to #contact, plus the optional Guide and Schedule side buttons. */
export default function ContactButton({
  guideVisible = true,
  scheduleVisible = true,
}: ContactButtonProps) {
  const pathname = usePathname();
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  const isGuide =
    pathname === '/guide' || Boolean(pathname?.startsWith('/guide/'));
  const isSchedule =
    pathname === '/schedule' || Boolean(pathname?.startsWith('/schedule/'));

  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth > 768);
    };

    checkDesktop();
    window.addEventListener('resize', checkDesktop);

    return () => {
      window.removeEventListener('resize', checkDesktop);
    };
  }, []);

  // Any link to #contact opens the contact modal. /register is matched because hero slides saved in the database may still use it.
  useEffect(() => {
    const openContact = (event: MouseEvent) => {
      if (!(event.target as Element).closest('a[href$="#contact"], a[href^="/register"]:not([href="/register/exhibitor"])')) return;
      event.preventDefault();
      setIsContactModalOpen(true);
    };
    // On window, so it comes before the page loader (usePageLoader).
    window.addEventListener('click', openContact, true);
    return () => window.removeEventListener('click', openContact, true);
  }, []);

  const showSideActions = isDesktop && (guideVisible || scheduleVisible);

  return (
    <>
      {showSideActions && <div className={styles.sideActions} aria-label="Quick actions">
        {guideVisible && (
          <Link
            href="/guide"
            className={`${styles.sideButton} ${styles.guideButton} ${isGuide ? styles.guideButtonActive : ''}`}
            aria-current={isGuide ? 'page' : undefined}
          >
            <BookOpen className={styles.buttonIcon} aria-hidden="true" />
            <span className={styles.buttonText}>Guide</span>
          </Link>
        )}

        {scheduleVisible && (
          <Link
            href="/schedule"
            className={`${styles.sideButton} ${styles.scheduleButton} ${isSchedule ? styles.scheduleButtonActive : ''}`}
            aria-current={isSchedule ? 'page' : undefined}
          >
            <Calendar className={styles.buttonIcon} aria-hidden="true" />
            <span className={styles.buttonText}>Schedule</span>
          </Link>
        )}
      </div>}

      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </>
  );
}
