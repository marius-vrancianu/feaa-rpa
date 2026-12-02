import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../components/AppContext';
import { DemoCard } from '../components/DemoCard';
import { EraArt } from '../components/EraArt';
import { AutomatifyLogo, FeaaLogo } from '../components/Logos';
import { RobotScene, type CaptchaState } from '../components/RobotScene';
import { SwarmCanvas } from '../components/SwarmCanvas';
import { TimelineRails, type RailGeo } from '../components/TimelineRails';
import { asset, concepts, eras, site } from '../lib/data';
import { isTypingTarget, useMediaQuery, useReducedMotion } from '../lib/hooks';
import { Rich } from '../lib/rich';
import type { Demo, Era, Item } from '../lib/types';

const PILLBAR_H = 58;

function Items({ items, color }: { items: Item[]; color: string }) {
  return (
    <ul className="items">
      {items.map((it, k) => (
        <li key={k}>
          <span aria-hidden="true" className="dot" style={{ background: color }} />
          <div><div className="t">{it.t}</div>{it.d && <div className="d">{it.d}</div>}</div>
        </li>
      ))}
    </ul>
  );
}

const LANES = [
  { key: 'rpa' as const, tag: '[RPA]', sub: 'Deterministic', color: 'var(--rpa)', ink: 'var(--rpa-ink)' },
  { key: 'ai' as const, tag: '[AI / Agentic]', sub: 'Adaptive', color: 'var(--ai)', ink: 'var(--ai-ink)' },
];

export function LecturePage() {
  const { hdrH, modalOpen, openVideo, showToast } = useApp();
  const wide = useMediaQuery('(min-width: 900px)');
  const useRail = useMediaQuery('(min-width: 1360px)');
  const reduced = useReducedMotion();

  const [concept, setConcept] = useState<'is' | 'isnt'>('is');
  const [captcha, setCaptcha] = useState<CaptchaState>('idle');
  const [openDemo, setOpenDemo] = useState<string | null>(null);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [swarmStat, setSwarmStat] = useState('');

  const heroRef = useRef<HTMLElement>(null);
  const conceptsRef = useRef<HTMLElement>(null);
  const robotRef = useRef<HTMLElement>(null);
  const tlRef = useRef<HTMLDivElement>(null);
  const eraEls = useRef<(HTMLElement | null)[]>([]);
  const capT = useRef<number | undefined>(undefined);

  // ---------- timeline geometry + scroll progress ----------
  const [geo, setGeo] = useState<RailGeo | null>(null);
  const [prog, setProg] = useState({ pTop: 0, pMerge: 0, activeEra: -1, tlVisible: false });
  const geoRef = useRef<RailGeo | null>(null);
  const geoKey = useRef('');

  const updateScroll = useCallback(() => {
    const c = tlRef.current, g = geoRef.current;
    if (!c || !g) return;
    const r = c.getBoundingClientRect(), vh = window.innerHeight;
    const probe = vh * 0.62 - r.top, cl = (v: number) => Math.max(0, Math.min(1, v));
    const pTop = Math.round(cl((probe - g.ys[0]) / (g.ys[5] - g.ys[0])) * 500) / 500;
    const pMerge = Math.round(cl((probe - g.ys[5]) / (g.H - 8 - g.ys[5])) * 500) / 500;
    let activeEra = -1;
    g.ys.forEach((y, i) => { if (y <= probe) activeEra = i; });
    const tlVisible = r.top < vh * 0.55 && r.bottom > vh * 0.35;
    setProg(p => (p.pTop === pTop && p.pMerge === pMerge && p.activeEra === activeEra && p.tlVisible === tlVisible) ? p : { pTop, pMerge, activeEra, tlVisible });
  }, []);

  const measure = useCallback(() => {
    const c = tlRef.current;
    if (!c) return;
    const isWide = window.innerWidth >= 900;
    const W = c.clientWidth, H = c.offsetHeight;
    const ys = eraEls.current.map(el => el ? el.offsetTop + 22 : 0);
    const cardYs = eraEls.current.map(el => {
      if (!el) return 0;
      const hd = el.querySelector('header');
      return el.offsetTop + (hd ? hd.offsetTop + hd.offsetHeight : 0) + 18 + 34;
    });
    const key = [W, H, ...ys, ...cardYs].map(Math.round).join(',') + isWide;
    if (key !== geoKey.current) {
      geoKey.current = key;
      const g = { W, H, cx: isWide ? W / 2 : 16, ys, cardYs, wide: isWide };
      geoRef.current = g;
      setGeo(g);
    }
    updateScroll();
  }, [updateScroll]);

  useLayoutEffect(() => {
    measure();
    const c = tlRef.current;
    const ro = c ? new ResizeObserver(() => measure()) : null;
    if (c && ro) ro.observe(c);
    let raf = 0;
    const onScroll = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; updateScroll(); }); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(() => measure());
    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [measure, updateScroll]);

  // ---------- navigation ----------
  const scrollOffset = useCallback(() => hdrH + (useRail ? 0 : PILLBAR_H) + 4, [hdrH, useRail]);
  const scrollToEl = useCallback((el: HTMLElement, off: number) => {
    const y = el.getBoundingClientRect().top + window.scrollY - off;
    window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
  }, [reduced]);

  const step = useCallback((dir: 1 | -1) => {
    const as = [heroRef.current, conceptsRef.current, robotRef.current, ...eraEls.current].filter(Boolean) as HTMLElement[];
    if (!as.length) return;
    const off = scrollOffset();
    let idx = -1;
    as.forEach((el, i) => { if (el.getBoundingClientRect().top - off <= 8) idx = i; });
    let next = Math.max(0, Math.min(as.length - 1, idx + dir));
    if (dir < 0 && idx >= 0 && as[idx].getBoundingClientRect().top - off < -12) next = idx;
    scrollToEl(as[next], next < 3 ? hdrH : off);
  }, [scrollOffset, scrollToEl, hdrH]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e) || modalOpen) return;
      const k = e.key;
      if (k === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (k === 't' || k === 'T') setConcept(c => (c === 'is' ? 'isnt' : 'is'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, modalOpen]);

  useEffect(() => () => window.clearTimeout(capT.current), []);

  // Reserve room under the footer so the fixed shortcut pill never covers it.
  const showHint = wide && !hintDismissed;
  useEffect(() => {
    document.body.classList.toggle('has-kbd-hint', showHint);
    return () => document.body.classList.remove('has-kbd-hint');
  }, [showHint]);

  const tickCaptcha = () => {
    if (captcha === 'checking') return;
    setCaptcha('checking');
    window.clearTimeout(capT.current);
    capT.current = window.setTimeout(() => { setCaptcha('failed'); showToast(concepts.robot.toast); }, 1100);
  };

  const onDemo = (d: Demo) => d.videoUrl ? openVideo(d) : setOpenDemo(o => (o === d.id ? null : d.id));
  const demoCard = (d: Demo, k: number, n: number) => (
    <DemoCard key={d.id} demo={d} label={n > 1 ? `Demo ${k + 1}/${n}` : 'Demo'} expanded={openDemo === d.id} onClick={() => onDemo(d)} />
  );

  const jumpTo = (i: number) => { const el = eraEls.current[i]; if (el) scrollToEl(el, scrollOffset()); };
  const { activeEra } = prog;
  const r = concepts.robot;

  return (
    <main id="main">
      {/* ---------- 1A hero ---------- */}
      <section ref={heroRef} aria-label="Introduction" className="wrap hero">
        <div className="eyebrow hero__eyebrow">
          <span>FEAA</span><span aria-hidden="true">·</span><span>Alexandru Ioan Cuza University of Iași</span><span aria-hidden="true">·</span><span>Guest Lecture</span>
        </div>
        <h1>How “Robotic” is <span className="accent">Robotic Process Automation?</span></h1>
        <p className="hero__sub">From simple to smart agents — what RPA actually is, how it evolved alongside AI, and why the two worlds just merged.</p>
        <div className="hero__meta">
          <button className="btn-primary" onClick={() => conceptsRef.current && scrollToEl(conceptsRef.current, hdrH)}>
            Start the Story <span aria-hidden="true">↓</span>
          </button>
          <div className="person">
            <img src={asset('images/marius-portrait.jpg')} alt={site.lecturer.name} className="portrait" width={56} height={56} />
            <div>
              <div style={{ fontWeight: 700 }}>{site.lecturer.name}</div>
              <div style={{ fontSize: 15, color: 'var(--ink-2)' }}>{site.lecturer.role}</div>
            </div>
          </div>
          <div className="logos">
            <AutomatifyLogo height={20} />
            <span aria-hidden="true" className="muted">×</span>
            <FeaaLogo height={30} pad="5px 9px" />
          </div>
        </div>
      </section>

      {/* ---------- 1B concepts ---------- */}
      <section ref={conceptsRef} aria-labelledby="concepts-h" className="sec">
        <div className="wrap sec__in">
          <div className="concepts__top">
            <div>
              <div className="eyebrow">01 · The primer</div>
              <h2 id="concepts-h" className="h2">What RPA is — <span className="accent">and isn’t.</span></h2>
            </div>
            <div className="concepts__tools">
              <div role="group" aria-label="RPA is or isn't" className="seg">
                <button onClick={() => setConcept('is')} aria-pressed={concept === 'is'}>RPA IS</button>
                <button onClick={() => setConcept('isnt')} aria-pressed={concept === 'isnt'}>RPA ISN’T</button>
              </div>
              <kbd title="Press T to toggle" className="kbd">T</kbd>
            </div>
          </div>

          {concept === 'is' ? (
            <div className="is-grid">
              <div className="card paradigm">
                <div>
                  <div className="eyebrow">{concepts.is.paradigmLabel}</div>
                  <div className="paradigm__title">{concepts.is.paradigm}</div>
                </div>
                <p><Rich text={concepts.is.paradigmText} /></p>
              </div>
              <div className="card proscons">
                <div className="eyebrow" style={{ color: 'var(--rpa-ink)' }}>+ Pros</div>
                <ul className="bullets">{concepts.is.pros.map(p => <li key={p}><span aria-hidden="true" className="dot" style={{ background: 'var(--rpa)' }} />{p}</li>)}</ul>
                <EraArt art={concepts.is.prosArt} variant="card" />
              </div>
              <div className="card proscons">
                <div className="eyebrow">− Cons</div>
                <ul className="bullets">{concepts.is.cons.map(p => <li key={p}><span aria-hidden="true" className="dot" style={{ background: 'var(--ai)' }} />{p}</li>)}</ul>
                <EraArt art={concepts.is.consArt} variant="card" delay={1} />
              </div>
            </div>
          ) : (
            <>
              <div className="isnt-grid">
                {concepts.isnt.items.map(it => (
                  <div key={it.t} className="card isnt-card">
                    <div className="not">NOT</div>
                    <div className="t">{it.t}</div>
                    <div className="d">{it.d}</div>
                  </div>
                ))}
              </div>
              <blockquote className="quote">“{concepts.isnt.quoteLead} <span className="accent">{concepts.isnt.quoteAccent}</span>”</blockquote>
            </>
          )}
        </div>
      </section>

      {/* ---------- software robot + captcha gag ---------- */}
      <section ref={robotRef} aria-labelledby="robot-h" className="sec-alt">
        <div className="wrap sec__in robot-grid">
          <div>
            <div className="eyebrow">{r.eyebrow}</div>
            <h2 id="robot-h" className="h2">{r.headline} <span className="accent">{r.headlineAccent}</span></h2>
            <p className="rich"><Rich text={r.text} /></p>
            <div className="tags">{r.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
          </div>
          <div className="robot-side">
            <RobotScene bubble={r.bubble} captcha={captcha} />
            <div className="captcha">
              <button onClick={tickCaptcha} aria-label="I'm not a robot">
                <span className={'cap-box' + (captcha === 'failed' ? ' failed' : '')}>
                  {captcha === 'checking' && <span className="spinner" style={{ width: 16, height: 16 }} />}
                  {captcha === 'failed' && <span>?</span>}
                </span>
                <span>{r.captchaLabel}</span>
              </button>
              <div aria-hidden="true" className="captcha__brand">not-a-<br />CAPTCHA</div>
            </div>
            <div style={{ fontSize: 15, color: 'var(--ink-2)' }}>{r.captchaHint}</div>
          </div>
        </div>
      </section>

      {/* ---------- 1C timeline ---------- */}
      <section aria-labelledby="tl-h" className="tl-sec">
        <div className="wrap">
          <div className="eyebrow">03 · The timeline, 1983 → 2026+</div>
          <h2 id="tl-h" className="h2">Two threads, <span className="accent">converging.</span></h2>
          <p className="lede">For four decades, deterministic automation and artificial intelligence evolved on separate tracks. Scroll and watch them close the gap — until 2025, when they fuse.</p>
          <div className="legend">
            <span><i style={{ background: 'var(--rpa)' }} />Deterministic RPA</span>
            <span><i style={{ background: 'var(--ai)' }} />AI &amp; Agentic Automation</span>
            <span><i style={{ background: 'linear-gradient(90deg,var(--rpa),var(--ai))' }} />Unified, 2025+</span>
          </div>
        </div>

        {!useRail && (
          <div className="pillbar" style={{ top: hdrH }}>
            <nav aria-label="Timeline eras" className="pillbar__in">
              {eras.map((e, i) => (
                <button key={i} className="tog" onClick={() => jumpTo(i)} aria-current={i === activeEra ? 'true' : undefined}>{e.short}</button>
              ))}
            </nav>
          </div>
        )}

        <div className="wrap tl-wrap">
          <div ref={tlRef} className="tl">
            {geo && <TimelineRails geo={geo} {...prog} animate={!reduced} />}
            {eras.map((e, i) => <EraArticle key={i} era={e} i={i} artStart={ART_START[i]} setRef={el => { eraEls.current[i] = el; }} demoCard={demoCard} />)}
          </div>
        </div>
      </section>

      {/* ---------- swarm closing visual ---------- */}
      <section aria-labelledby="swarm-h" className="swarm">
        <div aria-hidden="true" className="swarm__glow" />
        <div className="wrap swarm__in">
          <div className="swarm__top">
            <div>
              <div className="eyebrow" style={{ color: '#e4541c' }}>2026 → · What comes next</div>
              <h2 id="swarm-h">Robots and agents, <span className="hot">working as one swarm.</span></h2>
            </div>
            <div aria-hidden="true" className="swarm__stat">{swarmStat}</div>
          </div>
          <SwarmCanvas onStat={setSwarmStat} />
          <div className="swarm__ctas">
            <Link to="/feasibility" className="solid">Is your process a bot or an agent? <span aria-hidden="true">→</span></Link>
            <Link to="/resources" className="line">Start building today <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      {useRail && prog.tlVisible && (
        <nav aria-label="Timeline eras" className="era-rail">
          {eras.map((e, i) => (
            <button key={i} onClick={() => jumpTo(i)} aria-current={i === activeEra ? 'true' : undefined}>
              {e.short}<i className={i >= 5 ? 'fused' : i <= activeEra ? 'past' : ''} />
            </button>
          ))}
        </nav>
      )}

      {showHint && (
        <div className="kbd-hint">
          <span><kbd>← →</kbd> sections · <kbd>T</kbd> is / isn’t · <kbd>Esc</kbd> close</span>
          <button onClick={() => setHintDismissed(true)} aria-label="Hide keyboard hints">×</button>
        </div>
      )}
    </main>
  );
}

/** Running index of each era's first illustration, so sides keep alternating across eras. */
const ART_START = eras.reduce<number[]>((acc, _e, i) => (acc.push(i ? acc[i - 1] + (eras[i - 1].art?.length ?? 0) : 0), acc), []);

function EraArticle({ era, i, artStart, setRef, demoCard }: {
  era: Era; i: number; artStart: number; setRef: (el: HTMLElement | null) => void; demoCard: (d: Demo, k: number, n: number) => React.ReactNode;
}) {
  const merged = !!era.merged, n = era.demos.length, hid = 'era-h-' + i;
  return (
    <article ref={setRef} aria-labelledby={hid} className={'era' + (merged ? ' merged' : '') + (era.art?.length ? ' has-art' : '')}>
      <header className="era__hdr">
        <div className="era__meta">
          <span>Era {String(i + 1).padStart(2, '0')}</span>
          {merged && era.badge && <span className="era__badge">{era.badge}</span>}
        </div>
        <h3 id={hid}>{era.years}</h3>
        <div className="era__title">{era.title}</div>
        <p>{era.context}</p>
      </header>

      {!merged ? LANES.map(ln => (
        <div key={ln.key} className={'lane ' + ln.key}>
          <div className="card track-card">
            <div className="track-card__bar" style={{ background: ln.color }} />
            <div className="track-card__body">
              <div className="track-hdr"><b style={{ color: ln.ink }}>{ln.tag}</b><span>{ln.sub}</span></div>
              <Items items={era[ln.key]} color={ln.color} />
            </div>
          </div>
          {era.demos.map((d, k) => (d.lane ?? 'rpa') === ln.key ? demoCard(d, k, n) : null)}
        </div>
      )) : (
        <div className="full">
          <div className="card track-card">
            <div className="track-card__bar" style={{ background: 'linear-gradient(90deg,var(--rpa),var(--ai))' }} />
            <div className="merged-grid">
              {LANES.map(ln => (
                <div key={ln.key}>
                  <div className="track-hdr"><b style={{ color: ln.ink }}>{ln.tag}</b><span>{ln.key === 'rpa' ? era.rpaSub : era.aiSub}</span></div>
                  <Items items={era[ln.key]} color={ln.color} />
                </div>
              ))}
            </div>
          </div>
          {n > 0 && <div className="demo-grid">{era.demos.map((d, k) => demoCard(d, k, n))}</div>}
        </div>
      )}
      {!!era.art?.length && <EraArt art={era.art} start={artStart} />}
    </article>
  );
}
