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
export function EraArt({ art, start }: { art: Art[]; start: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { rootMargin: '0px 0px -50% 0px', threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={'era-art' + (art.every(a => a.fill) ? ' fill' : '') + (shown ? ' is-in' : '')}>
      {art.map((a, k) => {
        const url = `url("${asset(a.src)}")`;
        return (
          <span
            key={a.src}
            className={'era-art__img ' + ((start + k) % 2 === 0 ? 'left' : 'right') + (a.shaded ? ' shaded' : '')}
            style={{
              WebkitMaskImage: url, maskImage: url, ['--k' as string]: k,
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
