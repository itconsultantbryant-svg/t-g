'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Check, ChevronDown, LogOut, Moon, Search, Settings, Sun, User } from 'lucide-react';
import { LogoPrimary } from '../brand/Brand.jsx';
import { apiFetch, cn, getStoredUser, fetchMe, logoutUser } from '../../lib/utils.js';


export function applyTheme(mode) {
  const dark = mode === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  try { localStorage.setItem('tg_theme', mode); } catch {}
  window.dispatchEvent(new CustomEvent('tg-theme', { detail: mode }));
}
export function currentTheme() {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function ThemeMenu({ onDone }) {
  const [mode, setMode] = useState(() => currentTheme());
  const choose = (m) => { setMode(m); applyTheme(m); onDone?.(); };
  return (
    <div className="w-52 rounded-3xl border border-line bg-white p-2 shadow-pop" role="menu" aria-label="Theme">
      <p className="px-3 pb-1.5 pt-2 text-xs font-extrabold uppercase tracking-wider text-muted">Appearance</p>
      {[{ v: 'light', label: 'Light Mode', icon: Sun }, { v: 'dark', label: 'Dark Mode', icon: Moon }].map((o) => (
        <button key={o.v} role="menuitemradio" aria-checked={mode === o.v} onClick={() => choose(o.v)}
          className={cn('flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold transition hover:bg-primary/5', mode === o.v && 'bg-primary/5 text-primary')}>
          <o.icon size={17} /> {o.label} {mode === o.v && <Check size={16} className="ml-auto" />}
        </button>
      ))}
      <p className="px-3 pb-2 pt-1.5 text-[11px] text-muted">Applies instantly across the app and is remembered on this device.</p>
    </div>
  );
}

function NotificationsMenu({ role, onDone }) {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  async function load() {
    try {
      const r = await apiFetch(`/api/notifications?role=${role}`);
      setItems(r.notifications.slice(0, 12)); setUnread(r.unread);
    } catch {}
  }
  useEffect(() => {
    load();
    const t = setInterval(load, 4000); // live updates while open/closed behind badge
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(t); window.removeEventListener('focus', onFocus); };
  }, [role]);

  async function open(n) {
    try { await apiFetch('/api/notifications', { method: 'POST', body: { id: n.id } }); } catch {}
    onDone?.();
    if (n.link) router.push(n.link);
  }
  async function markAll() {
    try { await apiFetch('/api/notifications', { method: 'POST', body: { all: true } }); } catch {}
    load();
  }

  return (
    <div className="w-[min(92vw,360px)] rounded-3xl border border-line bg-white shadow-pop" role="menu" aria-label="Notifications">
      <div className="flex items-center justify-between px-4 pt-4">
        <p className="font-extrabold">Notifications {unread > 0 && <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">{unread} new</span>}</p>
        {unread > 0 && <button onClick={markAll} className="text-xs font-bold text-primary hover:underline">Mark all read</button>}
      </div>
      <div className="max-h-[55dvh] overflow-y-auto p-2">
        {items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted">No notifications yet. Payments, funding and ticket updates will appear here live.</p>
        ) : items.map((n) => (
          <button key={n.id} role="menuitem" onClick={() => open(n)}
            className="flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-primary/5">
            <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', n.read ? 'bg-line' : 'bg-accent')} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold">{n.title}</span><span className="shrink-0 text-[11px] text-muted">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></span>
              <span className="mt-0.5 block text-sm leading-snug text-muted">{n.body}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="border-t border-line px-4 py-2.5 text-[11px] text-muted">Tap a notification to open that section instantly.</p>
    </div>
  );
}

const ROLE_LINKS = {
  customer: { profile: '/profile', settings: '/profile' },
  merchant_owner: { profile: '/merchant/team', settings: '/merchant/team' },
  merchant_staff: { profile: '/merchant/team', settings: '/merchant/team' },
  support_agent: { profile: '/ops', settings: '/ops/audit' },
  operations: { profile: '/ops', settings: '/ops/audit' },
  risk_reviewer: { profile: '/ops', settings: '/ops/audit' },
  admin: { profile: '/ops', settings: '/ops/audit' },
};
function initialsOf(name = '?') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
}

export default function TopBar({ homeHref = '/home', showSearch = false }) {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(null); // 'theme' | 'notif' | 'profile'
  const [persona, setPersonaState] = useState(null);
  const [theme, setThemeState] = useState('light');
  const wrapRef = useRef(null);

  useEffect(() => {
    setPersonaState(getStoredUser());
    fetchMe().then((u) => u && setPersonaState(u));
    setThemeState(currentTheme());
    const onTheme = (e) => setThemeState(e.detail || currentTheme());
    window.addEventListener('tg-theme', onTheme);
    return () => window.removeEventListener('tg-theme', onTheme);
  }, []);

  useEffect(() => {
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpenMenu(null); };
    const onKey = (e) => { if (e.key === 'Escape') setOpenMenu(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  const role = persona?.role || 'customer';
  const links = ROLE_LINKS[role] || ROLE_LINKS.customer;
  const initials = initialsOf(persona?.name);
  const toggle = (m) => setOpenMenu((cur) => (cur === m ? null : m));

  async function logout() {
    setOpenMenu(null);
    await logoutUser();
    router.push('/sign-in');
  }

  const menuWrap = 'absolute right-0 top-full z-50 mt-2';

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3">
        <Link href={homeHref} aria-label="Tap&Go home" className="shrink-0 lg:hidden">
          <LogoPrimary className="h-8 w-auto sm:h-9" />
        </Link>
        {showSearch && (
          <div className="hidden max-w-sm flex-1 items-center gap-2 rounded-full bg-appbg px-4 py-2 text-sm text-muted md:flex">
            <Search size={16} /> <span>Search payments, people, merchants…</span>
          </div>
        )}
        <span className="ml-auto hidden rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-accent md:inline-flex">SANDBOX</span>

        <div className="relative ml-auto md:ml-0" ref={wrapRef}>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Theme toggle */}
            <div className="relative">
              <button onClick={() => toggle('theme')} aria-haspopup="menu" aria-expanded={openMenu === 'theme'} aria-label={`Appearance: ${theme} mode`}
                className="grid h-10 w-10 place-items-center rounded-full bg-appbg text-ink transition hover:bg-line">
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <AnimatePresence>
                {openMenu === 'theme' && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className={menuWrap}>
                    <ThemeMenu onDone={() => setOpenMenu(null)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => toggle('notif')} aria-haspopup="menu" aria-expanded={openMenu === 'notif'} aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-full bg-appbg text-ink transition hover:bg-line">
                <Bell size={18} />
                <NotifBadge role={role} />
              </button>
              <AnimatePresence>
                {openMenu === 'notif' && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className={menuWrap}>
                    <NotificationsMenu role={role} onDone={() => setOpenMenu(null)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile dropdown */}
            <div className="relative">
              <button onClick={() => toggle('profile')} aria-haspopup="menu" aria-expanded={openMenu === 'profile'} aria-label="Account menu"
                className="flex items-center gap-1 rounded-full bg-appbg py-1.5 pl-1.5 pr-2 transition hover:bg-line">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-extrabold text-white">{initials}</span>
                <span className="hidden text-sm font-semibold text-ink sm:block">{persona?.name?.split(' ')[0] || 'Account'}</span>
                <ChevronDown size={15} className={cn('text-muted transition', openMenu === 'profile' && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {openMenu === 'profile' && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className={menuWrap}>
                    <div className="w-60 rounded-3xl border border-line bg-white p-2 shadow-pop" role="menu" aria-label="Account">
                      <div className="flex items-center gap-3 rounded-2xl bg-appbg px-3 py-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">{initials}</span>
                        <span className="min-w-0"><span className="block truncate text-sm font-extrabold text-ink">{persona?.name || 'Tap&Go user'}</span><span className="block text-xs capitalize text-muted">{role.replace(/_/g, ' ')}</span></span>
                      </div>
                      <div className="mt-1.5">
                        <Link href={links.profile} role="menuitem" onClick={() => setOpenMenu(null)} className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-primary/5"><User size={17} className="text-primary" /> Profile</Link>
                        <Link href={links.settings} role="menuitem" onClick={() => setOpenMenu(null)} className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-primary/5"><Settings size={17} className="text-primary" /> Settings</Link>
                        <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-error transition hover:bg-red-50"><LogOut size={17} /> Log out</button>
                      </div>
                      <p className="px-3 pb-2 pt-1 text-[11px] text-muted">Tap&Go sandbox account</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function NotifBadge({ role }) {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let alive = true;
    async function load() {
      try { const r = await apiFetch(`/api/notifications?role=${role}`); if (alive) setUnread(r.unread); } catch {}
    }
    load();
    const t = setInterval(load, 4000);
    return () => { alive = false; clearInterval(t); };
  }, [role]);
  if (!unread) return null;
  return <span aria-label={`${unread} unread`} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-extrabold text-white">{unread > 9 ? '9+' : unread}</span>;
}

/** Standalone Light/Dark flip button (used on public landing & sign-in headers). */
export function ThemeFlipButton({ className = '' }) {
  const [theme, setThemeState] = useState('light');
  useEffect(() => {
    setThemeState(currentTheme());
    const onTheme = (e) => setThemeState(e.detail || currentTheme());
    window.addEventListener('tg-theme', onTheme);
    return () => window.removeEventListener('tg-theme', onTheme);
  }, []);
  return (
    <button onClick={() => { const next = theme === 'dark' ? 'light' : 'dark'; setThemeState(next); applyTheme(next); }}
      aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`} aria-pressed={theme === 'dark'}
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-sm transition hover:border-primary/40 ${className}`}>
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      <span className="hidden sm:inline">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
    </button>
  );
}
