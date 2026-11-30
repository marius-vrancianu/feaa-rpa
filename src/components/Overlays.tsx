import { useEffect, useRef, type ReactNode } from 'react';
import { site } from '../lib/data';
import { useApp } from './AppContext';
import { QrCode } from './QrCode';

/** Modal shell: backdrop click closes, focus moves into the dialog and returns on close. */
function Dialog({ label, width, children, className = '', style }: { label: string; width: number; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const { closeModals } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <div className="overlay" onClick={closeModals}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={'dialog ' + className}
        onClick={e => e.stopPropagation()} style={{ width: `min(100%, ${width}px)`, ...style }}>
        {children}
      </div>
    </div>
  );
}

export function Overlays() {
  const { qrOpen, videoDemo, closeModals, toast } = useApp();
  return (
    <>
      {toast && (
        <div role="status" className="toast"><span aria-hidden="true" style={{ color: 'var(--ai)' }}>●</span><span>{toast}</span></div>
      )}
      {videoDemo && videoDemo.videoUrl && (
        <Dialog label={videoDemo.title} width={1040}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 12px 12px 20px', borderBottom: '1px solid var(--line)' }}>
            <div style={{ fontWeight: 700, lineHeight: 1.3 }}>{videoDemo.title}</div>
            <button className="icon-btn" onClick={closeModals} aria-label="Close video">×</button>
          </div>
          <div style={{ aspectRatio: '16 / 9', background: '#000' }}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoDemo.videoUrl}?start=${videoDemo.start || 0}&autoplay=1&rel=0`}
              title={videoDemo.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
              style={{ width: '100%', height: '100%', border: 0, display: 'block' }} />
          </div>
          <div style={{ padding: '12px 20px', fontSize: 15, color: 'var(--ink-2)' }}>
            Video not loading?{' '}
            <a href={`https://www.youtube.com/watch?v=${videoDemo.videoUrl}${videoDemo.start ? `&t=${videoDemo.start}s` : ''}`} target="_blank" rel="noopener">Open on YouTube ↗</a>
          </div>
        </Dialog>
      )}
      {qrOpen && (
        <Dialog label="QR code" width={440} style={{ boxSizing: 'border-box', padding: 28, display: 'grid', gap: 18, justifyItems: 'center', textAlign: 'center' }}>
          <div className="label">Scan to follow along</div>
          <div className="qr-box" style={{ width: 'min(70vw, 300px)', aspectRatio: '1', padding: 14, boxSizing: 'border-box' }}>
            <QrCode value={site.siteUrl} label={`QR code linking to ${site.siteLabel}`} />
          </div>
          <div style={{ fontSize: 'clamp(18px, 2vw, 22px)', fontWeight: 700, wordBreak: 'break-all' }}>{site.siteLabel}</div>
          <button className="btn-ghost" onClick={closeModals} style={{ padding: '0 24px' }}>Close</button>
        </Dialog>
      )}
    </>
  );
}
