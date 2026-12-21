'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, EyeOff, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { LogoPrimary, LogoReversed, DemoBanner } from '../../components/brand/Brand.jsx';
import { Button, Field, inputCls, Toast } from '../../components/ui.jsx';
import { apiFetch, setStoredUser, roleHome, cn } from '../../lib/utils.js';
import { ThemeFlipButton } from '../../components/navigation/TopBar.jsx';

const DEMO_ACCOUNTS = [
  { label: 'Customer', phone: '+231770102030' },
  { label: 'Merchant', phone: '+231880445566' },
  { label: 'Operations', phone: '+231990001111' },
];

export default function SignInPage() {
  const router = useRouter();
  const [mode, setMode] = useState('login'); // login | signup
  const [loginMethod, setLoginMethod] = useState('pin'); // pin | otp
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [code, setCode] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [stage, setStage] = useState('form'); // form | code
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const say = (message, error = false) => { setToast({ message, error }); setTimeout(() => setToast(null), 3600); };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('mode') === 'signup') setMode('signup');
  }, []);

  function finish(user) {
    setStoredUser(user);
    const q = new URLSearchParams(window.location.search);
    const next = q.get('next');
    router.push(next && next.startsWith('/') ? next : roleHome(user.role));
  }
  function switchMode(m) { setMode(m); setStage('form'); setCode(''); setPin(''); setConfirmPin(''); }

  async function loginWithPin(e) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await apiFetch('/api/auth/login', { method: 'POST', body: { phone, pin } });
      say(`Welcome back, ${r.user.name.split(' ')[0]}`);
      finish(r.user);
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }
  async function requestOtpCode() {
    const r = await apiFetch('/api/auth/otp', { method: 'POST', body: { action: 'request', phone } });
    setMockOtp(r.mockOtp || '');
    setStage('code');
    say(r.mockOtp ? `Demo code: ${r.mockOtp}` : 'Code sent.');
  }
  async function loginWithOtp(e) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await apiFetch('/api/auth/otp', { method: 'POST', body: { phone, code } });
      finish(r.user);
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }
  async function startSignup(e) {
    e.preventDefault();
    if (pin !== confirmPin) return say('PINs do not match.', true);
    setBusy(true);
    try { await requestOtpCode(); }
    catch (err) { say(err.message, true); } finally { setBusy(false); }
  }
  async function completeSignup(e) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await apiFetch('/api/auth/signup', { method: 'POST', body: { name, phone, pin, code } });
      say('Account created.');
      finish(r.user);
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }

  const pinField = (id, value, setValue, label) => (
    <Field label={label} htmlFor={id}>
      <span className="relative block">
        <input id={id} type={showPin ? 'text' : 'password'} className={cn(inputCls, 'pr-12')} value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric" autoComplete={id === 'pin' ? 'current-password' : 'new-password'} placeholder="••••" required minLength={4} />
        <button type="button" onClick={() => setShowPin((s) => !s)} aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
          {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </Field>
  );

  return (
    <div className="bg-art-light min-h-dvh">
      <DemoBanner />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-4 sm:px-6">
        <Link href="/" className="text-sm font-bold text-muted hover:text-primary">← Back to home</Link>
        <ThemeFlipButton />
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-12">
        <div className="flex items-start justify-center">
          <div className="w-full max-w-md rounded-[2rem] border border-line bg-white p-7 shadow-pop">
            <Link href="/" aria-label="Back to Tap&Go home"><LogoPrimary className="h-14 w-auto" /></Link>

            {/* Mode tabs */}
            <div className="mt-6 grid grid-cols-2 rounded-full bg-appbg p-1" role="tablist" aria-label="Sign in or create account">
              {[{ v: 'login', label: 'Sign in' }, { v: 'signup', label: 'Create account' }].map((t) => (
                <button key={t.v} role="tab" aria-selected={mode === t.v} onClick={() => switchMode(t.v)}
                  className={cn('rounded-full py-2.5 text-sm font-extrabold transition', mode === t.v ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink')}>
                  {t.label}
                </button>
              ))}
            </div>

            {mode === 'login' && stage === 'form' && (
              <>
                <h1 className="mt-6 text-2xl font-extrabold">Welcome back</h1>
                <p className="mt-1 text-sm text-muted">Sign in with your number and PIN.</p>
                {loginMethod === 'pin' ? (
                  <form onSubmit={loginWithPin} className="mt-5 space-y-4">
                    <Field label="Phone number" htmlFor="phone">
                      <input id="phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+231…" required />
                    </Field>
                    {pinField('pin', pin, setPin, 'PIN')}
                    <Button type="submit" className="w-full" disabled={busy}><KeyRound size={16} /> {busy ? 'Signing in…' : 'Sign in'}</Button>
                    <button type="button" onClick={() => setLoginMethod('otp')} className="w-full text-sm font-semibold text-primary">Sign in with a code instead</button>
                  </form>
                ) : (
                  <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await requestOtpCode(); } catch (err) { say(err.message, true); } finally { setBusy(false); } }} className="mt-5 space-y-4">
                    <Field label="Phone number" htmlFor="phone-otp">
                      <input id="phone-otp" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+231…" required />
                    </Field>
                    <Button type="submit" className="w-full" disabled={busy}><KeyRound size={16} /> {busy ? 'Sending…' : 'Send code'}</Button>
                    <button type="button" onClick={() => setLoginMethod('pin')} className="w-full text-sm font-semibold text-primary">Use your PIN instead</button>
                  </form>
                )}
                <div className="mt-5 rounded-2xl bg-appbg px-4 py-3">
                  <p className="text-xs font-bold text-muted">Demo accounts — tap to fill (PIN 2580):</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {DEMO_ACCOUNTS.map((a) => (
                      <button key={a.phone} type="button"
                        onClick={() => { setPhone(a.phone); setPin('2580'); setLoginMethod('pin'); setStage('form'); }}
                        className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-primary/40">
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {mode === 'login' && stage === 'code' && (
              <form onSubmit={loginWithOtp} className="mt-6 space-y-4">
                <h1 className="text-2xl font-extrabold">Enter your code</h1>
                {mockOtp && <p className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm">Demo code: <strong className="font-mono text-accent">{mockOtp}</strong></p>}
                <Field label="4-digit code" htmlFor="code">
                  <input id="code" className={inputCls} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••" required />
                </Field>
                <Button type="submit" className="w-full" disabled={busy}><ShieldCheck size={16} /> {busy ? 'Verifying…' : 'Verify & sign in'}</Button>
                <button type="button" onClick={() => setStage('form')} className="w-full text-sm font-semibold text-primary">Back</button>
              </form>
            )}

            {mode === 'signup' && stage === 'form' && (
              <>
                <h1 className="mt-6 text-2xl font-extrabold">Create your account</h1>
                <p className="mt-1 text-sm text-muted">Free. LRD + USD wallets included.</p>
                <form onSubmit={startSignup} className="mt-5 space-y-4">
                  <Field label="Full name" htmlFor="name">
                    <input id="name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" required minLength={2} />
                  </Field>
                  <Field label="Phone number" htmlFor="phone-su">
                    <input id="phone-su" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+231…" required />
                  </Field>
                  {pinField('pin-su', pin, setPin, 'Create PIN (4–6 digits)')}
                  {pinField('pin-confirm', confirmPin, setConfirmPin, 'Confirm PIN')}
                  <Button type="submit" className="w-full" disabled={busy}><UserPlus size={16} /> {busy ? 'Sending code…' : 'Continue'}</Button>
                </form>
              </>
            )}

            {mode === 'signup' && stage === 'code' && (
              <form onSubmit={completeSignup} className="mt-6 space-y-4">
                <h1 className="text-2xl font-extrabold">Verify your number</h1>
                <p className="text-sm text-muted">Code sent to <strong className="text-ink">{phone}</strong>.</p>
                {mockOtp && <p className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm">Demo code: <strong className="font-mono text-accent">{mockOtp}</strong></p>}
                <Field label="4-digit code" htmlFor="code-su">
                  <input id="code-su" className={inputCls} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••" required />
                </Field>
                <Button type="submit" className="w-full" disabled={busy}><ShieldCheck size={16} /> {busy ? 'Creating…' : 'Create account'}</Button>
                <button type="button" onClick={() => setStage('form')} className="w-full text-sm font-semibold text-primary">Back</button>
              </form>
            )}

            <p className="mt-5 text-center text-xs text-muted">By continuing you agree to our Terms &amp; Privacy Notice.</p>
          </div>
        </div>

        <div className="bg-logo-deep hidden flex-col rounded-[2rem] p-8 text-white shadow-pop lg:flex">
          <LogoReversed className="h-16 w-auto self-start" />
          <div className="mt-auto">
            <Image src="/brand/banner-everyday.webp" alt="Tap&Go wallet, card and everyday payments" width={1800} height={600} className="aspect-[3/1] w-full rounded-3xl object-cover" />
            <p className="mt-6 text-lg font-bold">Tap. Pay. Go.</p>
            <p className="mt-1 text-sm text-white/70">Cafés · Supermarkets · Pharmacies · Taxis</p>
          </div>
        </div>
      </div>
      <Toast toast={toast} />
    </div>
  );
}
