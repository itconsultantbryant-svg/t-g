'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Send, X } from 'lucide-react';
import { apiFetch, cn, getPersona } from '../lib/utils.js';

/** Floating support chat for Merchant & Operations dashboards (sandbox). */
export default function ChatBar({ channel, title = 'Tap&Go Support', subtitle = 'Sandbox chat · replies in seconds' }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);
  const ch = channel || 'merchant_owner';

  async function load() {
    try {
      const role = getPersona().role;
      const r = await apiFetch(`/api/chat?channel=${ch}`, { role });
      setMessages(r.messages || []);
    } catch {}
  }
  useEffect(() => {
    if (!open) return;
    load();
    const t = setInterval(load, 3500);
    return () => clearInterval(t);
  }, [open, ch]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, open]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      const role = getPersona().role;
      const r = await apiFetch('/api/chat', { method: 'POST', role, body: { channel: ch, text } });
      setMessages(r.messages || []);
      setText('');
    } catch {}
    finally { setBusy(false); }
  }

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close support chat' : 'Open support chat'} aria-expanded={open}
        className="fixed bottom-24 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-white shadow-pop transition hover:bg-primary-2 lg:bottom-6 lg:right-6">
        {open ? <X size={24} /> : <MessageCircle size={24} />}
        {!open && <span className="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-accent" aria-hidden />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.section initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            aria-label="Support chat"
            className="fixed bottom-40 right-4 z-50 flex h-[420px] w-[min(92vw,360px)] flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-pop lg:bottom-24 lg:right-6">
            <header className="bg-logo-deep flex items-center gap-3 px-4 py-3.5 text-white">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-extrabold">T</span>
              <span className="flex-1">
                <span className="block text-sm font-extrabold">{title}</span>
                <span className="block text-[11px] text-white/70">{subtitle}</span>
              </span>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-8 w-8 place-items-center rounded-full bg-white/15 hover:bg-white/25"><X size={16} /></button>
            </header>
            <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-appbg px-3.5 py-3.5" role="log" aria-live="polite">
              {messages.length === 0 && <p className="py-8 text-center text-sm text-muted">No messages yet. Say hello below.</p>}
              {messages.map((m) => {
                const mine = m.from !== 'support' && m.from !== 'system';
                return (
                  <div key={m.id} className={cn('max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug', mine ? 'ml-auto rounded-br-md bg-primary text-white' : 'mr-auto rounded-bl-md bg-white text-ink shadow-sm')}>
                    {m.text}
                    <span className={cn('mt-1 block text-[10px]', mine ? 'text-white/70' : 'text-muted')}>{new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {m.from === 'support' ? 'Tap&Go Support' : m.from}</span>
                  </div>
                );
              })}
            </div>
            <form onSubmit={send} className="flex items-center gap-2 border-t border-line bg-white px-3 py-2.5">
              <label htmlFor="chat-input" className="sr-only">Message Tap&Go support</label>
              <input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…"
                className="min-w-0 flex-1 rounded-full border border-line bg-appbg px-4 py-2.5 text-sm text-ink outline-none focus:border-primary" />
              <button type="submit" disabled={busy || !text.trim()} aria-label="Send message"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-white transition disabled:opacity-50 hover:brightness-105">
                <Send size={17} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
