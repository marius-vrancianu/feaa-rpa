import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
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
  const burgerRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the menu on navigation.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // While open: Esc closes (and returns focus to the burger), a click outside the header closes.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); setMenuOpen(false); burgerRef.current?.focus(); }
    };
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey, true); document.removeEventListener('pointerdown', onDown); };
  }, [menuOpen]);

  // Track header height for sticky offsets.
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
        <div className="hdr-tools">
          <button className="qr-btn" onClick={openQr} aria-label="Show QR code for this site">
            <span aria-hidden="true" className="qr-glyph"><span className="f" /><span className="o" /><span className="o" /><span className="f" /></span>
            <span className="qr-btn__label">QR</span>
          </button>
          <button className="theme-tog" onClick={toggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} aria-pressed={dark}>
            <span className={dark ? '' : 'on'}>LIGHT</span>
            <span className={dark ? 'on' : ''}>DARK</span>
          </button>
          <button
            ref={burgerRef} className={'burger' + (menuOpen ? ' open' : '')} onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="main-nav"
          >
            <span aria-hidden="true" className="burger__bars"><span /><span /><span /></span>
          </button>
        </div>
      </div>
      <nav id="main-nav" aria-label="Main" className="main-nav" hidden={!menuOpen}>
        {NAV.map(n => <NavLink key={n.to} to={n.to} end onClick={() => setMenuOpen(false)}>{n.label}</NavLink>)}
      </nav>
    </header>
  );
}
