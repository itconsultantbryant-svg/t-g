import { json, fail } from '../../../../server/http.js';
import { resolveRecipient } from '../../../../server/payments.js';
import { transferResolveSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export async function POST(req) {
  const parsed = transferResolveSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail('Enter a phone number or @handle.');
  const r = await resolveRecipient(parsed.data.identifier);
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, recipient: r.recipient });
}
