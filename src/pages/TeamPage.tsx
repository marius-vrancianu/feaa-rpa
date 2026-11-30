import { useState } from 'react';
import { roles, stages } from '../lib/data';

export function TeamPage() {
  const [lens, setLens] = useState<'classic' | 'agentic'>('classic');
  const [selRole, setSelRole] = useState<string | null>(null);
  const [selStage, setSelStage] = useState<number | null>(null);
  const ag = lens === 'agentic';
  const anySel = selRole !== null || selStage !== null;
  const stg = selStage !== null ? stages[selStage] : null;

  return (
    <main id="main" className="page-main">
      <div className="eyebrow">Team &amp; Delivery</div>
      <h1 className="page-h1">Who builds the robot — <span className="accent">and in what order.</span></h1>
      <p className="lede">Select a role to light up every stage it touches. Select a stage to see who owns it.</p>
      <div className="team-tools">
        <div role="group" aria-label="Era lens" className="seg">
          <button onClick={() => setLens('classic')} aria-pressed={!ag}>Classic RPA delivery</button>
          <button onClick={() => setLens('agentic')} aria-pressed={ag}>✦ 2026 Agentic shift</button>
        </div>
        {anySel && <button className="tog" onClick={() => { setSelRole(null); setSelStage(null); }}>Clear selection ×</button>}
      </div>

      <div className="team-cols">
        <div className="team-roles">
          <h2 className="col-h">The 5 core roles</h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {roles.map(r => {
              const related = selRole ? selRole === r.id : stg ? (stg.roles.includes(r.id) || stg.support.includes(r.id)) : true;
              const lit = anySel && related;
              return (
                <button key={r.id} aria-pressed={selRole === r.id}
                  className={'role' + (lit ? ' lit' : '') + (anySel && !related ? ' dim' : '')}
                  onClick={() => { setSelRole(s => (s === r.id ? null : r.id)); setSelStage(null); }}>
                  <span className="role__id">{r.id}</span>
                  <span className="role__name">{r.name}</span>
                  <span className="role__blurb">{r.blurb}</span>
                  {ag && <span className="agentic-note">✦ {r.agentic}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="team-stages">
          <h2 className="col-h">The 11-stage delivery pipeline</h2>
          <ol className="pipeline">
            {stages.map((g, i) => {
              const inv = selRole ? (g.roles.includes(selRole) || g.support.includes(selRole)) : selStage !== null ? selStage === i : true;
              const lit = anySel && inv;
              const chips = [
                ...g.roles.map(t => ({ t, support: false, hit: t === selRole })),
                ...g.support.map(t => ({ t: t + ' · support', support: true, hit: t === selRole })),
              ];
              return (
                <li key={g.name} className={(lit ? 'lit' : '') + (anySel && !inv ? ' dim' : '')}>
                  <div aria-hidden="true" className="pipe-rail"><span className="ln" /><span className="nd" /></div>
                  <button aria-pressed={selStage === i} className={'stage' + (lit ? ' lit' : '')}
                    onClick={() => { setSelStage(s => (s === i ? null : i)); setSelRole(null); }}>
                    <span className="stage__top"><span className="stage__num">{String(i + 1).padStart(2, '0')}</span><span className="stage__name">{g.name}</span></span>
                    <span className="chips">
                      {chips.map(c => <span key={c.t} className={'chip' + (c.support ? ' support' : '') + (c.hit ? ' hit' : '')}>{c.t}</span>)}
                    </span>
                    {selStage === i && <span className="stage__note">{g.note}</span>}
                    {ag && g.agentic && <span className="agentic-note">✦ {g.agentic}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="pipe-foot">Dashed chip = supporting role.</p>
        </div>
      </div>
    </main>
  );
}
