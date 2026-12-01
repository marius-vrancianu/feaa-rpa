import { site } from '../lib/data';
import { AutomatifyLogo } from './Logos';

function backToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  // Return keyboard focus to the top of the page too.
  document.querySelector<HTMLElement>('.brand')?.focus({ preventScroll: true });
}

export function Footer() {
  return (
    <footer className="site-ftr">
      <div className="site-ftr__in">
        <a href="https://automatify.ch/en" target="_blank" rel="noopener" style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
          <AutomatifyLogo height={18} />
        </a>
        <span>{site.academic.footer}</span>
        <span>{site.lecturer.name} · <a href={`mailto:${site.lecturer.email}`}>{site.lecturer.email}</a></span>
        <span>
          Illustrations: <a href="https://www.svgrepo.com/" target="_blank" rel="noopener">SVG Repo</a>
          {' · “old computer 1980” by '}<a href="https://svgstud.io/" target="_blank" rel="noopener">svgstud.io</a>
          {', '}<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a>{', adapted'}
        </span>
        <button className="btn-ghost to-top" onClick={backToTop}>Back to top <span aria-hidden="true">↑</span></button>
      </div>
    </footer>
  );
}
