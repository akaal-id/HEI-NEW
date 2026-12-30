'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { CalendarDays, MapPin } from 'lucide-react';
import Button from '../Button/Button';
import { useThemeSnap } from './useThemeSnap';
import styles from './Hero.module.css';

const SIGN = '/hero/ice-bsd-sign.webp';
const SIGN_SIZES = '(max-width: 768px) 150vw, 80vw';

/** The venue photo with its out-of-focus copy on top. */
function Picture({ priority = false }: { priority?: boolean }) {
  return (
    <>
      <Image src="/hero/ice-bsd-building.webp" alt="" fill sizes="(max-width: 768px) 200vw, (max-width: 1024px) 160vw, 106vw" priority={priority} />
      <Image src="/hero/ice-bsd-building-blur.webp" alt="" fill sizes="50vw" className={styles.soft} />
    </>
  );
}

/** Floor stretch at the end of the camera move; the scale values in Hero.module.css derive from it. */
const DOLLY = 0.768;
/** Highest spot for the theme card in the picture after that move: it may cover the roof's edge, not the masts. */
const CARD_TOP = 0.08;

const progress = (value: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * Copy on top, ICE BSD below it. Scrolling moves one camera towards the sign (--q, 0 to 1), and the hero
 * stays pinned for a moment while it does. It eases out of the pin (--lift) with the camera still moving,
 * so the scroll never seems to stop. Building, floor and sign all follow that same camera.
 * Once it is close, the 2027 theme fades in over the building (--in) and then scrolls away with it.
 */
export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);
  /** Scroll position where the theme is sharp and centred. */
  const themeY = useRef(0);
  useThemeSnap(heroRef, themeY);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const themeBlock = themeRef.current;
    if (!hero || !stage || !scene || !themeBlock || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let start = 0;
    let end = 1;
    let theme = [0, 1];
    let release = 0;
    let ramp = 0;
    let sceneHeight = 1;
    let targetX = 0;
    let mouseX = 0;
    let frame = 0;

    const render = () => {
      frame = 0;
      const q = progress(window.scrollY, start, end);
      mouseX += (targetX - mouseX) * 0.08;
      hero.style.setProperty('--q', q.toFixed(4));
      const themeIn = progress(window.scrollY, theme[0], theme[1]);
      hero.style.setProperty('--in', themeIn.toFixed(3));
      // Speeds the stage up from still to scroll speed around the release, instead of all at once.
      const t = window.scrollY - release;
      const lift = Math.abs(t) < ramp / 2 ? (t + ramp / 2) ** 2 / (2 * ramp) - Math.max(0, t) : 0;
      hero.style.setProperty('--lift', `${-Math.round(lift)}px`);
      hero.style.setProperty('--k', ((q * DOLLY) / sceneHeight).toFixed(8));
      hero.style.setProperty('--m', (mouseX * -0.025).toFixed(5));
      hero.style.setProperty('--sink', `${(Math.min(window.scrollY, end) * 0.33).toFixed(1)}px`);
      // The copy is gone by the time the roof reaches its button, so this follows the picture's size.
      const copyOut = progress(window.scrollY, sceneHeight * 0.12, sceneHeight * 0.45);
      hero.style.setProperty('--out', copyOut.toFixed(3));
      // Invisible buttons must not be clickable.
      hero.toggleAttribute('data-copy-gone', copyOut === 1);
      hero.toggleAttribute('data-theme-shown', themeIn > 0);
      if (Math.abs(targetX - mouseX) > 0.002) requestRender();
    };
    const requestRender = () => {
      frame ||= requestAnimationFrame(render);
    };
    const measure = () => {
      const isMobile = window.matchMedia('(max-width: 768px)').matches;
      // The body keeps this much room for the bottom navigation, when it is shown.
      const bottomNav = parseFloat(getComputedStyle(document.body).paddingBottom);
      const viewHeight = document.documentElement.clientHeight - bottomNav;
      let overflow = stage.offsetHeight - viewHeight;
      const pin = overflow > 0 ? viewHeight * (isMobile ? 0.35 : 0.5) : 0;
      sceneHeight = scene.offsetHeight;
      if (pin) {
        // Puts the theme at the optical centre of the screen (a touch above the middle) as it turns sharp,
        // when the stage has lifted pin / 15. On tall screens the building is too low for that: pin higher up.
        const centre = viewHeight * 0.47 - (viewHeight - sceneHeight) + pin / 15;
        const highest = sceneHeight * CARD_TOP + themeBlock.offsetHeight / 2;
        overflow += Math.ceil(Math.max(0, highest - centre));
        hero.style.setProperty('--theme-y', `${Math.max(centre, highest).toFixed(1)}px`);
      } else hero.style.removeProperty('--theme-y');
      start = Math.max(0, overflow - viewHeight * 0.35);
      release = overflow + pin;
      ramp = pin * 1.2;
      end = pin ? release + ramp / 2 : stage.offsetHeight * 0.6;
      theme = pin
        ? [start + (end - start) * 0.42, release - pin * 0.2]
        : [end * 0.3, end * 0.55];
      themeY.current = Math.ceil(theme[1]);
      hero.style.height = `${stage.offsetHeight + pin}px`;
      stage.style.top = `${Math.min(0, -overflow)}px`;
      requestRender();
    };
    const handlePointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      requestRender();
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(stage);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', requestRender, { passive: true });
    hero.addEventListener('pointermove', handlePointer);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', requestRender);
      hero.removeEventListener('pointermove', handlePointer);
    };
  }, []);

  return (
    <section ref={heroRef} className={styles.hero} id="hero">
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>D-8 Halal Expo Indonesia 2027</p>
          <h1 className={styles.headline}>
            Where Halal{' '}<span>Meets the World</span>
          </h1>
          <div className={styles.info}>
            <p>
              A curated marketplace where halal businesses, qualified buyers, investors, and industry
              leaders meet across one connected platform.
            </p>
            <ul className={styles.details}>
              <li>
                <CalendarDays aria-hidden="true" />
                <span><strong>13–17{' '}<span>October 2027</span></strong>Five days of opportunity</span>
              </li>
              <li>
                <MapPin aria-hidden="true" />
                <span><strong>ICE BSD</strong>BSD City, Tangerang, Indonesia</span>
              </li>
            </ul>
          </div>
          <div>
            <Button href="/register/exhibitor" variant="yellow">Get Early Bird Offer</Button>
          </div>
        </div>

        <div ref={sceneRef} className={styles.scene}>
          <div className={styles.camera}>
            <div className={styles.building} aria-hidden="true">
              <Picture priority />
            </div>
            <div className={styles.floor} aria-hidden="true">
              <Picture />
            </div>
            <div className={styles.sign}>
              <div className={styles.signBox}>
                <Image src={SIGN} alt="" fill sizes={SIGN_SIZES} className={styles.reflection} />
                <Image src={SIGN} alt="Indonesia Convention Exhibition (ICE) BSD" fill sizes={SIGN_SIZES} />
              </div>
            </div>
          </div>
          <div ref={themeRef} className={styles.theme}>
            <p className={styles.themeEyebrow}>2027 Theme</p>
            <h2 className={styles.themeTitle}>
              <span>Strengthening{' '}<b>D-8</b>{' '}Economy Halal Ecosystem</span>{' '}
              <span>Through Global Market Digitalization</span>
            </h2>
            <div className={styles.themeCta}>
              <Button href="/register/exhibitor" variant="yellow">Get Early Bird Offer</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
