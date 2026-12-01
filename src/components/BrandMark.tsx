/**
 * Unified "Automatify × FEAA" mark for the site header, traced from the two official logos.
 * Inline so the dark part of the Automatify mark and the × follow the theme ink;
 * the Automatify blue and FEAA burgundy are fixed brand colours (burgundy is lifted
 * slightly in dark mode, see .brand-mark in global.css). Standalone copy with fixed
 * colours: public/images/automatify-x-feaa.svg.
 */
export function BrandMark({ height = 28 }: { height?: number }) {
  return (
    <svg className="brand-mark" viewBox="0 0 266.0 100" height={height} width={height * 266.0 / 100} aria-hidden="true" focusable="false">
      <path className="bm-ink" d="M56.72 0.00 L81.27 0.26 L82.82 6.72 L90.57 26.61 L91.34 30.75 L94.44 37.60 L116.02 100.00 L95.48 100.00 L94.44 98.97 L69.64 25.06 L68.60 23.51 L67.18 23.26 L47.93 23.13Z" />
      <path fill="#2174b8" d="M9.43 53.49 L57.24 53.75 L41.47 99.87 L19.25 99.87 L30.10 74.03 L29.84 72.87 L0.00 72.61Z" />
      <path className="bm-x" fill="none" strokeWidth={5} strokeLinecap="round" d="M138.0 37.0 L164.0 63.0 M164.0 37.0 L138.0 63.0" />
      <path className="bm-feaa" d="M264.23 0.00 L266.02 1.06 L266.02 33.01 L264.56 35.93 L262.93 37.56 L227.81 56.10 L223.83 56.02 L199.84 43.41 L189.11 37.56 L186.02 33.66 L186.02 30.89 L189.27 30.24 L221.31 47.80 L223.42 48.29 L225.05 47.07 L225.05 44.47 L222.93 40.98 L190.57 23.90 L187.00 20.81 L186.02 18.94 L186.02 16.26 L189.27 15.61 L221.39 33.17 L223.18 33.66 L225.05 32.03 L225.05 29.59 L222.44 25.85 L188.62 7.80 L186.02 4.23 L186.02 1.63 L187.24 0.49 L198.05 5.37 L221.96 18.54 L224.15 19.51 L227.81 19.51Z M186.67 43.90 L193.66 46.83 L224.23 63.41 L228.78 62.93 L261.79 44.88 L264.88 44.39 L266.02 45.77 L266.02 47.32 L262.93 51.71 L230.09 69.27 L227.48 71.87 L226.59 74.80 L227.65 77.07 L230.25 77.07 L263.66 59.02 L265.53 59.67 L266.02 62.28 L263.58 66.18 L230.09 83.90 L227.48 86.50 L226.59 89.59 L227.65 91.71 L230.25 91.71 L263.58 73.66 L265.53 74.31 L266.02 76.91 L264.07 80.33 L261.06 82.36 L229.68 99.02 L227.32 100.00 L224.23 100.00 L189.11 81.46 L187.00 79.35 L186.02 77.48 L186.02 44.55Z" />
    </svg>
  );
}
