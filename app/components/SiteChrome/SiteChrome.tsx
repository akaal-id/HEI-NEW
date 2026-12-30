'use client';

import { usePathname } from 'next/navigation';
import Navbar, { EXHIBITOR_PATH } from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import MobileBottomNav from '../MobileBottomNav/MobileBottomNav';
import ContactButton from '../ContactButton/ContactButton';
import ScrollToTop from '../ScrollToTop/ScrollToTop';
import SmoothScroll from '../SmoothScroll/SmoothScroll';
import LoadingScreen from '../LoadingScreen/LoadingScreen';
import type { SiteSettings } from '../../lib/siteSettings';

interface SiteChromeProps {
  children: React.ReactNode;
  settings: SiteSettings;
}

/** Public-site chrome (navbar, footer, contact rail, etc.) — hidden on /admin, which has its own dashboard shell.
 * Elsewhere, each piece is toggled by the admin-editable settings from /admin/components. */
export default function SiteChrome({ children, settings }: SiteChromeProps) {
  const pathname = usePathname();
  // The registration keeps the navbar and page lines, without the parts that lead away from it.
  const isRegistration = pathname === EXHIBITOR_PATH;

  if (pathname?.startsWith('/admin')) {
    return <>{children}</>;
  }

  return (
    <>
      <SmoothScroll />
      <LoadingScreen />
      <div className="page-guides" aria-hidden="true" />
      {(settings.navbarVisible || isRegistration) && (
        <Navbar
          navMenu={settings.navMenu}
          registerButtonVisible={settings.registerButtonVisible}
        />
      )}
      {children}
      {settings.footerVisible && !isRegistration && <Footer />}
      {settings.navbarVisible && !isRegistration && <MobileBottomNav />}
      {!isRegistration && <ScrollToTop />}
      <ContactButton
        guideVisible={settings.sidebarGuideVisible && !isRegistration}
        scheduleVisible={settings.sidebarScheduleVisible && !isRegistration}
      />
    </>
  );
}
