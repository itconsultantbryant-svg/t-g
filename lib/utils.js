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
