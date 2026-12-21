export function cn(...parts) { return parts.filter(Boolean).join(' '); }

// Demo persona (sandbox role switching). Production uses verified sessions.
export const PERSONAS = {
  customer: { role: 'customer', name: 'Hawa Kromah', label: 'Customer', blurb: 'Pay, send, fund & manage your wallet' },
  merchant_owner: { role: 'merchant_owner', name: 'Café Grand Bassa — Owner', label: 'Merchant', blurb: 'Accept QR payments, view settlements' },
  support_agent: { role: 'support_agent', name: 'Ops Agent — Demo', label: 'Operations', blurb: 'Monitor payments, risk & support queues' },
};

export function getPersona() {
  if (typeof window === 'undefined') return PERSONAS.customer;
  try {
    const saved = JSON.parse(localStorage.getItem('tg_persona') || 'null');
    return PERSONAS[saved?.role] || PERSONAS.customer;
  } catch { return PERSONAS.customer; }
}
export function setPersona(role) {
  localStorage.setItem('tg_persona', JSON.stringify({ role }));
}

// Real signed-in user (mirrors the httpOnly session cookie; server is authoritative)
export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem('tg_user') || 'null'); } catch { return null; }
}
export function setStoredUser(user) {
  if (user) {
    localStorage.setItem('tg_user', JSON.stringify(user));
    localStorage.setItem('tg_persona', JSON.stringify({ role: user.role }));
  }
}
export function clearStoredUser() {
  localStorage.removeItem('tg_user');
  localStorage.removeItem('tg_persona');
}
export async function fetchMe() {
  try {
    const res = await fetch('/api/auth/me', { headers: { 'Content-Type': 'application/json' } });
    if (!res.ok) return null;
    const d = await res.json();
    if (d.user) setStoredUser(d.user);
    return d.user;
  } catch { return null; }
}
export async function logoutUser() {
  try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
  clearStoredUser();
}
export const roleHome = (role) => (role === 'merchant_owner' || role === 'merchant_staff' ? '/merchant' : role === 'customer' ? '/home' : '/ops');

export async function apiFetch(path, { method = 'GET', body, role } = {}) {
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-demo-role': role || getPersona().role },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const newIdempotencyKey = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `idem-${Date.now()}-${Math.random()}`);
