'use client';
import { useState } from 'react';
import { Share2, Download, Printer, CheckCircle2 } from 'lucide-react';
import { formatMoney, formatDateTime } from '../../lib/format.js';
import { Button } from '../ui.jsx';
import { LogoReversed } from '../brand/Brand.jsx';
import { DemoQr } from '../Qr.jsx';

function rows(tx) {
  return [
    ['Reference', tx.ref],
    ['Merchant / recipient', tx.counterparty],
    ['Detail', tx.detail],
    ['Method', tx.method || 'Tap&Go'],
    ['Date & time', formatDateTime(tx.createdAt)],
    ['Fee', formatMoney(tx.feeMinor || 0, tx.currency)],
  ];
}

function barcodeBars(seed = '') {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Array.from({ length: 42 }, (_, i) => {
    h = Math.imul(h ^ (h >> 13), 16777619);
    return ((h >>> (i % 13)) & 3) + 1;
  });
}

export function Receipt({ tx, onShareNote }) {
  const [copied, setCopied] = useState(false);
  if (!tx) return null;
  const total = tx.amountMinor + (tx.feeMinor || 0);
  const bars = barcodeBars(tx.ref);

  const text = `Tap&Go receipt (DEMO)\nRef: ${tx.ref}\n${tx.counterparty}\nAmount: ${formatMoney(tx.amountMinor, tx.currency)} · Fee: ${formatMoney(tx.feeMinor || 0, tx.currency)} · Total: ${formatMoney(total, tx.currency)}\nDate: ${formatDateTime(tx.createdAt)}\nStatus: Confirmed by Tap&Go sandbox server`;

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'Tap&Go receipt', text });
      else { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }
      onShareNote?.('Receipt shared/copied.');
    } catch {}
  }

  function receiptHtml() {
    const rowHtml = rows(tx).map(([k, v]) => `<tr><td>${k}</td><td><strong>${v}</strong></td></tr>`).join('');
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tap&Go Receipt ${tx.ref}</title>
<style>
  *{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}
  body{margin:0;background:#F7F6FA;display:flex;justify-content:center;padding:32px 16px}
  .receipt{width:420px;max-width:100%;background:#fff;border-radius:28px;overflow:hidden;box-shadow:0 24px 60px -20px rgba(37,16,79,.35)}
  .head{background:linear-gradient(135deg,#25104F,#5526C7 60%,#7546E8);color:#fff;padding:28px;text-align:center}
  .head .brand{font-size:26px;font-weight:800;letter-spacing:.5px}.head .brand span{color:#F47A22}
  .head .sub{font-size:10px;letter-spacing:4px;opacity:.75;margin-top:2px}
  .head .demo{display:inline-block;margin-top:12px;background:#F47A22;color:#fff;font-size:10px;font-weight:800;letter-spacing:2px;padding:4px 12px;border-radius:999px}
  .amount{text-align:center;padding:26px 28px 4px}
  .amount .label{font-size:11px;letter-spacing:3px;color:#837C90;font-weight:800}
  .amount .value{font-size:38px;font-weight:800;color:#201A2D;margin-top:6px}
  .amount .ok{display:inline-block;margin-top:10px;background:#E8F6F0;color:#16845D;font-weight:800;font-size:12px;padding:6px 14px;border-radius:999px}
  table{width:calc(100% - 56px);margin:18px 28px;border-collapse:collapse;font-size:14px}
  td{padding:10px 0;border-bottom:1px solid #ECE8F2;color:#837C90}td:last-child{text-align:right;color:#201A2D}
  .total td{border-bottom:none;border-top:2px solid #201A2D;font-size:16px;color:#201A2D}
  .foot{text-align:center;padding:6px 28px 28px;color:#837C90;font-size:12px}
  .bars{display:flex;justify-content:center;gap:2px;margin:14px 0 6px}
  .bars i{display:block;background:#201A2D;height:44px}
  .tag{font-weight:800;color:#5526C7;font-size:14px;margin-top:10px}
</style></head><body>
<div class="receipt">
  <div class="head"><div class="brand">Tap<span>&amp;</span>Go</div><div class="sub">CASHLESS PAYMENTS</div><span class="demo">DEMO RECEIPT</span></div>
  <div class="amount"><div class="label">TOTAL</div><div class="value">${formatMoney(total, tx.currency)}</div><span class="ok">✓ Confirmed by Tap&Go server</span></div>
  <table>${rowHtml}<tr class="total"><td><strong>Total ${tx.amountMinor < 0 ? 'debited' : 'credited'}</strong></td><td><strong>${formatMoney(total, tx.currency)}</strong></td></tr></table>
  <div class="foot"><div class="bars">${bars.map((w) => `<i style="width:${w}px"></i>`).join('')}</div>
  <div>${tx.ref}</div><div class="tag">Tap. Pay. Go.</div>
  <p>Sandbox receipt — no real funds moved.</p></div>
</div></body></html>`;
  }

  function downloadHtml() {
    const blob = new Blob([receiptHtml()], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tapgo-receipt-${tx.ref}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
    onShareNote?.('Receipt downloaded (HTML).');
  }

  function printReceipt() {
    const blob = new Blob([receiptHtml()], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const w = window.open(url, '_blank');
    if (!w) { window.location.href = url; return; }
    setTimeout(() => { try { w.focus(); w.print(); } catch {} }, 400);
  }

  return (
    <div>
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-card">
        {/* Receipt header */}
        <div className="bg-logo-deep relative px-6 pb-6 pt-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <LogoReversed className="h-12 w-auto" />
            <span className="mt-1.5 rounded-full bg-accent px-3 py-1 text-[10px] font-extrabold tracking-widest">DEMO RECEIPT</span>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.2em] text-white/60">
            <CheckCircle2 size={14} className="text-emerald-300" /> Confirmed by Tap&Go server
          </p>
          <p className="mt-1.5 text-4xl font-extrabold tracking-tight">{formatMoney(total, tx.currency)}</p>
          <p className="text-sm text-white/70">Total {tx.amountMinor < 0 ? 'debited' : 'credited'} · {tx.counterparty}</p>
        </div>

        {/* Perforation */}
        <div className="relative flex items-center px-2" aria-hidden>
          <span className="absolute -left-3 h-6 w-6 rounded-full bg-appbg" />
          <span className="absolute -right-3 h-6 w-6 rounded-full bg-appbg" />
          <span className="w-full border-t-2 border-dashed border-line" />
        </div>

        <div className="px-6 pb-5 pt-4">
          <dl className="divide-y divide-line text-sm">
            {rows(tx).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-muted">{k}</dt>
                <dd className="text-right font-bold text-ink">{v}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 border-t-2 !border-ink/70 py-3">
              <dt className="font-extrabold text-ink">Total {tx.amountMinor < 0 ? 'debited' : 'credited'}</dt>
              <dd className="text-lg font-extrabold text-ink">{formatMoney(total, tx.currency)}</dd>
            </div>
          </dl>

          <div className="mt-2 flex items-center gap-4">
            <div className="shrink-0"><DemoQr value={tx.ref} size={104} caption="" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex h-11 items-stretch gap-[2px]" aria-hidden>
                {bars.map((w, i) => <span key={i} className="bg-ink" style={{ width: w }} />)}
              </div>
              <p className="mt-1.5 truncate font-mono text-xs font-bold tracking-wider text-ink">{tx.ref}</p>
              <p className="text-xs text-muted">Scan to verify reference (demo)</p>
            </div>
          </div>
        </div>

        <div className="bg-appbg px-6 py-3.5 text-center">
          <p className="text-sm font-extrabold text-primary">Tap. Pay. <span className="text-accent">Go.</span></p>
          <p className="mt-0.5 text-[11px] text-muted">© 2026 Tap&Go · Sandbox receipt — no real funds moved</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Button variant="outline" onClick={share}><Share2 size={15} /> {copied ? 'Copied!' : 'Share'}</Button>
        <Button variant="outline" onClick={downloadHtml}><Download size={15} /> Download</Button>
        <Button variant="outline" onClick={printReceipt}><Printer size={15} /> Print</Button>
      </div>
    </div>
  );
}
