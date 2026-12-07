'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/** Real QR encoding of the demo payment code — labelled non-payable in sandbox. */
export function DemoQr({ value, size = 220, caption }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { width: size * 2, margin: 1, color: { dark: '#25104F', light: '#ffffff' } })
      .then((u) => alive && setSrc(u)).catch(() => {});
    return () => { alive = false; };
  }, [value, size]);
  return (
    <figure className="text-center">
      {src
        ? <img src={src} alt={`Demo QR code encoding payment code ${value}`} width={size} height={size} className="mx-auto rounded-2xl border border-line bg-white p-2" />
        : <div className="mx-auto animate-pulse rounded-2xl bg-line/60" style={{ width: size, height: size }} aria-label="Generating QR code" />}
      <figcaption className="mt-2 text-xs font-semibold text-accent">
        DEMO QR — SANDBOX VISUAL, NOT PAYABLE WITH REAL FUNDS
      </figcaption>
      {caption && <p className="mt-1 text-xs text-muted">{caption}</p>}
    </figure>
  );
}
