import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Demo } from '../lib/types';

type Theme = 'light' | 'dark';

interface AppState {
  theme: Theme;
  toggleTheme: () => void;
  qrOpen: boolean;
  openQr: () => void;
  videoDemo: Demo | null;
  openVideo: (d: Demo) => void;
  closeModals: () => void;
  modalOpen: boolean;
  toast: string | null;
  showToast: (msg: string) => void;
  hdrH: number;
  setHdrH: (h: number) => void;
}

const Ctx = createContext<AppState | null>(null);

const readTheme = (): Theme => {
  try { return localStorage.getItem('feaa-theme') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [qrOpen, setQrOpen] = useState(false);
  const [videoDemo, setVideoDemo] = useState<Demo | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hdrH, setHdrH] = useState(64);
  const toastT = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1a1714' : '#ededeb');
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(t => {
    const next = t === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('feaa-theme', next); } catch { /* storage unavailable */ }
    return next;
  }), []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToast(null), 6500);
  }, []);

  const closeModals = useCallback(() => { setQrOpen(false); setVideoDemo(null); }, []);
  const modalOpen = qrOpen || !!videoDemo;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && modalOpen) closeModals(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, closeModals]);

  const value = useMemo<AppState>(() => ({
    theme, toggleTheme, qrOpen, openQr: () => setQrOpen(true), videoDemo, openVideo: setVideoDemo,
    closeModals, modalOpen, toast, showToast, hdrH, setHdrH,
  }), [theme, toggleTheme, qrOpen, videoDemo, closeModals, modalOpen, toast, showToast, hdrH]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}
