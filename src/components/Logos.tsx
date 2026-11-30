import { useState } from 'react';
import logoInk from '../assets/automatify-logo-ink.png';
import { asset } from '../lib/data';

export function AutomatifyLogo({ height, alt = 'Automatify AG', className }: { height: number; alt?: string; className?: string }) {
  return <img src={logoInk} alt={alt} className={className} style={{ height, width: 'auto', display: 'block', filter: 'var(--logo-filter)' }} />;
}

/**
 * FEAA UAIC logo, self-hosted at public/images/feaa-logo.png.
 * If that file is missing, a typographic badge is shown instead so the layout never breaks.
 */
export function FeaaLogo({ height, pad }: { height: number; pad: string }) {
  const [failed, setFailed] = useState(false);
  const alt = 'FEAA, Alexandru Ioan Cuza University of Iași';
  return (
    <span className="feaa-logo" style={{ padding: pad }}>
      {failed ? (
        <span className="feaa-logo__text" role="img" aria-label={alt} style={{ fontSize: height * 0.52, minHeight: height, display: 'grid', alignContent: 'center' }}>
          FEAA<small>UAIC Iași</small>
        </span>
      ) : (
        <img src={asset('images/feaa-logo.png')} alt={alt} style={{ height }} onError={() => setFailed(true)} />
      )}
    </span>
  );
}
