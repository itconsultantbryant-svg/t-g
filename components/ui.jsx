'use client';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '../lib/utils.js';

export function Button({ variant = 'primary', className, children, ...props }) {
  const styles = {
    primary: 'bg-primary text-white hover:bg-primary-2 shadow-sm',
    accent: 'bg-accent text-white hover:brightness-105 shadow-sm',
    outline: 'bg-white border border-line text-ink hover:border-primary/40',
    ghost: 'text-primary hover:bg-primary/5',
    danger: 'bg-error text-white hover:brightness-105',
  };
  return (
    <button {...props}
      className={cn('inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-accent', styles[variant], className)}>
      {children}
    </button>
  );
}

export function Card({ className, children, ...props }) {
  return <section {...props} className={cn('bg-white border border-line rounded-3xl shadow-card p-5', className)}>{children}</section>;
}

const STATUS_STYLES = {
  confirmed: 'bg-emerald-50 text-success border-emerald-200',
  successful: 'bg-emerald-50 text-success border-emerald-200',
  Active: 'bg-emerald-50 text-success border-emerald-200',
  Verified: 'bg-emerald-50 text-success border-emerald-200',
  pending: 'bg-orange-50 text-accent border-orange-200',
  processing: 'bg-orange-50 text-accent border-orange-200',
  Open: 'bg-orange-50 text-accent border-orange-200',
  'Awaiting review': 'bg-orange-50 text-accent border-orange-200',
  'In review': 'bg-orange-50 text-accent border-orange-200',
  Invited: 'bg-orange-50 text-accent border-orange-200',
  failed: 'bg-red-50 text-error border-red-200',
  expired: 'bg-red-50 text-error border-red-200',
  Frozen: 'bg-red-50 text-error border-red-200',
  'Pending review': 'bg-orange-50 text-accent border-orange-200',
};
export function StatusChip({ status }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize', STATUS_STYLES[status] || 'bg-appbg text-muted border-line')}>{status}</span>;
}

export function Field({ label, hint, error, children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1 block text-xs font-medium text-error">{error}</span>
        : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export const inputCls = 'w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition';

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted max-w-xl">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4">
      {Icon && <div className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-primary/5 text-primary"><Icon size={26} /></div>}
      <p className="font-bold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SkeletonRows({ n = 4 }) {
  return (
    <div className="space-y-3" aria-label="Loading">
      {Array.from({ length: n }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-line/60 animate-pulse" />)}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-end sm:place-items-center bg-deep/50 p-0 sm:p-4" onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} transition={{ duration: .22 }}
            className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-pop"
            onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-appbg hover:bg-line"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PinPad({ value, onChange }) {
  return (
    <div>
      <div className="mb-3 flex justify-center gap-2" aria-label={`PIN entered ${value.length} digits`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn('h-3.5 w-3.5 rounded-full border-2', i < value.length ? 'bg-primary border-primary' : 'border-line bg-white')} />
        ))}
      </div>
      <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) => (
          <button key={i} type="button" disabled={!k} aria-label={k === '⌫' ? 'Delete' : k || undefined}
            onClick={() => onChange(k === '⌫' ? value.slice(0, -1) : (value + k).slice(0, 4))}
            className="h-12 rounded-2xl bg-appbg text-lg font-bold text-ink transition hover:bg-primary/10 active:scale-95 disabled:opacity-0">
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toast({ toast }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          role="status" className={cn('fixed bottom-24 sm:bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-pop', toast.error ? 'bg-error' : 'bg-deep')}>
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useToast() {
  // tiny hook-free helper is implemented in pages via useState; kept for parity
  return null;
}
