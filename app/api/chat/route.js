import { json, fail, requireRole } from '../../../server/http.js';
import { loadState, saveState, newId, notify } from '../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Merchant + Ops support chat (sandbox). Channels keyed by role.
const REPLIES = [
  'Thanks — a Tap&Go support agent will follow up here shortly. (Sandbox auto-reply)',
  'Noted. If this is about a payment, please include the transaction reference so we can locate it fast.',
  'We\'ve logged this in the support queue as well. Average sandbox response: under a minute.',
];
export async function GET(req) {
  const gate = await requireRole(req, ['merchant_owner', 'support_agent', 'operations', 'admin']);
  if (gate.error) return fail(gate.error, 403);
  const channel = new URL(req.url).searchParams.get('channel') || gate.role;
  const state = await loadState();
  return json({ ok: true, messages: state.chat[channel] || [] });
}
export async function POST(req) {
  const gate = await requireRole(req, ['merchant_owner', 'support_agent', 'operations', 'admin']);
  if (gate.error) return fail(gate.error, 403);
  const body = await req.json().catch(() => ({}));
  if (!body.text?.trim()) return fail('Message is empty.');
  const state = await loadState();
  const channel = body.channel || gate.role;
  state.chat[channel] ||= [];
  const msg = { id: newId('chat'), from: gate.role, text: body.text.trim().slice(0, 1000), at: new Date().toISOString() };
  state.chat[channel].push(msg);
  const reply = { id: newId('chat'), from: 'support', text: REPLIES[state.chat[channel].length % REPLIES.length], at: new Date().toISOString() };
  state.chat[channel].push(reply);
  if (channel === 'merchant_owner') notify(state, 'support_agent', 'chat', 'New merchant chat message', body.text.trim().slice(0, 80), '/ops/support');
  await saveState(state);
  return json({ ok: true, messages: state.chat[channel] }, 201);
}
