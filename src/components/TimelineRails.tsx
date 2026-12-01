import type { ReactElement } from 'react';

export interface RailGeo {
  W: number; H: number; cx: number;
  /** y of each era's solder pad (top of article + 22). */
  ys: number[];
  /** y where each era's lane cards begin (for side-stubs into the cards). */
  cardYs: number[];
  wide: boolean;
}

type Pt = [number, number];

/**
 * The two-thread circuit: RPA (left, blue) and AI (right, orange) traces with 45° bends
 * step closer era by era, run into an "APA" chip at 2025, and leave it as a merged pair.
 * Parallel bus lines with vias, side stubs into the cards, and square solder pads add the
 * integrated-circuit look. After the chip the pair twists into a double helix.
 * pTop/pMerge (0–1) drive the draw-on-scroll progress.
 */
export function TimelineRails({ geo, pTop, pMerge, activeEra, animate }: {
  geo: RailGeo; pTop: number; pMerge: number; activeEra: number; animate: boolean;
}) {
  const { H, cx, ys, cardYs, wide } = geo;
  if (ys.length < 7) return null;
  const pT = animate ? pTop : 1, pM = animate ? pMerge : 1;
  const on = (i: number) => !animate || activeEra >= i;
  const offs = wide ? [88, 70, 52, 36, 20, 15] : [11, 9, 7, 5, 4, 4];
  const half = wide ? 22 : 10, sw = wide ? 3 : 2.5;
  const C: Record<number, string> = { [-1]: 'var(--rpa)', 1: 'var(--ai)' };

  const railPts = (sg: number): Pt[] => {
    const X = (i: number) => cx + sg * offs[i];
    const pts: Pt[] = [[X(0), ys[0]]];
    for (let i = 1; i <= 5; i++) {
      const T = i < 5 ? ys[i] : ys[5] - half, dx = Math.abs(X(i) - X(i - 1));
      const ya = Math.max(pts[pts.length - 1][1] + 10, T - 100 - dx);
      pts.push([X(i - 1), ya], [X(i), ya + dx], [X(i), T]);
    }
    return pts;
  };
  const toD = (pts: Pt[]) => 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
  /** Portion of a polyline between yA and yB, shifted sideways by dxo (for parallel bus lines). */
  const clip = (pts: Pt[], yA: number, yB: number, dxo: number): Pt[] => {
    const out: Pt[] = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
      if (y2 < yA || y1 > yB || y2 === y1) continue;
      const at = (y: number): Pt => [x1 + (x2 - x1) * (y - y1) / (y2 - y1), y];
      const a: Pt = y1 < yA ? at(yA) : [x1, y1], b: Pt = y2 > yB ? at(yB) : [x2, y2];
      if (!out.length) out.push(a);
      out.push(b);
    }
    return out.map(p => [p[0] + dxo, p[1]] as Pt);
  };

  const els: ReactElement[] = [];
  const P = (k: string, d: string, stroke: string, w: number, extra: Record<string, unknown> = {}) =>
    els.push(<path key={k} d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" {...extra} />);
  const via = (k: string, x: number, y: number, c: string, op: number) =>
    els.push(<circle key={k} cx={x} cy={y} r={wide ? 3.2 : 2.2} fill="var(--bg)" stroke={c} strokeWidth={1.5} opacity={op} />);
  const rails: Record<number, Pt[]> = { [-1]: railPts(-1), 1: railPts(1) };

  // Parallel bus lines alongside the main traces in a few eras.
  if (wide) ([[-1, 0, 1, [9, 16]], [1, 0, 1, [9]], [-1, 1, 2, [9]], [1, 2, 3, [9, 16]], [-1, 3, 4, [9]]] as [number, number, number, number[]][])
    .forEach(([sg, a, b, os], n) => os.forEach((o, m) => {
      const pts = clip(rails[sg], ys[a] + 60 + m * 16, ys[b] - 34 - m * 16, -sg * o);
      if (pts.length < 2) return;
      const op = on(a) ? .6 : .18, e = pts[pts.length - 1];
      P(`bus${n}${m}`, toD(pts), C[sg], 1.25, { opacity: op });
      via(`bva${n}${m}`, pts[0][0], pts[0][1], C[sg], op);
      via(`bvb${n}${m}`, e[0], e[1], C[sg], op);
    }));

  // Main traces: faint ghost + scroll-drawn stroke.
  [-1, 1].forEach(sg => {
    const d = toD(rails[sg]);
    P('g' + sg, d, C[sg], sw, { opacity: .16 });
    P('l' + sg, d, C[sg], sw, { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - pT });
  });
  // Merged pair leaving the chip, twisted into a double helix (DNA-like).
  // Two opposite sine strands; each half-turn one is "in front" (full colour) and the
  // other "behind" (dimmed), with faint base-pair rungs between them. The strands are
  // drawn on with scroll by clipping at yLim (pMerge), so front/back layering still works.
  const mTop = ys[5] + half + 5, mEnd = H - 8;
  const A = wide ? 16 : 7, lambda = wide ? 132 : 72, step = 3;
  const yLim = mTop + (mEnd - mTop) * pM;
  const th = (y: number) => ((y - mTop) / lambda) * 2 * Math.PI;
  // sg = -1 (RPA blue) starts on the left, +1 (AI orange) on the right, under their chip pins.
  const hx = (sg: number, y: number) => cx + sg * A * Math.cos(th(y));
  const front = (sg: number, y: number) => sg * Math.sin(th(y)) > 0;
  const strandD = (sg: number, y0: number, y1: number) => {
    const pts: Pt[] = [];
    for (let y = y0; y < y1; y += step) pts.push([hx(sg, y), y]);
    pts.push([hx(sg, y1), y1]);
    return toD(pts);
  };
  [-1, 1].forEach(sg => P('mg' + sg, strandD(sg, mTop, mEnd), C[sg], sw, { opacity: .16 }));
  // Half-turn segments, split where the strands are widest apart (that is where depth flips).
  const segs: { sg: number; y0: number; y1: number; f: boolean }[] = [];
  const halfT = lambda / 2;
  for (let y0 = mTop; y0 < yLim; y0 += halfT) {
    const y1 = Math.min(y0 + halfT, yLim), mid = (y0 + y1) / 2;
    [-1, 1].forEach(sg => segs.push({ sg, y0, y1, f: front(sg, mid) }));
  }
  segs.filter(g => !g.f).forEach((g, n) => P(`mb${n}`, strandD(g.sg, g.y0, g.y1), C[g.sg], sw * .8, { opacity: .45 }));
  // Base-pair rungs, skipped near the crossings where the strands meet.
  for (let y = mTop + lambda / 16; y < mEnd; y += lambda / 8) {
    const gap = Math.abs(hx(1, y) - hx(-1, y));
    if (gap < A * .6) continue;
    P(`rung${Math.round(y)}`, `M ${hx(-1, y).toFixed(1)} ${y.toFixed(1)} L ${hx(1, y).toFixed(1)} ${y.toFixed(1)}`,
      'var(--ink-2)', wide ? 1.5 : 1, { opacity: y <= yLim ? .35 : .1 });
  }
  segs.filter(g => g.f).forEach((g, n) => P(`mf${n}`, strandD(g.sg, g.y0, g.y1), C[g.sg], sw));
  if (wide) [-1, 1].forEach(sg => {
    const x = cx + sg * (A + 14), y2 = ys[6] - 30, op = on(5) ? .6 : .18;
    P('mbus' + sg, `M ${x} ${mTop} L ${x} ${y2 - 24} L ${x + sg * 24} ${y2}`, C[sg], 1.25, { opacity: op });
    via('mbv' + sg, x + sg * 24, y2, C[sg], op);
  });
  // Side stubs from each trace into its era card.
  if (wide) for (let i = 0; i < 5; i++) [-1, 1].forEach(sg => {
    const x0 = cx + sg * offs[i], x1 = cx + sg * 100, y = cardYs[i], op = on(i) ? 1 : .25;
    P(`st${i}${sg}`, `M ${x0} ${y} L ${x1} ${y}`, C[sg], 1.5, { opacity: op });
    via(`sv${i}${sg}`, x0, y, C[sg], op);
    els.push(<rect key={`sp${i}${sg}`} x={x1 - 3} y={y - 6} width={6} height={12} rx={1} fill={C[sg]} opacity={op} />);
  });
  // Square solder pads at each era.
  for (let i = 0; i < 5; i++) [-1, 1].forEach(sg => {
    const x = cx + sg * offs[i], y = ys[i], z = wide ? 14 : 10, lit = on(i);
    els.push(<rect key={`pd${i}${sg}`} x={x - z / 2} y={y - z / 2} width={z} height={z} rx={2} fill={lit ? C[sg] : 'var(--bg)'} stroke={C[sg]} strokeWidth={2} />);
    if (lit) els.push(<circle key={`ph${i}${sg}`} cx={x} cy={y} r={wide ? 2.5 : 1.8} fill="var(--bg)" />);
  });
  // 2025 "APA" chip with pins and glow.
  const fy = ys[5], chipOn = on(5), z = half * 2;
  els.push(<circle key="glow" cx={cx} cy={fy} r={wide ? 66 : 26} fill="url(#feaaGlow)" opacity={chipOn ? 1 : .15}
    style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: chipOn && animate ? 'fusePulse 2.8s ease-in-out infinite' : 'none' }} />);
  (wide ? [-15, -5, 5, 15] : [-4, 4]).forEach(px => {
    const c = px < 0 ? 'var(--rpa)' : 'var(--ai)';
    els.push(<rect key={'pt' + px} x={cx + px - 2} y={fy - half - 5} width={4} height={5} fill={c} />);
    els.push(<rect key={'pb' + px} x={cx + px - 2} y={fy + half} width={4} height={5} fill={c} />);
  });
  if (wide) [-12, 0, 12].forEach(py => [-1, 1].forEach(sg =>
    els.push(<rect key={`ps${py}${sg}`} x={sg < 0 ? cx - half - 5 : cx + half} y={fy + py - 2} width={5} height={4} fill="var(--ink-2)" />)));
  els.push(<rect key="chip" x={cx - half} y={fy - half} width={z} height={z} rx={wide ? 4 : 3} fill="var(--ink)" />);
  els.push(<circle key="chipdot" cx={cx - half + (wide ? 7 : 4)} cy={fy - half + (wide ? 7 : 4)} r={wide ? 2.5 : 1.5} fill="var(--ai)" />);
  if (wide) els.push(<text key="chipt" x={cx} y={fy + 4} textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize={10} fontWeight={500} letterSpacing={1} fill="var(--on-ink)">APA</text>);
  const z7 = wide ? 16 : 11;
  els.push(<rect key="p7" x={cx - z7 / 2} y={ys[6] - z7 / 2} width={z7} height={z7} rx={2} fill={on(6) ? 'url(#feaaFuse)' : 'var(--bg)'} stroke="var(--ink)" strokeWidth={2} />);

  return (
    <svg aria-hidden="true" className="tl-svg" width={geo.W} height={geo.H}>
      <defs>
        <linearGradient id="feaaFuse" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--rpa)' }} />
          <stop offset="1" style={{ stopColor: 'var(--ai)' }} />
        </linearGradient>
        <radialGradient id="feaaGlow">
          <stop offset="0" style={{ stopColor: 'var(--ai)', stopOpacity: .6 }} />
          <stop offset=".5" style={{ stopColor: 'var(--rpa)', stopOpacity: .2 }} />
          <stop offset="1" style={{ stopColor: 'var(--rpa)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      {els}
    </svg>
  );
}
