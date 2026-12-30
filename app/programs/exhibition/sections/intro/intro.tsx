'use client';

import { useIntersectionObserver } from '../../../../hooks/useIntersectionObserver';
import styles from './intro.module.css';

export default function IntroSection() {
  const [b2bRef, b2bVisible] = useIntersectionObserver({ threshold: 0.1 });

  return (
    <section className={styles.introSection}>
      
      {/* B2B Segment */}
      <div
        ref={b2bRef as React.RefObject<HTMLDivElement>}
        className={`${styles.introInner} ${b2bVisible ? styles.visible : ''}`}
      >
        <div className={styles.introStatement}>
          <span className={styles.introLabel}>The B2B Engine</span>
          <h2 className={styles.introHeadline}>
            Global Platform for<br />
            <em>Halal Diplomacy</em>{' '}& Economic Growth
          </h2>
        </div>

        <div className={styles.introBody}>
          <p>
            D-8 Halal Expo Indonesia 2026 serves as a strategic global platform dedicated to strengthening collaboration and driving the growth of the global halal economy through robust and sustainable international partnerships.
          </p>
          <p>
            As a part of the D-8 Summit, fully supported by the Ministry of Foreign Affairs of the Republic of Indonesia, this B2B exhibition brings together government leaders and industry players to foster <strong>&ldquo;Halal Diplomacy.&rdquo;</strong> This platform further solidifies Indonesia’s position as a global hub for sustainable halal trade.
          </p>
        </div>
      </div>


    </section>
  );
}
