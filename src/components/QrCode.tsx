import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** Client-side QR code rendered as a crisp inline SVG — no external API calls. */
export function QrCode({ value, label }: { value: string; label: string }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(value);
    q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return { n, d };
  }, [value]);
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
      <path d={d} fill="#000" />
    </svg>
  );
}
