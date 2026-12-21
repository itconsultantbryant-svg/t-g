'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Home, ArrowLeftRight, ScanLine, CreditCard, User, HelpCircle, Wallet,
  QrCode, ReceiptText, Scale, Users, ShieldAlert, LifeBuoy, ScrollText, Building2, ArrowLeftRight as MoneyFlowsIcon,
} from 'lucide-react';
import { LogoPrimary, LogoReversed, DemoBanner } from '../brand/Brand.jsx';
import TopBar from './TopBar.jsx';
import ChatBar from '../ChatBar.jsx';
import { cn, fetchMe, logoutUser } from '../../lib/utils.js';

function NavItem({ href, icon: Icon, label, active }) {
  return (
    <Link href={href} aria-current={active ? 'page' : undefined}
      className={cn('flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition',
        active ? 'bg-accent text-white shadow-sm' : 'text-white/75 hover:bg-white/10 hover:text-white')}>
      <Icon size={19} /> {label}
    </Link>
  );
}

const CUSTOMER_NAV = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/send', icon: ArrowLeftRight, label: 'Send money' },
  { href: '/scan', icon: ScanLine, label: 'Scan to pay' },
  { href: '/wallet', icon: Wallet, label: 'My wallet' },
  { href: '/cards', icon: CreditCard, label: 'My cards' },
  { href: '/activity', icon: ReceiptText, label: 'Activity' },
  { href: '/profile', icon: User, label: 'Profile & settings' },
  { href: '/help', icon: HelpCircle, label: 'Help centre' },
];
const MERCHANT_NAV = [
  { href: '/merchant', icon: Home, label: 'Overview' },
  { href: '/merchant/accept', icon: QrCode, label: 'Accept payment' },
  { href: '/merchant/transactions', icon: ReceiptText, label: 'Transactions' },
  { href: '/merchant/settlements', icon: Scale, label: 'Settlements' },
  { href: '/merchant/team', icon: Users, label: 'Locations & staff' },
];
const OPS_NAV = [
  { href: '/ops', icon: Home, label: 'Operations dashboard' },
  { href: '/ops/transactions', icon: ReceiptText, label: 'Transactions' },
  { href: '/ops/merchants', icon: Building2, label: 'Merchants' },
  { href: '/ops/users', icon: Users, label: 'Users' },
  { href: '/ops/moneyflows', icon: MoneyFlowsIcon, label: 'Money flows' },
  { href: '/ops/risk', icon: ShieldAlert, label: 'Risk queue' },
  { href: '/ops/support', icon: LifeBuoy, label: 'Support tickets' },
  { href: '/ops/audit', icon: ScrollText, label: 'Audit log' },
];

const ROLE_HOME = { customer: '/home', merchant_owner: '/merchant', merchant_staff: '/merchant', support_agent: '/ops', operations: '/ops', risk_reviewer: '/ops', admin: '/ops' };

// Real session guard: asks the server who is signed in (httpOnly cookie).
// - No session -> redirect to sign-in (with return path)
// - Wrong role -> denied screen with sign-out + go-to-my-app
function useRoleGuard(expected, allowed = [expected]) {
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState('loading'); // loading | ok | denied
  const [user, setUser] = useState(null);
  useEffect(() => {
    let alive = true;
    fetchMe().then((u) => {
      if (!alive) return;
      if (!u) { router.replace(`/sign-in?next=${encodeURIComponent(path)}`); return; }
      setUser(u);
      setState(allowed.includes(u.role) ? 'ok' : 'denied');
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expected]);
  return { state, user };
}

function Denied({ expectedLabel, user }) {
  const router = useRouter();
  return (
    <div className="grid min-h-[60dvh] place-items-center px-4">
      <div className="max-w-md text-center">
        <LogoPrimary className="mx-auto mb-5 h-12 w-auto" />
        <h1 className="text-xl font-extrabold text-ink">Access denied</h1>
        <p className="mt-2 text-sm text-muted">
          Signed in as <strong className="text-ink">{user?.name}</strong> ({user?.role?.replace(/_/g, ' ')}).
          This {expectedLabel} area needs a {expectedLabel} account.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button onClick={() => router.push(ROLE_HOME[user?.role] || '/home')}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-2">
            Go to my app
          </button>
          <button onClick={async () => { await logoutUser(); router.push('/sign-in'); }}
            className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:border-primary/40">
            Sign out &amp; switch account
          </button>
        </div>
      </div>
    </div>
  );
}

function GuardLoading() {
  return (
    <div className="grid min-h-[50dvh] place-items-center" role="status" aria-label="Checking your sign-in">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-primary" />
    </div>
  );
}

function Sidebar({ nav, homeHref, kicker, footer }) {
  const path = usePathname();
  const is = (h) => path === h || path.startsWith(h + '/');
  return (
    <aside className="bg-logo-deep text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-72 lg:shrink-0 hidden flex-col p-5">
      <Link href={homeHref} aria-label="Tap&Go home"><LogoReversed className="h-14 w-auto" /></Link>
      {kicker && <p className="mt-1 text-xs font-bold text-accent">{kicker}</p>}
      <nav className="mt-8 space-y-1.5" aria-label="Primary">
        {nav.map((n) => <NavItem key={n.href} {...n} active={is(n.href)} />)}
      </nav>
      <div className="mt-auto">{footer}</div>
    </aside>
  );
}

export function CustomerShell({ children }) {
  const path = usePathname();
  const { state: guard, user } = useRoleGuard('customer');
  const is = (h) => path === h || path.startsWith(h + '/');
  return (
    <div className="min-h-dvh">
      <DemoBanner />
      <div className="lg:flex">
        <Sidebar nav={CUSTOMER_NAV} homeHref="/home" kicker="Tap. Pay. Go."
          footer={
            <div className="rounded-3xl bg-white/10 p-4 text-sm">
              <p className="font-bold">Need help?</p>
              <p className="mt-1 text-white/70">Our Monrovia support team replies within one business day.</p>
              <Link href="/help" className="mt-3 inline-block rounded-full bg-accent px-4 py-2 text-xs font-bold text-white">Contact support</Link>
            </div>
          } />
        <div className="min-w-0 flex-1">
          <TopBar homeHref="/home" showSearch />
          <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:pb-10">
            {guard === 'loading' ? <GuardLoading /> : guard === 'denied' ? <Denied expectedLabel="customer" user={user} /> : children}
          </main>
        </div>
      </div>
      <nav aria-label="Customer mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="grid grid-cols-5 items-end px-2 pb-2 pt-1.5">
          {[{ href: '/home', icon: Home, label: 'Home' }, { href: '/activity', icon: ReceiptText, label: 'Activity' }].map((n) => (
            <Link key={n.href} href={n.href} className={cn('flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold', is(n.href) ? 'text-primary' : 'text-muted')}><n.icon size={21} />{n.label}</Link>
          ))}
          <Link href="/scan" aria-label="Scan to pay" className="-mt-8 mx-auto grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-accent text-white shadow-pop">
            <ScanLine size={24} />
          </Link>
          {[{ href: '/cards', icon: CreditCard, label: 'Cards' }, { href: '/profile', icon: User, label: 'Profile' }].map((n) => (
            <Link key={n.href} href={n.href} className={cn('flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold', is(n.href) ? 'text-primary' : 'text-muted')}><n.icon size={21} />{n.label}</Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function MerchantShell({ children }) {
  const path = usePathname();
  const { state: guard, user } = useRoleGuard('merchant_owner', ['merchant_owner', 'merchant_staff', 'admin']);
  const is = (h) => path === h || path.startsWith(h + '/');
  return (
    <div className="min-h-dvh">
      <DemoBanner />
      <div className="lg:flex">
        <Sidebar nav={MERCHANT_NAV} homeHref="/merchant" kicker="MERCHANT CENTER"
          footer={
            <div className="rounded-3xl bg-white/10 p-4 text-sm">
              <p className="font-bold">Café Grand Bassa</p>
              <p className="mt-1 text-white/70">Sinkor, Monrovia</p>
            </div>
          } />
        <div className="min-w-0 flex-1">
          <TopBar homeHref="/merchant" />
          <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10">{guard === 'loading' ? <GuardLoading /> : guard === 'denied' ? <Denied expectedLabel="merchant" user={user} /> : children}</main>
          <nav aria-label="Merchant mobile" className="fixed inset-x-0 bottom-0 z-40 overflow-x-auto border-t border-line bg-white/95 backdrop-blur no-scrollbar lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <div className="flex min-w-max px-2 py-2">
              {MERCHANT_NAV.map((n) => (
                <Link key={n.href} href={n.href} className={cn('flex min-w-[68px] flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-bold', is(n.href) ? 'text-primary' : 'text-muted')}><n.icon size={20} />{n.label.split(' ')[0]}</Link>
              ))}
            </div>
          </nav>
        </div>
      </div>
      {guard === 'ok' && <ChatBar channel="merchant_owner" />}
    </div>
  );
}

export function OpsShell({ children }) {
  const path = usePathname();
  const { state: guard, user } = useRoleGuard('support_agent', ['support_agent', 'operations', 'risk_reviewer', 'admin']);
  const is = (h) => path === h || path.startsWith(h + '/');
  return (
    <div className="min-h-dvh">
      <DemoBanner />
      <div className="lg:flex">
        <Sidebar nav={OPS_NAV} homeHref="/ops" kicker="OPERATIONS CONSOLE — STAFF ONLY"
          footer={<p className="text-xs text-white/50">Every action here is audit-logged on the server.</p>} />
        <div className="min-w-0 flex-1">
          <TopBar homeHref="/ops" />
          <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10">{guard === 'loading' ? <GuardLoading /> : guard === 'denied' ? <Denied expectedLabel="operations" user={user} /> : children}</main>
          <nav aria-label="Operations mobile" className="fixed inset-x-0 bottom-0 z-40 overflow-x-auto border-t border-line bg-white/95 backdrop-blur no-scrollbar lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <div className="flex min-w-max px-2 py-2">
              {OPS_NAV.map((n) => (
                <Link key={n.href} href={n.href} className={cn('flex min-w-[64px] flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-bold', is(n.href) ? 'text-primary' : 'text-muted')}><n.icon size={20} />{n.label.split(' ')[0]}</Link>
              ))}
            </div>
          </nav>
        </div>
      </div>
      {guard === 'ok' && <ChatBar channel="merchant_owner" title="Merchant Support Inbox" subtitle="Live thread with merchants" />}
    </div>
  );
}
