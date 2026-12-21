// Tap&Go sandbox state + double-entry ledger foundation.
// Persistence: Neon Postgres (DATABASE_URL) when configured — state row in
// `app_state` (JSONB) + append-only `app_events`. Falls back to an in-memory
// copy for local tests/dev without a database. Balances are always DERIVED
// from ledger entries; never a mutable stored balance.
import { createHash, randomUUID } from 'node:crypto';
import * as neonPkg from '@neondatabase/serverless';
const neon = neonPkg.neon;

const now = () => new Date().toISOString();
export const newId = (p) => `${p}_${randomUUID().slice(0, 8).toUpperCase()}`;
export const newRef = (p = 'TG') => `${p}-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

function hashPin(pin, salt = 'tapgo-demo-salt') {
  return createHash('sha256').update(`${salt}:${pin}`).digest('hex');
}
export const DEMO_PIN_HINT = '2580'; // sandbox only — documented in README

// ---------------- seed (fictional demo data) ----------------
export function seedState() {
  const s = {
    users: [
      { id: 'usr_hawa', name: 'Hawa Kromah', phone: '+231770102030', handle: 'hawa.k', email: 'hawa@example.lr', pinHash: hashPin(DEMO_PIN_HINT), verification: 'Verified', role: 'customer' },
      { id: 'usr_owner', name: 'Owner — Café Grand Bassa', phone: '+231880445566', handle: 'cafe-grand-bassa', email: 'owner@cafegrande.example', pinHash: hashPin(DEMO_PIN_HINT), verification: 'Verified', role: 'merchant_owner' },
      { id: 'usr_ops', name: 'Ops Agent — Demo', phone: '+231990001111', handle: 'ops.demo', email: 'ops@example.tapgo', pinHash: hashPin(DEMO_PIN_HINT), verification: 'Verified', role: 'support_agent' },
    ],
    directory: [
      { id: 'usr_fatu', name: 'Fatu Kamara', phone: '+231771112233', handle: 'fatu.k', verified: true },
      { id: 'usr_sekou', name: 'Sekou Dolo', phone: '+231555667788', handle: 'sekou.d', verified: true },
      { id: 'usr_yah', name: 'Yah Johnson', phone: '+231770998877', handle: 'yah.j', verified: false },
    ],
    merchants: [
      { id: 'mch_cafe', name: 'Café Grand Bassa', category: 'Restaurant & café', branch: 'Sinkor, Monrovia', location: 'Sinkor, Monrovia', ownerId: 'usr_owner', settlementDest: 'Orange Money •••2030', status: 'Active', feeRate: '1.2% (demo)' },
      { id: 'mch_freshmart', name: 'Paynesville FreshMart', category: 'Supermarket', branch: 'Paynesville', location: 'Paynesville', ownerId: 'usr_owner', settlementDest: 'Bank •••4471', status: 'Active', feeRate: '1.2% (demo)' },
      { id: 'mch_pharmacy', name: 'CityCare Pharmacy', category: 'Pharmacy', branch: 'Congo Town, Monrovia', location: 'Congo Town', ownerId: 'usr_owner', settlementDest: 'Orange Money •••8890', status: 'Active', feeRate: '1.2% (demo)' },
      { id: 'mch_taxi', name: 'Monrovia Taxi Co-op', category: 'Transport', branch: 'Downtown Monrovia', location: 'Downtown Monrovia', ownerId: 'usr_owner', settlementDest: 'Bank •••9912', status: 'Pending review', feeRate: '1.2% (demo)' },
    ],
    staff: [
      { id: 'stf_1', name: 'Maria Gio', role: 'Cashier', location: 'Sinkor, Monrovia', status: 'Active' },
      { id: 'stf_2', name: 'Emmanuel Tarpeh', role: 'Shift lead', location: 'Sinkor, Monrovia', status: 'Active' },
      { id: 'stf_3', name: 'Grace Mends-Cole', role: 'Cashier', location: 'Congo Town', status: 'Invited' },
    ],
    wallets: [
      { id: 'wal_lrd', userId: 'usr_hawa', currency: 'LRD' },
      { id: 'wal_usd', userId: 'usr_hawa', currency: 'USD' },
    ],
    ledger: [],
    transactions: [],
    sessions: {},
    otps: {},
    intents: {}, // code -> payment intent
    funding: {}, // id -> funding intent
    withdrawals: {}, // id -> withdrawal intent
    tapSessions: {}, // id -> device-tap receive session
    config: {
      flags: { orange_money: true, mtn_momo: true, bank_transfer: false },
      fees: { merchantRate: 0.012, withdrawFeeRate: 0.01, fundingFeeRate: 0.005 },
    },
    idempotency: {}, // key -> result
    notifications: [],
    events: [],
    supportCases: [
      { id: 'SUP-1042', topic: 'Receipt copy requested', category: 'transaction', status: 'Open', assignee: 'Unassigned', createdAt: now(), message: 'Customer asked for a copy of a February receipt.' },
      { id: 'SUP-1041', topic: 'Card not arriving', category: 'card', status: 'In progress', assignee: 'Ops Agent — Demo', createdAt: now(), message: 'Tracking shows package delayed at depot.' },
    ],
    riskQueue: [
      { id: 'RSK-301', subject: 'Repeated small transfers to unverified handle', severity: 'Medium', status: 'Awaiting review', amountMinor: 45000, currency: 'LRD' },
      { id: 'RSK-302', subject: 'New device + high-value payment attempt', severity: 'High', status: 'Awaiting review', amountMinor: 820000, currency: 'USD' },
    ],
    audit: [],
    chat: {
      merchant_owner: [
        { id: 'chat_m1', from: 'support', text: 'Hello Café Grand Bassa team — Tap&Go support here. How can we help today?', at: now() },
      ],
      support_agent: [
        { id: 'chat_o1', from: 'system', text: 'Operations chat: internal coordination channel (sandbox).', at: now() },
      ],
    },
    cards: [
      { id: 'card_1', userId: 'usr_hawa', maskedNumber: '•••• •••• •••• 4291', brand: 'Tap&Go Card', status: 'Active', frozen: false, limitMinor: 25000000, currency: 'LRD', tapEnabled: false, tapNote: 'Tap-to-pay activates after processor & terminal certification (feature-flagged off).' },
    ],
  };

  const post = (account, currency, amountMinor, ref, memo) =>
    s.ledger.push({ id: newId('led'), account, currency, amountMinor, ref, memo, createdAt: now() });
  const L = 'wal_lrd', U = 'wal_usd';
  [
    [L, 'LRD', 2500000, 'SEED-OPEN', 'Opening demo float (sandbox)'],
    [L, 'LRD', 850000, 'SEED-FUND-1', 'Demo Orange Money funding — confirmed by provider webhook'],
    [L, 'LRD', -185000, 'TXN-SEED-1', 'Café Grand Bassa — QR payment'],
    [L, 'LRD', -320000, 'TXN-SEED-2', 'Paynesville FreshMart — QR payment'],
    [L, 'LRD', 450000, 'TXN-SEED-3', 'Transfer received from Fatu Kamara'],
    [L, 'LRD', -125000, 'TXN-SEED-4', 'Transfer to Sekou Dolo'],
    [U, 'USD', 40000, 'SEED-OPEN-USD', 'Opening demo float (sandbox)'],
    [U, 'USD', -12000, 'TXN-SEED-5', 'CityCare Pharmacy — QR payment'],
    [U, 'USD', 10000, 'TXN-SEED-6', 'Transfer received from Yah Johnson'],
  ].forEach(([a, c, amt, ref, memo]) => post(a, c, amt, ref, memo));

  const t = (name, sub, amountMinor, currency, type, status, ref, hrsAgo) => ({
    id: newId('txn'), ref, counterparty: name, detail: sub, amountMinor, currency, type, status,
    feeMinor: type === 'merchant_payment' ? Math.round(Math.abs(amountMinor) * 0.01) : 0,
    method: type === 'funding' ? 'Orange Money (sandbox)' : type === 'merchant_payment' ? 'Tap&Go QR' : 'Tap&Go transfer',
    createdAt: new Date(Date.now() - hrsAgo * 3600e3).toISOString(),
  });
  s.transactions.push(
    t('Café Grand Bassa', 'Sinkor, Monrovia · QR payment', -185000, 'LRD', 'merchant_payment', 'confirmed', 'TXN-2026-884120', 3),
    t('Paynesville FreshMart', 'Paynesville · QR payment', -320000, 'LRD', 'merchant_payment', 'confirmed', 'TXN-2026-884103', 26),
    t('Fatu Kamara', 'Money received · @fatu.k', 450000, 'LRD', 'transfer_in', 'confirmed', 'TXN-2026-883990', 30),
    t('Sekou Dolo', 'Money sent · @sekou.d', -125000, 'LRD', 'transfer_out', 'confirmed', 'TXN-2026-883811', 50),
    t('CityCare Pharmacy', 'Congo Town · QR payment', -12000, 'USD', 'merchant_payment', 'confirmed', 'TXN-2026-883700', 74),
    t('Yah Johnson', 'Money received · @yah.j', 10000, 'USD', 'transfer_in', 'confirmed', 'TXN-2026-883655', 80),
    t('Monrovia Taxi Co-op', 'Downtown · QR payment', -45000, 'LRD', 'merchant_payment', 'pending', 'TXN-2026-884201', 1),
    t('Wallet funding', 'Orange Money (sandbox)', 850000, 'LRD', 'funding', 'confirmed', 'FND-2026-554010', 55),
  );

  const mk = (code, merchantId, amountMinor, currency, mins) => {
    const m = s.merchants.find((x) => x.id === merchantId);
    s.intents[code] = {
      code, merchantId, merchantName: m.name, branch: m.branch, amountMinor, currency,
      feeMinor: Math.round(amountMinor * 0.012), status: 'pending',
      expiresAt: new Date(Date.now() + mins * 60e3).toISOString(), createdAt: now(), reference: '',
    };
  };
  mk('TG-DEMO-CAFE', 'mch_cafe', 185000, 'LRD', 30);
  mk('TG-DEMO-MART', 'mch_freshmart', 76850, 'LRD', 30);
  mk('TG-DEMO-PHARM', 'mch_pharmacy', 24500, 'USD', 30);
  mk('TG-DEMO-TAXI', 'mch_taxi', 45000, 'LRD', 30);

  s.notifications.push(
    { id: newId('ntf'), role: 'customer', title: 'Payment received', body: 'Fatu Kamara sent you L$4,500.00', link: '/activity', read: false, createdAt: now() },
    { id: newId('ntf'), role: 'customer', title: 'Wallet funded', body: 'Orange Money funding confirmed (sandbox)', link: '/wallet', read: false, createdAt: now() },
    { id: newId('ntf'), role: 'merchant_owner', title: 'New payment code pending', body: 'A customer payment code is waiting at Café Grand Bassa', link: '/merchant/accept', read: false, createdAt: now() },
    { id: newId('ntf'), role: 'support_agent', title: 'Support ticket open', body: 'SUP-1042 · Receipt copy requested', link: '/ops/support', read: false, createdAt: now() },
    { id: newId('ntf'), role: 'support_agent', title: 'Risk review needed', body: 'RSK-302 · New device + high-value payment attempt', link: '/ops/risk', read: false, createdAt: now() },
  );
  return s;
}

// ---------------- pure helpers (operate on a loaded state) ----------------
export function postLedger(state, account, currency, amountMinor, ref, memo) {
  const entry = { id: newId('led'), account, currency, amountMinor, ref, memo, createdAt: now() };
  state.ledger.push(entry);
  return entry;
}
export function balanceOf(state, userId, currency) {
  const wallet = state.wallets.find((w) => w.userId === userId && w.currency === currency);
  if (!wallet) return 0;
  return state.ledger.filter((e) => e.account === wallet.id).reduce((sum, e) => sum + e.amountMinor, 0);
}
export function walletIdFor(state, userId, currency) {
  return state.wallets.find((w) => w.userId === userId && w.currency === currency)?.id;
}
export function verifyPin(state, userId, pin) {
  const u = state.users.find((x) => x.id === userId);
  if (!u) return false;
  // Per-user salt for real accounts; legacy seed accounts use the demo salt.
  const salt = u.pinSalt || 'tapgo-demo-salt';
  return u.pinHash === createHash('sha256').update(`${salt}:${String(pin)}`).digest('hex');
}
export function hashPinForTest(pin) { return hashPin(String(pin)); }
export function audit(state, actor, action, targetType, targetId, detail = '') {
  const row = { id: newId('aud'), actor, action, targetType, targetId, detail, at: now() };
  state.audit.unshift(row);
  return row;
}
export function recordTransaction(state, tx) {
  state.transactions.unshift(tx);
  return tx;
}
export function notify(state, role, kind, title, body, link) {
  const n = { id: newId('ntf'), role, kind, title, body, link, read: false, createdAt: now() };
  state.notifications.unshift(n);
  state.events.unshift({ id: newId('evt'), role, kind, title, body, link, at: now() });
  state.events = state.events.slice(0, 120);
  state.notifications = state.notifications.slice(0, 200);
  return n;
}

// ---------------- persistence (Neon Postgres or memory) ----------------
const memory = { state: null };
let sqlCache = null;
function getSql() {
  if (!process.env.DATABASE_URL) return null;
  if (!sqlCache) sqlCache = neon(process.env.DATABASE_URL);
  return sqlCache;
}

export async function ensureSchema() {
  const sql = getSql();
  if (!sql) return null;
  await sql`CREATE TABLE IF NOT EXISTS app_state (id int PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS app_events (id text PRIMARY KEY, role text, kind text, title text, body text, link text, at timestamptz NOT NULL DEFAULT now())`;
  return sql;
}

export async function loadState() {
  const sql = getSql();
  if (!sql) {
    if (!memory.state) memory.state = seedState();
    return memory.state;
  }
  await ensureSchema();
  const rows = await sql`SELECT data FROM app_state WHERE id = 1`;
  if (rows.length && rows[0].data) return rows[0].data;
  const seeded = seedState();
  await saveState(seeded);
  return seeded;
}

export async function saveState(state) {
  const sql = getSql();
  if (!sql) { memory.state = state; return; }
  const json = JSON.stringify(state);
  await sql`INSERT INTO app_state (id, data, updated_at) VALUES (1, ${json}::jsonb, now())
            ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
  // Mirror latest events for external consumers / debugging
  for (const e of (state.events || []).slice(0, 5)) {
    await sql`INSERT INTO app_events (id, role, kind, title, body, link, at) VALUES (${e.id}, ${e.role}, ${e.kind}, ${e.title}, ${e.body}, ${e.link}, ${e.at})
              ON CONFLICT (id) DO NOTHING`;
  }
}

export function usingDatabase() { return !!process.env.DATABASE_URL; }
