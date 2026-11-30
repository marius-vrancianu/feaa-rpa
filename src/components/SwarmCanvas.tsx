import { useEffect, useRef } from 'react';

/**
 * Agent-swarm node graph: blue robots + orange agents linked by proximity, steered
 * by a wandering orchestrator. Pauses offscreen; renders one static frame under
 * prefers-reduced-motion.
 */
export function SwarmCanvas({ onStat }: { onStat: (s: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const statRef = useRef(onStat);
  statRef.current = onStat;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, running = false, raf = 0, frame = 0, tasks = 0;
    const resize = () => {
      const DPR = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * DPR; cv.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    resize();
    const N = W < 600 ? 14 : 26;
    type Agent = { x: number; y: number; vx: number; vy: number; r: number; kind: 'ai' | 'rpa'; pulse: number };
    const agents: Agent[] = [];
    for (let i = 0; i < N; i++) agents.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6, r: 3 + Math.random() * 2, kind: Math.random() > .5 ? 'ai' : 'rpa', pulse: Math.random() * 6.28 });
    const nRpa = agents.filter(a => a.kind === 'rpa').length, nAi = N - nRpa;
    const orch = { x: W * .5, y: H * .5, t: 0 };
    const col = (k: Agent['kind'], a: number) => k === 'rpa' ? `rgba(108,159,216,${a})` : `rgba(224,112,60,${a})`;
    const mouse = { x: -999, y: -999 };
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -999; };
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      orch.t += .004;
      orch.x = W * .5 + Math.cos(orch.t) * W * .18;
      orch.y = H * .5 + Math.sin(orch.t * 1.3) * H * .18;
      let links = 0;
      for (let i = 0; i < agents.length; i++) for (let j = i + 1; j < agents.length; j++) {
        const a = agents[i], b = agents[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          const al = (1 - d / 130) * .4;
          const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          g.addColorStop(0, col(a.kind, al)); g.addColorStop(1, col(b.kind, al));
          ctx.strokeStyle = g; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          links++;
        }
      }
      for (const a of agents) {
        const d = Math.hypot(a.x - orch.x, a.y - orch.y);
        if (d < 200) {
          ctx.strokeStyle = `rgba(243,242,239,${(1 - d / 200) * .22})`;
          ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(orch.x, orch.y); ctx.lineTo(a.x, a.y); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      for (const a of agents) {
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 90 && md > 0) { a.vx += (a.x - mouse.x) / md * .08; a.vy += (a.y - mouse.y) / md * .08; }
        const sp = Math.hypot(a.vx, a.vy);
        if (sp > 1.2) { a.vx *= 1.2 / sp; a.vy *= 1.2 / sp; }
        a.x += a.vx; a.y += a.vy; a.pulse += .04;
        if (a.x < 8 || a.x > W - 8) a.vx *= -1;
        if (a.y < 8 || a.y > H - 8) a.vy *= -1;
        a.x = Math.max(8, Math.min(W - 8, a.x)); a.y = Math.max(8, Math.min(H - 8, a.y));
        const glow = 8 + Math.sin(a.pulse) * 3;
        const g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, glow * 2);
        g.addColorStop(0, col(a.kind, .6)); g.addColorStop(1, col(a.kind, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, a.y, glow * 2, 0, 6.283); ctx.fill();
        ctx.fillStyle = col(a.kind, 1); ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = '#f3f2ef'; ctx.beginPath(); ctx.arc(orch.x, orch.y, 7, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(243,242,239,.35)'; ctx.beginPath(); ctx.arc(orch.x, orch.y, 14 + Math.sin(frame * .05) * 2, 0, 6.283); ctx.stroke();
      if (Math.random() < .04) tasks++;
      if (frame % 20 === 0) statRef.current(`ROBOTS ${nRpa} · AGENTS ${nAi} · LINKS ${links} · TASKS ${tasks}`);
      frame++;
    };
    const loop = () => { if (!running) { raf = 0; return; } draw(); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => {
      if (reduced) { draw(); return; }
      if (e.isIntersecting && !running) { running = true; loop(); } else if (!e.isIntersecting) running = false;
    }, { threshold: .05 });
    io.observe(cv);
    const onR = () => { resize(); if (!running) draw(); };
    window.addEventListener('resize', onR);
    draw();
    return () => {
      running = false; if (raf) cancelAnimationFrame(raf); io.disconnect();
      window.removeEventListener('resize', onR); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
