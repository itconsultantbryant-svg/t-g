import { json, fail } from '../../../server/http.js';
import { loadState, saveState, audit, notify } from '../../../server/store.js';
import { supportCaseSchema } from '../../../lib/validation.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() { const s = await loadState(); return json({ ok: true, cases: s.supportCases }); }
export async function POST(req) {
  const parsed = supportCaseSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Please complete the form.');
  const state = await loadState();
  const c = { id: `SUP-${1000 + state.supportCases.length + 3}`, ...parsed.data, status: 'Open', assignee: 'Unassigned', createdAt: new Date().toISOString() };
  state.supportCases.unshift(c);
  audit(state, 'usr_hawa', 'support.create', 'support_case', c.id, c.topic);
  notify(state, 'support_agent', 'support', 'New support ticket', `${c.id} · ${c.topic}`, '/ops/support');
  await saveState(state);
  return json({ ok: true, case: c }, 201);
}
