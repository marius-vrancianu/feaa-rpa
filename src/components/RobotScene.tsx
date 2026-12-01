import type { CSSProperties, ReactNode } from 'react';

export type CaptchaState = 'idle' | 'checking' | 'failed';

/** Absolutely positioned block, in % of the 420×360 scene box. */
const B = ({ l, t, w, h, s, children }: { l: number; t: number; w: number; h?: number; s: CSSProperties; children?: ReactNode }) => (
  <div style={{ position: 'absolute', left: `${l}%`, top: `${t}%`, width: `${w}%`, ...(h !== undefined ? { height: `${h}%` } : {}), ...s }}>{children}</div>
);

const SKIN = '#e6cdb3';

/**
 * Flat geometric comic: a robot at a desk turns to a colleague holding an orange mug
 * and asks them to tick the "I'm not a robot" box. The mini checkbox on the monitor
 * mirrors the real widget's state.
 */
export function RobotScene({ bubble, captcha }: { bubble: string; captcha: CaptchaState }) {
  return (
    <div className="scene">
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        {/* floor, desk, drawers, keyboard, mouse */}
        <B l={0} t={91.7} w={100} s={{ height: 2, background: 'var(--line-2)' }} />
        <B l={59.5} t={68.1} w={40.5} h={2.2} s={{ background: 'var(--ink)', borderRadius: 2 }} />
        <B l={61} t={70.3} w={1.4} h={21.4} s={{ background: 'var(--ink-2)' }} />
        <B l={83.3} t={70.3} w={14.3} h={21.4} s={{ background: 'var(--line-2)', display: 'grid', gridTemplateRows: 'repeat(3,1fr)', justifyItems: 'center', alignItems: 'center' }}>
          {[0, 1, 2].map(i => <span key={i} style={{ width: '20%', height: 3, background: 'var(--ink-2)' }} />)}
        </B>
        <B l={62.4} t={66.4} w={9.5} h={1.7} s={{ background: 'var(--ink-2)', borderRadius: 2 }} />
        <B l={81.7} t={65.3} w={3.3} h={2.8} s={{ background: 'var(--ink-2)' }} />
        {/* monitor with mini captcha */}
        <B l={71.4} t={45.8} w={23.8} h={19.4} s={{ background: 'var(--ink)', borderRadius: 5 }} />
        <B l={72.9} t={47.5} w={21} h={16.1} s={{ background: 'var(--surface)', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden' }}>
          <span style={{ width: 14, height: 14, flex: 'none', boxSizing: 'border-box', border: `2px solid ${captcha === 'failed' ? 'var(--ai)' : 'var(--line-2)'}`, borderRadius: 2, display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 700, color: 'var(--ai-ink)', lineHeight: 1 }}>
            {captcha === 'checking' && <span className="spinner" style={{ width: 9, height: 9, borderWidth: 2 }} />}
            {captcha === 'failed' && <span>?</span>}
          </span>
          <span style={{ fontSize: 'clamp(7px, .8vw, 10px)', lineHeight: 1.15, color: 'var(--ink)', maxWidth: '55%' }}>I’m not a robot</span>
        </B>
        {/* chair */}
        <B l={40} t={52.8} w={2.9} h={20.8} s={{ background: 'var(--ink)', borderRadius: 6 }} />
        <B l={41.7} t={70.8} w={19} h={2.8} s={{ background: 'var(--ink)', borderRadius: 4 }} />
        <B l={50} t={73.6} w={1.9} h={12.5} s={{ background: 'var(--ink-2)' }} />
        <B l={44} t={86.1} w={13.8} h={1.7} s={{ background: 'var(--ink)', borderRadius: 3 }} />
        <B l={43.8} t={87.8} w={2.1} s={{ aspectRatio: '1', background: 'var(--ink-2)', borderRadius: '50%' }} />
        <B l={56.2} t={87.8} w={2.1} s={{ aspectRatio: '1', background: 'var(--ink-2)', borderRadius: '50%' }} />
        {/* robot legs, body, arm */}
        <B l={51.2} t={68.1} w={14.3} h={4.4} s={{ background: 'var(--rpa)', borderRadius: 8 }} />
        <B l={62.4} t={70.8} w={3.8} h={18.1} s={{ background: 'var(--rpa)', borderRadius: 8 }} />
        <B l={61.4} t={88.3} w={7.1} h={2.8} s={{ background: 'var(--ink-2)', borderRadius: '5px 5px 2px 2px' }} />
        <B l={44} t={52.8} w={13.1} h={18.1} s={{ background: 'var(--rpa)', borderRadius: '14px 14px 6px 6px' }} />
        <B l={46.4} t={56.9} w={7.1} h={5} s={{ background: 'var(--ink)', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12%' }}>
          <span style={{ width: '16%', aspectRatio: '1', borderRadius: '50%', background: 'var(--ai)' }} />
          <span style={{ width: '16%', aspectRatio: '1', borderRadius: '50%', background: '#fff', opacity: .85 }} />
          <span style={{ width: '16%', aspectRatio: '1', borderRadius: '50%', background: '#fff', opacity: .4 }} />
        </B>
        <B l={54.3} t={56.1} w={11.9} h={3.3} s={{ background: 'var(--rpa)', borderRadius: 6, transform: 'rotate(38deg)', transformOrigin: 'left center' }} />
        <B l={62.4} t={63.9} w={3.3} s={{ aspectRatio: '1', background: 'var(--ink-2)', borderRadius: '50%' }} />
        {/* robot head (bobbing) */}
        <div style={{ position: 'absolute', inset: 0, animation: 'bob 3.2s ease-in-out infinite' }}>
          <B l={50.2} t={30.6} w={1} h={4.4} s={{ background: 'var(--ink-2)' }} />
          <B l={49} t={27.2} w={3.3} s={{ aspectRatio: '1', background: 'var(--ai)', borderRadius: '50%', boxShadow: '0 0 10px var(--ai)' }} />
          <B l={41.7} t={40} w={1.4} h={3.9} s={{ background: 'var(--ink-2)', borderRadius: 2 }} />
          <B l={58.3} t={40} w={1.4} h={3.9} s={{ background: 'var(--ink-2)', borderRadius: 2 }} />
          <B l={49} t={49.4} w={3.3} h={3.9} s={{ background: 'var(--ink-2)' }} />
          <B l={42.9} t={35} w={15.7} h={15} s={{ background: 'var(--rpa)', borderRadius: 14 }} />
          <B l={44.5} t={37.5} w={12.4} h={8.9} s={{ background: 'var(--ink)', borderRadius: 9 }} />
          <B l={45.7} t={40} w={2.6} s={{ aspectRatio: '1', background: 'var(--ai)', borderRadius: '50%', boxShadow: '0 0 8px var(--ai)', animation: 'blink 4.5s infinite' }} />
          <B l={50} t={40} w={2.6} s={{ aspectRatio: '1', background: 'var(--ai)', borderRadius: '50%', boxShadow: '0 0 8px var(--ai)', animation: 'blink 4.5s infinite' }} />
          <B l={46.9} t={44.2} w={3.8} h={0.8} s={{ minHeight: 2, background: 'var(--ai)', borderRadius: 2 }} />
        </div>
        {/* colleague with mug */}
        <B l={13.6} t={73.6} w={3.6} h={16.7} s={{ background: 'var(--ink)' }} />
        <B l={18.6} t={73.6} w={3.6} h={16.7} s={{ background: 'var(--ink)' }} />
        <B l={12.6} t={89.7} w={5} h={1.9} s={{ background: 'var(--ink)', borderRadius: '4px 4px 1px 1px' }} />
        <B l={18.6} t={89.7} w={5.7} h={1.9} s={{ background: 'var(--ink)', borderRadius: '4px 4px 1px 1px' }} />
        <B l={16.7} t={51.4} w={2.4} h={2.2} s={{ background: SKIN }} />
        <B l={12.4} t={53.3} w={11} h={20.8} s={{ boxSizing: 'border-box', background: 'var(--surface)', border: '2px solid var(--ink)', borderRadius: '10px 10px 4px 4px' }} />
        <B l={17.4} t={54.2} w={1.2} h={11.1} s={{ background: 'var(--ink)' }} />
        <B l={21} t={63.9} w={6.2} h={3.1} s={{ boxSizing: 'border-box', background: 'var(--surface)', border: '2px solid var(--ink)', borderRadius: 6, transform: 'rotate(-20deg)', transformOrigin: 'left center' }} />
        <B l={30.2} t={59.2} w={1.7} h={3.1} s={{ boxSizing: 'border-box', border: '2.5px solid var(--ai)', borderLeft: 0, borderRadius: '0 6px 6px 0' }} />
        <B l={26.9} t={57.8} w={4.3} h={6.1} s={{ background: 'var(--ai)', borderRadius: '2px 2px 6px 6px' }} />
        {/* head with a friendly face (two dot eyes + smile, turned slightly toward the robot) */}
        <B l={13.8} t={42.2} w={8.1} s={{ aspectRatio: '1', background: SKIN, borderRadius: '50%' }}>
          <span style={{ position: 'absolute', left: '36%', top: '50%', width: '11%', aspectRatio: '1', background: 'var(--ink)', borderRadius: '50%' }} />
          <span style={{ position: 'absolute', left: '62%', top: '50%', width: '11%', aspectRatio: '1', background: 'var(--ink)', borderRadius: '50%' }} />
          <span style={{ position: 'absolute', left: '40%', top: '62%', width: '30%', height: '16%', boxSizing: 'border-box', borderBottom: '2px solid var(--ink)', borderRadius: '0 0 50% 50% / 0 0 100% 100%' }} />
        </B>
        <B l={13.8} t={41.1} w={8.1} h={3.3} s={{ background: 'var(--ink)', borderRadius: '17px 17px 3px 3px' }} />
      </div>
      <p className="bubble">{bubble}</p>
    </div>
  );
}
