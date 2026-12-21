import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTapSession, resolveTapSession, claimTapSession, listContacts } from '../server/payments.js';
import { signupUser } from '../server/auth.js';
import { balanceOf, loadState } from '../server/store.js';
import { demoFeeMinor } from '../lib/format.js';

const uniqPhone = () => `+23177${String(Math.floor(1000000 + Math.random() * 8999999))}`;

test('tap claim settles sender -> receiver only with sender PIN', async () => {
  const receiver = await signupUser({ name: 'Tap Receiver', phone: uniqPhone(), pin: '1357' });
  assert.equal(receiver.ok, true);
  const created = await createTapSession({ amountMinor: 80000, currency: 'LRD', userId: receiver.user.id });
  assert.equal(created.ok, true);
  const resolved = await resolveTapSession(created.session.code);
  assert.equal(resolved.ok, true);
  assert.equal(resolved.session.receiver.id, receiver.user.id);

  const senderBefore = balanceOf(await loadState(), 'usr_hawa', 'LRD');
  const wrongPin = await claimTapSession({ sessionId: created.session.id, code: created.session.code, amountMinor: 80000, pin: '9999', idempotencyKey: `tap-bad-${Date.now()}`, userId: 'usr_hawa' });
  assert.equal(wrongPin.ok, false);

  const claimed = await claimTapSession({ sessionId: created.session.id, code: created.session.code, amountMinor: 80000, pin: '2580', idempotencyKey: `tap-ok-${Date.now()}`, userId: 'usr_hawa' });
  assert.equal(claimed.ok, true);
  const fee = demoFeeMinor(80000);
  assert.equal(senderBefore - balanceOf(await loadState(), 'usr_hawa', 'LRD'), 80000 + fee);
  assert.equal(balanceOf(await loadState(), receiver.user.id, 'LRD'), 80000);
});

test('contacts include registered users and exclude self', async () => {
  const phone = uniqPhone();
  const u = await signupUser({ name: 'Contact Person', phone, pin: '1357' });
  assert.equal(u.ok, true);
  const list = await listContacts('Contact Person', 'usr_hawa');
  assert.ok(list.some((c) => c.id === u.user.id));
  assert.ok(!list.some((c) => c.id === 'usr_hawa'));
});
