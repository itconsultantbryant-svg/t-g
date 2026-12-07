'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { BadgeCheck, Smartphone, Bell, Globe, LogOut, KeyRound, MonitorSmartphone } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Toast } from '../../../components/ui.jsx';
import { apiFetch, setPersona, PERSONAS } from '../../../lib/utils.js';
import { LogoPrimary } from '../../../components/brand/Brand.jsx';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [verification, setVerification] = useState('Verified');
  const [language, setLanguage] = useState('English');
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  useEffect(() => { apiFetch('/api/wallet').then((r) => setUser(r.user)).catch(() => {}); }, []);

  function signOut() {
    localStorage.removeItem('tg_persona');
    router.push('/sign-in');
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Profile & settings" subtitle="Your account, verification, security and preferences." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-4">
              <LogoPrimary className="h-14 w-auto" />
              <div className="flex-1">
                <p className="text-lg font-extrabold">{user?.name || 'Hawa Kromah'}</p>
                <p className="text-sm text-muted">@{user?.handle || 'hawa.k'} · {user?.phone || '+231770102030'}</p>
              </div>
              <StatusChip status={verification} />
            </div>
            <div className="mt-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold"><BadgeCheck size={16} className="text-success" /> Identity verification</h3>
              <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Verification statuses">
                {['Not started', 'In review', 'Verified', 'Action required'].map((s) => (
                  <button key={s} onClick={() => { setVerification(s); say(`Demo verification status set to “${s}”. Production is set by the verification partner.`); }}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${verification === s ? 'bg-primary text-white' : 'border border-line bg-white text-muted hover:border-primary/40'}`}>{s}</button>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-muted">Payments work in sandbox. In production, limits rise after verification with an approved partner — we only store the outcome, not unnecessary identity documents.</p>
            </div>
          </Card>

          <Card>
            <h3 className="flex items-center gap-2 font-extrabold"><KeyRound size={17} className="text-primary" /> Security</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3"><span>Payment PIN</span><Button variant="outline" className="!px-3 !py-1.5 !text-xs" onClick={() => say('PIN change is disabled in demo — your PIN is 2580 and is verified server-side (hashed).')}>Change PIN</Button></li>
              <li className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3"><span>Biometrics on this device</span><span className="text-xs font-bold text-muted">Not set up</span></li>
              <li className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3"><span>Trusted devices</span><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted"><MonitorSmartphone size={14} /> This browser (demo)</span></li>
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="flex items-center gap-2 font-extrabold"><Bell size={17} className="text-primary" /> Preferences</h3>
            <div className="mt-4 space-y-4">
              <Field label="Language" htmlFor="lang"><select id="lang" className={inputCls} value={language} onChange={(e) => setLanguage(e.target.value)}><option>English</option><option>Français</option></select></Field>
              <label className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3 text-sm font-semibold">Payment confirmations <input type="checkbox" defaultChecked className="accent-[#5526C7] h-5 w-5" onChange={() => say('Notification preference saved (demo).')} /></label>
              <label className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3 text-sm font-semibold">Security alerts <input type="checkbox" defaultChecked className="accent-[#5526C7] h-5 w-5" onChange={() => say('Notification preference saved (demo).')} /></label>
              <Field label="Default currency display" htmlFor="dc"><select id="dc" className={inputCls}><option>LRD first</option><option>USD first</option></select></Field>
            </div>
          </Card>

          <Card>
            <h3 className="flex items-center gap-2 font-extrabold"><Smartphone size={17} className="text-primary" /> Demo workspace</h3>
            <p className="mt-1.5 text-sm text-muted">Switch persona to test role boundaries. The API enforces the role on the server; the UI guard is only a convenience.</p>
            <div className="mt-3 grid gap-2">
              {Object.values(PERSONAS).map((p) => (
                <button key={p.role} onClick={() => { setPersona(p.role); router.push(p.role === 'customer' ? '/home' : p.role === 'merchant_owner' ? '/merchant' : '/ops'); }}
                  className="flex items-center justify-between rounded-2xl border border-line px-4 py-3 text-left text-sm font-bold transition hover:border-primary/40">
                  {p.label} — {p.name} <span className="text-primary">Switch →</span>
                </button>
              ))}
            </div>
            <Button variant="danger" className="mt-4 w-full" onClick={signOut}><LogOut size={16} /> Sign out (demo)</Button>
          </Card>

          <p className="flex items-center gap-2 text-xs text-muted"><Globe size={13} /> Tap&Go sandbox build · Africa/Monrovia times shown in receipts.</p>
        </div>
      </div>
      <Toast toast={toast} />
    </motion.div>
  );
}
