import { AutomatifyLogo, FeaaLogo } from '../components/Logos';
import { QrCode } from '../components/QrCode';
import { asset, site } from '../lib/data';
import { Rich } from '../lib/rich';

export function ContactPage() {
  const { lecturer: L, company: C } = site;
  return (
    <main id="main" className="page-main">
      <div className="eyebrow">Contact</div>
      <h1 className="page-h1">Questions after class? <span className="accent">Let’s talk.</span></h1>

      <div className="contact-grid">
        <div className="card contact-card">
          <div className="label">Lecturer</div>
          <img src={asset('images/marius-portrait.jpg')} alt={`Portrait of ${L.name}`} className="portrait" width={132} height={132} />
          <div>
            <div className="contact-card__name">{L.name}</div>
            <div style={{ marginTop: 4, color: 'var(--ink-2)' }}>{L.role}</div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <a href={`mailto:${L.email}`} className="btn-primary" style={{ minHeight: 48, padding: '0 20px', fontSize: 16 }}>Email</a>
            <a href={L.linkedin} target="_blank" rel="noopener" className="btn-ghost" style={{ background: 'transparent' }}>LinkedIn ↗</a>
          </div>
          <div className="small-muted">{L.email}</div>
        </div>

        <div className="card contact-card">
          <div className="label">Company</div>
          <AutomatifyLogo height={30} className="co-logo" />
          <p>{C.profile}</p>
          <div className="contact-links">
            {C.links.map(l => <a key={l.url} href={l.url} target="_blank" rel="noopener" className="link-row">{l.t} <span aria-hidden="true">↗</span></a>)}
          </div>
          <div className="small-muted">{C.address} · <a href={`mailto:${C.email}`}>{C.email}</a></div>
        </div>

        <div className="card contact-card">
          <div className="label">Academic context</div>
          <span style={{ justifySelf: 'start', display: 'flex' }}><FeaaLogo height={44} pad="8px 12px" /></span>
          <p><Rich text={site.academic.text} /></p>
          <p className="courtesy"><Rich text={site.academic.courtesy} /></p>
          <div className="qr-row">
            <div className="qr-box" style={{ width: 148, height: 148, padding: 10, border: '1px solid var(--line)', boxSizing: 'content-box' }}>
              <QrCode value={site.siteUrl} label={`QR code linking to ${site.siteLabel}`} />
            </div>
            <div className="qr-url">marius-vrancianu<br />.github.io/feaa-rpa/</div>
          </div>
        </div>
      </div>

      <aside aria-label="Disclaimer" className="disclaimer">
        <p><b>Disclaimer:</b> {site.disclaimer} <span className="disclaimer__sign">— {site.disclaimerSign}</span></p>
      </aside>
    </main>
  );
}
