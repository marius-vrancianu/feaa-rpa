import { Fragment } from 'react';
import type { Demo } from '../lib/types';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Demo cue card: "▶ Watch demo" opens the video lightbox; "● Live in lecture" expands an under-the-hood note. */
export function DemoCard({ demo, label, expanded, onClick }: { demo: Demo; label: string; expanded: boolean; onClick: () => void }) {
  const video = !!demo.videoUrl;
  const cta = video
    ? `Play video${demo.start ? ` from ${fmt(demo.start)}` : ''} →`
    : expanded ? 'Hide details ↑' : 'What happens under the hood ↓';
  return (
    <div className="card demo">
      <button onClick={onClick} {...(video ? { 'aria-haspopup': 'dialog' as const } : { 'aria-expanded': expanded })}>
        <div className="demo__top">
          <span className={'demo__pill' + (video ? ' video' : '')}>{video ? '▶ Watch demo' : '● Live in lecture'}</span>
          <span className="demo__label">{label}</span>
        </div>
        <div className="demo__title">{demo.title}</div>
        <div className="demo__scenario">{demo.scenario}</div>
        <div className="demo__steps">
          {demo.steps.map((t, j) => (
            <Fragment key={j}>
              {j > 0 && <span aria-hidden="true" className="muted">→</span>}
              <span className="step-chip">{t}</span>
            </Fragment>
          ))}
        </div>
        <span className="demo__cta">{cta}</span>
      </button>
      {!video && expanded && (
        <div className="demo__hood">
          <div className="label">What happens under the hood</div>
          <p>{demo.hood}</p>
        </div>
      )}
    </div>
  );
}
