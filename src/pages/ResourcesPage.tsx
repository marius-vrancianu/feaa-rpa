import { useState } from 'react';
import { resources as R } from '../lib/data';
import { Rich } from '../lib/rich';

export function ResourcesPage() {
  const [tab, setTab] = useState(R.guides[0].id);
  const [faq, setFaq] = useState(0);
  const guide = R.guides.find(g => g.id === tab) ?? R.guides[0];

  return (
    <main id="main" className="page-main">
      <div className="eyebrow">Platforms &amp; Start</div>
      <h1 className="page-h1">The landscape — <span className="accent">and your first bot.</span></h1>

      <h2 className="res-h rpa">[RPA] The Big 3 RPA platforms</h2>
      <div className="grid-300">
        {R.rpaLeaders.map(v => <div key={v.name} className="card vendor"><div className="vendor__n">{v.name}</div><div className="vendor__t">{v.text}</div></div>)}
      </div>
      <div className="card gartner">
        <div className="label">{R.gartner.title}</div>
        <div className="gartner__grid">
          {R.gartner.quadrants.map(q => <div key={q.name}><strong>{q.name}</strong> — {q.vendors}</div>)}
        </div>
        <div className="gartner__note">{R.gartner.note}</div>
      </div>

      <h2 className="res-h ai">[AI / Agentic] The frontier APA platforms</h2>
      <div className="grid-220">
        {R.apaPlatforms.map(v => <div key={v.name} className="card vendor sm"><div className="vendor__n">{v.name}</div><div className="vendor__t">{v.text}</div></div>)}
      </div>

      <h2 className="h2-sm sec-h">How to start <span className="accent">building today.</span></h2>
      <div role="tablist" aria-label="Platform guides" className="tabs">
        {R.guides.map(g => (
          <button key={g.id} role="tab" id={'tab-' + g.id} aria-controls="guide-panel" aria-selected={tab === g.id} tabIndex={tab === g.id ? 0 : -1} className="tog"
            onClick={() => setTab(g.id)}
            onKeyDown={e => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              e.preventDefault(); e.stopPropagation();
              const i = R.guides.findIndex(x => x.id === tab), n = R.guides.length;
              const next = R.guides[(i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n];
              setTab(next.id);
              document.getElementById('tab-' + next.id)?.focus();
            }}>{g.name}</button>
        ))}
      </div>
      <div role="tabpanel" id="guide-panel" aria-labelledby={'tab-' + guide.id} className="card tabpanel">
        <ol className="steps">
          {guide.steps.map((s, i) => <li key={i}><span>{String(i + 1).padStart(2, '0')}</span><span><Rich text={s} /></span></li>)}
        </ol>
        <div className="reqs"><span className="label">Requirements</span> · {guide.requirements}</div>
      </div>

      <h2 className="h2-sm sec-h">Local &amp; open-weight <span className="accent">LLMs.</span></h2>
      <p style={{ margin: '12px 0 0', maxWidth: '60ch', color: 'var(--ink-2)' }}>{R.localLlms.intro}</p>
      <div className="grid-280">
        {R.localLlms.items.map(l => (
          <a key={l.name} href={l.url} target="_blank" rel="noopener" className="card llm"><b>{l.name} ↗</b><span>{l.text}</span></a>
        ))}
      </div>

      <div className="faq-read">
        <div>
          <h2 className="h2-sm">Student FAQ</h2>
          <div className="faq">
            {R.faqs.map((f, i) => (
              <div key={f.q}>
                <button onClick={() => setFaq(o => (o === i ? -1 : i))} aria-expanded={faq === i} aria-controls={'faq-' + i}>
                  {f.q}<span aria-hidden="true">{faq === i ? '−' : '+'}</span>
                </button>
                {faq === i && <p id={'faq-' + i}>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="h2-sm">{R.whichAi.q}</h2>
          <p className="reading-intro">{R.whichAi.intro}</p>
          <ul className="reading">
            {R.whichAi.links.map(l => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener">
                  <span>{l.t} <span className="reading__host">{new URL(l.url).hostname.replace(/^www\./, '')}</span></span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
