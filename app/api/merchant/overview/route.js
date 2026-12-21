import { json, fail, requireRole } from '../../../../server/http.js';
import { merchantOverview } from '../../../../server/payments.js';
export const runtime = 'nodejs';
export async function GET(req) {
  const gate = await requireRole(req, ['merchant_owner', 'merchant_staff', 'admin']);
  if (gate.error) return fail(gate.error, 403);
  return json({ ok: true, ...(await merchantOverview()) });
}
