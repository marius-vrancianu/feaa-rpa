import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from './AppContext';
import { AutomatifyLogo } from './Logos';

export const NAV = [
  { to: '/', label: 'The Lecture' },
  { to: '/team', label: 'Team & Delivery' },
  { to: '/feasibility', label: 'Feasibility Matrix' },
  { to: '/resources', label: 'Platforms & Start' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const { theme, toggleTheme, openQr, setHdrH } = useApp();
  const ref = useRef<HTMLElement>(null);

  // Track header height (it wraps to two rows on narrow screens) for sticky offsets.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const h = el.offsetHeight;
      setHdrH(h);
      document.documentElement.style.setProperty('--hdr-h', h + 'px');
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [setHdrH]);

  const dark = theme === 'dark';
  return (
    <header ref={ref} className="site-hdr">
      <div className="site-hdr__in">
        <Link to="/" className="brand" aria-label="FEAA RPA lecture — home">
          <AutomatifyLogo height={22} alt="Automatify" />
          <span className="badge-mono">FEAA Lecture</span>
        </Link>
        <nav aria-label="Main" className="main-nav">
          {NAV.map(n => <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>)}
        </nav>
        <div className="hdr-tools">
          <button className="qr-btn" onClick={openQr} aria-label="Show QR code for this site">
            <span aria-hidden="true" className="qr-glyph"><span className="f" /><span className="o" /><span className="o" /><span className="f" /></span>
            <span>QR</span>
          </button>
          <button className="theme-tog" onClick={toggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} aria-pressed={dark}>
            <span className={dark ? '' : 'on'}>LIGHT</span>
            <span className={dark ? 'on' : ''}>DARK</span>
          </button>
        </div>
      </div>
    </header>
  );
}
