'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import styles from './LoadingScreen.module.css';

/** Covers the first paint only; hides as soon as the page is interactive. */
export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const fadeTimeout = setTimeout(() => setIsLoading(false), 0);
    const hideTimeout = setTimeout(() => setIsVisible(false), 300);
    return () => {
      clearTimeout(fadeTimeout);
      clearTimeout(hideTimeout);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={`${styles.loadingScreen} ${!isLoading ? styles.fadeOut : ''}`}>
      <div className={styles.contentContainer}>
        <div className={styles.circlesContainer}>
          {/* Layer 1 - Largest, slowest rotation */}
          <div className={styles.circleLayer1}>
            <Image
              src="/D8-assets/circle_D8.svg"
              alt="Loading Circle 1"
              width={400}
              height={400}
              className={styles.circle}
              priority
            />
          </div>
          
          {/* Layer 2 - Medium, medium rotation */}
          <div className={styles.circleLayer2}>
            <Image
              src="/D8-assets/circle_D8.svg"
              alt="Loading Circle 2"
              width={300}
              height={300}
              className={styles.circle}
              priority
            />
          </div>
          
          {/* Layer 3 - Smallest, fastest rotation */}
          <div className={styles.circleLayer3}>
            <Image
              src="/D8-assets/circle_D8.svg"
              alt="Loading Circle 3"
              width={200}
              height={200}
              className={styles.circle}
              priority
            />
          </div>
        </div>
        <div className={styles.loadingText}>
          connecting globally
          <span className={styles.dots}>
            <span className={styles.dot}>.</span>
            <span className={styles.dot}>.</span>
            <span className={styles.dot}>.</span>
          </span>
        </div>
      </div>
    </div>
  );
}
