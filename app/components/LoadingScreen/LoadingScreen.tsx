'use client';

import type { CSSProperties } from 'react';
import { ARCS, DOTS, PETALS, TILES } from './logomark';
import { usePageLoader } from './usePageLoader';
import styles from './LoadingScreen.module.css';

/** The logo draws itself on the first page (css only, so it starts at once and always ends) and on every page change. */
export default function LoadingScreen() {
  const { phase, run } = usePageLoader();

  return (
    <div className={`${styles.screen} ${styles[phase]}`} aria-hidden="true">
      <div className={styles.pulse}>
        {/* A new key starts the drawing again. */}
        <svg key={run} className={styles.logo} viewBox="0 0 1080 1080">
          {[
            { parts: TILES, className: styles.tile },
            { parts: PETALS, className: styles.petal },
            { parts: ARCS, className: styles.arc },
          ].map(({ parts, className }) =>
            parts.map(({ fill, d }) => (
              <path key={d} d={d} fill={fill} stroke={fill} pathLength="1" className={className} />
            )),
          )}
          {DOTS.map(({ fill, x, y }, n) => (
            <circle
              key={n}
              cx={x}
              cy={y}
              r="12.7"
              fill={fill}
              className={styles.dot}
              style={{ '--n': n, transformOrigin: `${x}px ${y}px` } as CSSProperties}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
