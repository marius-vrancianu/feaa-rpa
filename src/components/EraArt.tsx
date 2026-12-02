import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/data';
import type { EraArt as Art } from '../lib/types';

/**
 * Decorative one-colour illustrations shown in the gap after an era.
 * Each SVG is used as a CSS mask filled with the theme's ink colour, so it is
 * black in light mode and white in dark mode whatever colours the file uses.
 * Sides alternate left/right on desktop (by `start`, the running index across
 * all eras); on phones they sit to the right of the rails.
 * The reveal animation is defined once in lecture.css (`--art-reveal-*`).
 */
/** `delay` shifts this row in the shared stagger, e.g. 1 = start one --art-reveal-stagger later. */
export function EraArt({ art, start = 0, variant, delay = 0 }: { art: Art[]; start?: number; variant?: 'card'; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  // Reveal once the era above (the <article> holding this row) has scrolled up to the top of the
  // window, just under the sticky header and the era pill bar, the spot ←/→ jumps land on.
  // The row must also be on screen, so on tall phone eras the fade is not spent out of view.
  useEffect(() => {
    const el = ref.current;
    // The section the art belongs to: its era, or (for card art) the lecture section around it.
    const era = el?.closest('.era, .sec');
    if (!el || !era) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const hdr = document.querySelector('.site-hdr')?.getBoundingClientRect().bottom ?? 0;
      const pill = document.querySelector('.pillbar')?.getBoundingClientRect().height ?? 0;
      const line = hdr + pill + 24;
      const eraTop = era.getBoundingClientRect().top;
      const r = el.getBoundingClientRect();
      const onScreen = r.top < window.innerHeight && r.bottom > hdr;
      if (eraTop <= line && onScreen) { setShown(true); off(); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    const off = () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    check();
    return () => { off(); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={'era-art' + (variant ? ' card-art' : art.every(a => a.fill) ? ' fill' : '') + (shown ? ' is-in' : '')}>
      {art.map((a, k) => {
        const url = `url("${asset(a.src)}")`;
        return (
          <span
            key={a.src}
            className={'era-art__img ' + ((start + k) % 2 === 0 ? 'left' : 'right') + (a.shaded ? ' shaded' : '')}
            style={{
              WebkitMaskImage: url, maskImage: url, ['--k' as string]: k + delay,
              ...(a.scale ? { ['--s' as string]: a.scale } : {}),
              ...(a.width ? { ['--w' as string]: a.width } : {}),
              ...(a.fill ? { aspectRatio: String(a.fill) } : {}),
            }}
          />
        );
      })}
    </div>
  );
}
