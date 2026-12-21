// Real account auth over Neon-backed state: sign-up, PIN login, OTP, sessions.
// PINs are stored only as salted SHA-256 hashes; session tokens are random
// and only their hash is stored. Cookies are httpOnly (see http.js).
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { loadState, saveState, newId, audit, notify } from './store.js';

const now = () => new Date().toISOString();
const SESSION_MS = 7 * 24 * 3600 * 1000;
const OTP_MS = 5 * 60 * 1000;

export function hashWithSalt(secret, salt) {
  return createHash('sha256').update(`${salt}:${secret}`).digest('hex');
}
function safeEq(a, b) {
  try { return a && b && timingSafeEqual(Buffer.from(a), Buffer.from(b)); } catch { return false; }
}

export function normalizePhone(phone) {
  let p = String(phone || '').replace(/[\s()-]/g, '');
  if (p.startsWith('00')) p = `+${p.slice(2)}`;
  if (/^231\d{9}$/.test(p)) p = `+${p}`;
  if (/^0\d{9}$/.test(p)) p = `+231${p.slice(1)}`;
  return p;
}
export function isValidPhone(phone) {
  return /^\+231\d{9}$/.test(normalizePhone(phone));
}
export function publicUser(u) {
  if (!u) return null;
  return { id: u.id, name: u.name, phone: u.phone, handle: u.handle, email: u.email || '', role: u.role, verification: u.verification || 'Not started' };
}
function makeHandle(state, name, phone) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'user';
  let handle = slug;
  const taken = (h) => state.users.some((u) => u.handle === h) || state.directory.some((d) => d.handle === h);
  if (taken(handle)) handle = `${slug}.${phone.slice(-4)}`;
  let n = 1;
  while (taken(handle)) handle = `${slug}.${phone.slice(-4)}${++n}`;
  return handle;
}

// ---------- OTP ----------
export async function createOtp(phoneRaw) {
  const phone = normalizePhone(phoneRaw);
  if (!isValidPhone(phone)) return { ok: false, error: 'Enter a valid Liberian number (+231…).' };
  const state = await loadState();
  state.otps ||= {};
  const code = String(Math.floor(1000 + Math.random() * 9000));
  const salt = randomUUID().slice(0, 8);
  state.otps[phone] = { codeHash: hashWithSalt(code, salt), salt, expiresAt: new Date(Date.now() + OTP_MS).toISOString(), attempts: 0 };
  await saveState(state);
  // Sandbox: code is returned for local testing only. Production must send via SMS.
  return { ok: true, phone, mockOtp: process.env.PAYMENT_PROVIDER_MODE === 'live' ? undefined : code };
}

export async function verifyOtp(phoneRaw, code) {
  const phone = normalizePhone(phoneRaw);
  const state = await loadState();
  const rec = state.otps?.[phone];
  if (!rec) return { ok: false, error: 'No code was requested for this number.' };
  if (new Date(rec.expiresAt) < new Date()) { delete state.otps[phone]; await saveState(state); return { ok: false, error: 'Code expired — request a new one.' }; }
  if (rec.attempts >= 5) return { ok: false, error: 'Too many attempts — request a new code.' };
  if (!safeEq(hashWithSalt(String(code), rec.salt), rec.codeHash)) {
    rec.attempts += 1; await saveState(state);
    return { ok: false, error: 'Incorrect code.' };
  }
  delete state.otps[phone];
  await saveState(state);
  return { ok: true, phone };
}

// ---------- Sessions ----------
export function createSession(state, userId) {
  state.sessions ||= {};
  const token = randomUUID() + randomUUID();
  const key = hashWithSalt(token, 'session');
  state.sessions[key] = { userId, createdAt: now(), expiresAt: new Date(Date.now() + SESSION_MS).toISOString() };
  return token;
}
export function sessionUser(state, token) {
  if (!token || !state.sessions) return null;
  const rec = state.sessions[hashWithSalt(token, 'session')];
  if (!rec || new Date(rec.expiresAt) < new Date()) return null;
  return state.users.find((u) => u.id === rec.userId) || null;
}
export function destroySession(state, token) {
  if (token && state.sessions) delete state.sessions[hashWithSalt(token, 'session')];
}

// ---------- Sign-up / login ----------
export async function signupUser({ name, phone: phoneRaw, pin }) {
  const phone = normalizePhone(phoneRaw);
  if (!name?.trim() || name.trim().length < 2) return { ok: false, error: 'Enter your full name.' };
  if (!isValidPhone(phone)) return { ok: false, error: 'Enter a valid Liberian number (+231…).' };
  if (!/^\d{4,6}$/.test(String(pin || ''))) return { ok: false, error: 'PIN must be 4–6 digits.' };

  const state = await loadState();
  state.sessions ||= {}; state.otps ||= {};
  if (state.users.some((u) => normalizePhone(u.phone) === phone)) {
    return { ok: false, error: 'An account with this number already exists. Sign in instead.' };
  }
  const salt = randomUUID().slice(0, 10);
  const user = {
    id: newId('usr'), name: name.trim(), phone, handle: makeHandle(state, name.trim(), phone),
    email: '', pinSalt: salt, pinHash: hashWithSalt(String(pin), salt),
    verification: 'Not started', role: 'customer', createdAt: now(),
  };
  state.users.push(user);
  state.directory.push({ id: user.id, name: user.name, phone, handle: user.handle, verified: false });
  for (const currency of ['LRD', 'USD']) {
    state.wallets.push({ id: newId('wal'), userId: user.id, currency });
  }
  const token = createSession(state, user.id);
  audit(state, user.id, 'auth.signup', 'user', user.id, user.handle);
  notify(state, 'customer', 'account', 'Welcome to Tap&Go', `Account created for ${user.name}`, '/home');
  await saveState(state);
  return { ok: true, user: publicUser(user), token };
}

export async function loginUser({ phone: phoneRaw, pin }) {
  const phone = normalizePhone(phoneRaw);
  if (!isValidPhone(phone)) return { ok: false, error: 'Enter a valid Liberian number (+231…).' };
  if (!pin) return { ok: false, error: 'Enter your PIN.' };
  const state = await loadState();
  const user = state.users.find((u) => normalizePhone(u.phone) === phone);
  if (!user) return { ok: false, error: 'No account found for this number. Create one first.' };
  const stored = hashWithSalt(String(pin), user.pinSalt || 'tapgo-demo-salt');
  if (!safeEq(stored, user.pinHash)) return { ok: false, error: 'Incorrect PIN. Try again.' };
  const token = createSession(state, user.id);
  audit(state, user.id, 'auth.login', 'user', user.id);
  await saveState(state);
  return { ok: true, user: publicUser(user), token };
}

export async function loginWithOtp(phoneRaw, code) {
  const v = await verifyOtp(phoneRaw, code);
  if (!v.ok) return v;
  const state = await loadState();
  const user = state.users.find((u) => normalizePhone(u.phone) === v.phone);
  if (!user) return { ok: false, error: 'No account found for this number. Create one first.' };
  const token = createSession(state, user.id);
  audit(state, user.id, 'auth.login_otp', 'user', user.id);
  await saveState(state);
  return { ok: true, user: publicUser(user), token };
}
