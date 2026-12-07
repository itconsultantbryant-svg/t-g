'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { LogoPrimary, DemoBanner } from '../../components/brand/Brand.jsx';
import { Button, Field, inputCls, Toast } from '../../components/ui.jsx';
import { apiFetch, setPersona } from '../../lib/utils.js';
import { ThemeFlipButton } from '../../components/navigation/TopBar.jsx';
import { LogoReversed } from '../../components/brand/Brand.jsx';

export default function SignInPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('+231770102030');
  const [code, setCode] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const say = (message, error = false) => { setToast({ message, error }); setTimeout(() => setToast(null), 3600); };

  async function requestOtp(e) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await apiFetch('/api/auth/otp', { method: 'POST', body: { action: 'request', phone } });
      setMockOtp(r.mockOtp); setStep('code');
      say(`Demo OTP sent (sandbox). Code shown here because this is a mock: ${r.mockOtp}`);
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }
  async function verifyOtp(e) {
    e.preventDefault(); setBusy(true);
    try {
      await apiFetch('/api/auth/otp', { method: 'POST', body: { phone, code } });
      setPersona('customer');
      router.push('/home');
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }

  return (
    <div className="bg-art-light min-h-dvh">
      <DemoBanner />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-4 sm:px-6">
        <p className="text-sm font-bold text-muted">Tap&Go secure sign-in</p>
        <ThemeFlipButton />
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-14">
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md rounded-[2rem] border border-line bg-white p-7 shadow-pop">
            <Link href="/" aria-label="Back to Tap&Go home"><LogoPrimary className="h-14 w-auto" /></Link>
            <h1 className="mt-6 text-2xl font-extrabold">Welcome back</h1>
            <p className="mt-1 text-sm text-muted">Sign in with your phone number. We’ll send a one-time code.</p>

            {step === 'phone' ? (
              <form onSubmit={requestOtp} className="mt-6 space-y-4">
                <Field label="Phone number" htmlFor="phone" hint="Liberia (+231). Demo number pre-filled.">
                  <input id="phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" required />
                </Field>
                <Button type="submit" className="w-full" disabled={busy}><KeyRound size={16} /> {busy ? 'Sending…' : 'Send demo code'}</Button>
              </form>
            ) : (
              <form onSubmit={verifyOtp} className="mt-6 space-y-4">
                <div className="rounded-2xl bg-orange-50 border border-orange-200 px-4 py-3 text-sm text-ink" role="status">
                  <strong>Mock OTP (sandbox only):</strong> <span className="font-mono font-bold text-accent">{mockOtp}</span>
                  <p className="mt-1 text-xs text-muted">Production sends this by SMS via an OTP provider and never displays it.</p>
                </div>
                <Field label="One-time code" htmlFor="code">
                  <input id="code" className={inputCls} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••" required />
                </Field>
                <Button type="submit" className="w-full" disabled={busy}><ShieldCheck size={16} /> {busy ? 'Verifying…' : 'Verify & sign in'}</Button>
                <button type="button" onClick={() => setStep('phone')} className="w-full text-sm font-semibold text-primary">Use a different number</button>
              </form>
            )}

            <p className="mt-6 text-xs leading-relaxed text-muted">
              By continuing you agree to the demo Terms and Privacy Notice. Real accounts require phone verification,
              PIN setup and identity checks before higher limits apply. Demo PIN for payments: <strong className="text-ink">2580</strong>.
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { setPersona('merchant_owner'); router.push('/merchant'); }}>Merchant demo</Button>
              <Button variant="outline" className="flex-1" onClick={() => { setPersona('support_agent'); router.push('/ops'); }}>Ops demo</Button>
            </div>
          </div>
        </div>

        <div className="bg-art-dark hidden flex-col rounded-[2rem] p-8 text-white shadow-pop lg:flex">
          <LogoReversed className="h-16 w-auto self-start" />
          <div className="mt-auto">
            <Image src="/brand/banner-everyday.webp" alt="Tap&Go wallet, card and everyday payments" width={1800} height={600} className="aspect-[3/1] w-full rounded-3xl object-cover" />
            <p className="mt-6 text-xs font-extrabold uppercase tracking-[.2em] text-accent">Tap. Pay. Go.</p>
            <p className="mt-2 max-w-sm text-lg font-bold">Pay at cafés, supermarkets, pharmacies and taxis — with a receipt you can trust.</p>
          </div>
        </div>
      </div>
      <Toast toast={toast} />
    </div>
  );
}
