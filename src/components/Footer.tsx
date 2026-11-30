import { site } from '../lib/data';
import { AutomatifyLogo } from './Logos';

export function Footer() {
  return (
    <footer className="site-ftr">
      <div className="site-ftr__in">
        <a href="https://automatify.ch/en" target="_blank" rel="noopener" style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
          <AutomatifyLogo height={18} />
        </a>
        <span>{site.academic.footer}</span>
        <span>{site.lecturer.name} · <a href={`mailto:${site.lecturer.email}`}>{site.lecturer.email}</a></span>
      </div>
    </footer>
  );
}
