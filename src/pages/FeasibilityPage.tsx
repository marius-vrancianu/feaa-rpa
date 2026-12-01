import { useEffect, useState } from 'react';
import { useApp } from '../components/AppContext';
import { criteria, departments, presets, processes, verdicts } from '../lib/data';
import { scoreFeasibility, type Answer } from '../lib/feasibility';
import { isTypingTarget } from '../lib/hooks';
import type { Flag, Suitability } from '../lib/types';

const EMPTY: Answer[] = Array(10).fill(null);
const ICON: Record<Flag[0], string> = { agent: '✦', ai: '✦', caution: '!', driver: '+' };
const GROUPS = [
  { key: 'agent', title: 'Where to use an agent / AI' },
  { key: 'caution', title: 'Caution & governance' },
  { key: 'driver', title: 'Automation drivers' },
] as const;
const SUIT: Record<Suitability, string> = { classic: 'Classic RPA', hybrid: 'Hybrid RPA+AI', agentic: 'Agentic-heavy' };

export function FeasibilityPage() {
  const { modalOpen } = useApp();
  const [ans, setAns] = useState<Answer[]>(EMPTY);
  const [preset, setPreset] = useState<number | null>(null);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [dept, setDept] = useState('All');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !modalOpen && !isTypingTarget(e)) setExploreOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const setAnswer = (i: number, v: boolean) => {
    setAns(a => { const n = a.slice(); n[i] = n[i] === v ? null : v; return n; });
    setPreset(null);
  };

  const { answered, win, score } = scoreFeasibility(ans);
  const ordered = win
    ? verdicts.slice().sort((x, y) => (x.id === win ? -1 : y.id === win ? 1 : score[y.id] - score[x.id]))
    : verdicts;

  const groups: Record<'agent' | 'caution' | 'driver', { n: number; t: string }[]> = { agent: [], caution: [], driver: [] };
  const flags = criteria.map((c, i) => {
    const v = ans[i], f = v === true ? c.yes : v === false ? c.no : undefined;
    if (f) groups[f[0] === 'ai' ? 'agent' : f[0]].push({ n: i + 1, t: f[1] });
    return f;
  });
  const flagGroups = GROUPS.filter(g => groups[g.key].length);

  const counts = Object.fromEntries(departments.map(d => [d, processes.filter(p => p.departments.includes(d)).length]));
  const deptList = [['All', processes.length] as const, ...departments.map(d => [d, counts[d]] as const)];
  const procs = processes.filter(p => dept === 'All' || p.departments.includes(dept));

  return (
    <main id="main" className="page-main">
      <div className="eyebrow">Feasibility Matrix</div>
      <h1 className="page-h1">Bot, agent, <span className="accent">neither or both?</span></h1>
      <p className="lede" style={{ maxWidth: '56ch' }}>Score a real or hypothetical process against 10 criteria. The verdict updates live — in under a minute.</p>

      <div className="presets">
        <span className="label">Presets</span>
        {presets.map((p, i) => (
          <button key={p.name} className="tog" aria-pressed={preset === i} onClick={() => { setAns(p.answers.map(x => x === 1)); setPreset(i); }}>{p.name}</button>
        ))}
        <button className="tog dashed" onClick={() => { setAns(EMPTY); setPreset(null); }}>Reset</button>
      </div>

      <div className="feas-cols">
        <div className="crit-list">
          {criteria.map((c, i) => {
            const v = ans[i], f = flags[i];
            return (
              <div key={c.q} className={'card crit' + (v !== null ? ' answered' : '')}>
                <div style={{ minWidth: 0 }}>
                  <div className="crit__q">
                    <span className="mono" style={{ fontSize: 13, color: 'var(--ai-ink)' }}>{String(i + 1).padStart(2, '0')}</span>
                    <b>{c.q}</b>
                    {c.caution && <span className="caution-tag">Caution flag</span>}
                  </div>
                  <div className="crit__hint">{c.hint}</div>
                </div>
                <div role="group" aria-label={c.q} className="yn">
                  <button className="tog" aria-pressed={v === true} onClick={() => setAnswer(i, true)}>Yes</button>
                  <button className="tog" aria-pressed={v === false} onClick={() => setAnswer(i, false)}>No</button>
                </div>
                {f && <div className={'crit__flag' + (f[0] === 'driver' ? ' driver' : '')}><span aria-hidden="true">{ICON[f[0]]}</span><span>{f[1]}</span></div>}
              </div>
            );
          })}
        </div>

        <aside aria-live="polite" className="verdict-col">
          <div className="card panel raised">
            <div className="panel__top"><span className="label">Live verdict</span><span className="mono">{answered}/10 answered</span></div>
            <div className="meter"><div style={{ width: `${answered * 10}%` }} /></div>
            {!win && <p style={{ margin: '14px 0 0', fontSize: 15.5, color: 'var(--ink-2)' }}>Answer at least 3 criteria — or pick a preset — to get a verdict.</p>}
            <ol className="verdicts">
              {ordered.map((v, k) => {
                const isWin = v.id === win, pct = Math.round(score[v.id] * 100);
                return (
                  <li key={v.id} className={'verdict' + (isWin ? ' win' : win ? ' ranked' : '')}>
                    <div className="verdict__row">
                      <span className="verdict__rank">{win ? String(k + 1).padStart(2, '0') : '—'}</span>
                      <div style={{ flex: 1, minWidth: 0 }}><div className="verdict__name">{v.name}</div><div className="verdict__sub">{v.sub}</div></div>
                      <span className="verdict__pct">{answered ? `${pct}% fit` : ''}</span>
                    </div>
                    <div className="meter"><div className={'bar-' + v.id} style={{ width: `${answered ? pct : 0}%` }} /></div>
                    {isWin && <p>{v.rec}</p>}
                  </li>
                );
              })}
            </ol>
          </div>
          {flagGroups.length > 0 && (
            <div className="card flag-groups">
              {flagGroups.map(g => (
                <div key={g.key}>
                  <div className="flag-group__t">{g.title}</div>
                  <div className="flag-pills">
                    {groups[g.key].map(f => <span key={f.n} className={'flag-pill ' + g.key}><span className="mono">#{f.n}</span> {f.t}</span>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      <section aria-labelledby="explore-h" className="explore">
        <button className="explore__btn" onClick={() => setExploreOpen(o => !o)} aria-expanded={exploreOpen} aria-controls="explore-panel">
          <span id="explore-h" className="explore__h">Need inspiration? <span className="accent">Browse {processes.length} real enterprise candidate processes.</span></span>
          <span aria-hidden="true" className="round-icon">{exploreOpen ? '−' : '+'}</span>
        </button>
        {exploreOpen && (
          <div id="explore-panel">
            <div className="depts" role="group" aria-label="Filter by department">
              {deptList.map(([name, count]) => (
                <button key={name} className="tog" aria-pressed={dept === name} onClick={() => setDept(name)}>{name} <span>({count})</span></button>
              ))}
            </div>
            <div className="suit-legend">
              <span><i className="sdot-classic" />Classic RPA</span>
              <span><i className="sdot-hybrid" />Hybrid RPA+AI</span>
              <span><i className="sdot-agentic" />Agentic-heavy</span>
            </div>
            <div className="procs">
              {procs.map(p => (
                <div key={p.name} className="card proc">
                  <div className="proc__dept">{p.departments.join(' · ')}</div>
                  <div className="proc__name">{p.name}</div>
                  <span className={'suit ' + p.suitability}><i className={'sdot-' + p.suitability} />{SUIT[p.suitability]}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
