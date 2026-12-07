'use client';
import { useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Check } from 'lucide-react';
import { Button, Card, PageHeader, Toast } from '../../../components/ui.jsx';
import { DemoQr } from '../../../components/Qr.jsx';

export default function ReceivePage() {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const link = 'tapgo.demo/pay/hawa.k';
  async function copy() {
    try { await navigator.clipboard.writeText(`https://${link}`); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { setToast({ message: 'Copy failed — select the link manually.', error: true }); setTimeout(() => setToast(null), 3000); }
  }
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Receive money" subtitle="Share your Tap&Go handle or payment link. The sender scans, reviews and confirms — you’ll see the credit only once the server posts it." />
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
        <Card className="text-center">
          <DemoQr value="https://tapgo.demo/pay/hawa.k" caption="Encodes your demo handle @hawa.k. Amount is optional — in production the sender enters it and confirms before sending." />
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="font-extrabold">Your payment link</h2>
            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-appbg px-4 py-3">
              <code className="flex-1 truncate text-sm font-semibold">{link}</code>
              <Button variant="ghost" onClick={copy} aria-label="Copy payment link">{copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}</Button>
            </div>
            <p className="mt-2 text-xs text-muted">Handle: <strong className="text-ink">@hawa.k</strong> · Phone: +231 77 010 2030</p>
            <div className="mt-4 space-y-2 text-sm text-muted">
              <p>1. Share the QR or link with the sender.</p>
              <p>2. They enter the amount and confirm with their PIN.</p>
              <p>3. The credit appears in Activity once confirmed by the server.</p>
            </div>
          </Card>
        </div>
      </div>
      <Toast toast={toast} />
    </motion.div>
  );
}
