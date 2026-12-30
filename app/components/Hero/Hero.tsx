'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { CalendarDays, MapPin } from 'lucide-react';
import Button from '../Button/Button';
import styles from './Hero.module.css';

/** Layered ICE BSD scene. Scroll moves the camera in (--p, 0 to 1), the mouse shifts it slightly (--mx, --my). */
export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    if (!hero || !stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };
    let frame = 0;

    const render = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
      mouse.x += (target.x - mouse.x) * 0.08;
      mouse.y += (target.y - mouse.y) * 0.08;
      stage.style.setProperty('--p', progress.toFixed(4));
      stage.toggleAttribute('data-moved', progress > 0.16);
      stage.style.setProperty('--mx', mouse.x.toFixed(4));
      stage.style.setProperty('--my', mouse.y.toFixed(4));
      if (Math.abs(target.x - mouse.x) + Math.abs(target.y - mouse.y) > 0.002) requestRender();
    };
    const requestRender = () => {
      frame ||= requestAnimationFrame(render);
    };
    const handlePointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
      requestRender();
    };

    render();
    window.addEventListener('scroll', requestRender, { passive: true });
    window.addEventListener('resize', requestRender);
    stage.addEventListener('pointermove', handlePointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestRender);
      window.removeEventListener('resize', requestRender);
      stage.removeEventListener('pointermove', handlePointer);
    };
  }, []);

  return (
    <section ref={heroRef} className={styles.hero} id="hero">
      <div ref={stageRef} className={styles.stage}>
        <h1 className={styles.headline}>
          Where Halal <span>Meets the World</span>
        </h1>

        <div className={styles.building} aria-hidden="true">
          <Image src="/hero/ice-bsd-building-blur.webp" alt="" fill sizes="(max-width: 768px) 150vw, 80vw" priority className={styles.buildingSoft} />
          <Image
            src="/hero/ice-bsd-building.webp"
            alt=""
            fill
            sizes="(max-width: 768px) 210vw, 106vw"
            priority
            className={styles.buildingSharp}
          />
        </div>
        <div className={styles.haze} />

        <div className={styles.sign}>
          <Image
            src="/hero/ice-bsd-sign.webp"
            alt="Indonesia Convention Exhibition (ICE) BSD"
            fill
            sizes="(max-width: 768px) 190vw, 80vw"
            priority
            className={styles.signSharp}
          />
          <Image src="/hero/ice-bsd-sign-blur.webp" alt="" fill sizes="50vw" className={styles.signSoft} />
        </div>

        <div className={styles.copy}>
          <div className={styles.intro}>
            <p>Meet buyers, exhibitors, and investors from the D-8 countries and beyond.</p>
            {/* Opens the contact modal until the early bird link exists. */}
            <Button href="#contact" variant="yellow">Get Early Bird Price</Button>
          </div>
          <ul className={styles.details}>
            <li>
              <CalendarDays aria-hidden="true" />
              <span><strong>13–17 October 2027</strong>Five days of opportunity</span>
            </li>
            <li>
              <MapPin aria-hidden="true" />
              <span><strong>ICE BSD</strong>BSD City, Tangerang, Indonesia</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
