import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAmountToMinor, formatMoney, demoFeeMinor } from '../lib/format.js';
import { balanceOf, loadState } from '../server/store.js';
import { authorizeIntent, resolveIntent, sendTransfer } from '../server/payments.js';

test('amount parsing is exact minor units (no floats)', () => {
  assert.equal(parseAmountToMinor('1850.00'), 185000);
  assert.equal(parseAmountToMinor('768.50'), 76850);
  assert.equal(parseAmountToMinor('0.01'), 1);
  assert.equal(parseAmountToMinor('1.005'), null);
  assert.equal(parseAmountToMinor('-5'), null);
  assert.equal(parseAmountToMinor('abc'), null);
});

test('formatting never merges currencies', () => {
  assert.equal(formatMoney(185000, 'LRD'), 'L$1,850.00');
  assert.equal(formatMoney(24500, 'USD'), '$245.00');
  assert.equal(formatMoney(-45000, 'LRD'), '-L$450.00');
});

test('ledger-derived balance moves only on confirmed authorization', async () => {
  const before = balanceOf(await loadState(), 'usr_hawa', 'LRD');
  const r = await authorizeIntent({ code: 'TG-DEMO-TAXI', currency: 'LRD', pin: '2580', idempotencyKey: `test-${Date.now()}`, simulateDelay: false });
  assert.equal(r.ok, true);
  const after = balanceOf(await loadState(), 'usr_hawa', 'LRD');
  assert.equal(before - after, 45000 + r.intent.feeMinor); // amount + fee debited
});

test('idempotency: replaying the same key does not double-debit', async () => {
  const key = `test-idem-${Date.now()}`;
  const first = await sendTransfer({ recipientId: 'usr_fatu', amountMinor: 10000, currency: 'LRD', note: '', pin: '2580', idempotencyKey: key });
  const balAfterFirst = balanceOf(await loadState(), 'usr_hawa', 'LRD');
  const second = await sendTransfer({ recipientId: 'usr_fatu', amountMinor: 10000, currency: 'LRD', note: '', pin: '2580', idempotencyKey: key });
  assert.equal(first.ok, true);
  assert.equal(second.replayed, true);
  assert.equal(balanceOf(await loadState(), 'usr_hawa', 'LRD'), balAfterFirst);
});

test('wrong PIN is rejected server-side and posts nothing', async () => {
  const before = (await loadState()).ledger.length;
  const r = await authorizeIntent({ code: 'TG-DEMO-CAFE', currency: 'LRD', pin: '9999', idempotencyKey: `test-pin-${Date.now()}`, simulateDelay: false });
  assert.equal(r.ok, false);
  assert.equal((await loadState()).ledger.length, before);
});

test('fee helper caps at the demo maximum', () => {
  assert.equal(demoFeeMinor(100000), 1000);
  assert.ok(demoFeeMinor(999_000_000) <= 500000);
});

test('expired/unknown intent codes fail closed', async () => {
  assert.equal((await resolveIntent('NOPE-404')).ok, false);
});

test('a confirmed payment emits cross-user notifications', async () => {
  const r = await sendTransfer({ recipientId: 'usr_sekou', amountMinor: 5000, currency: 'LRD', note: 'test', pin: '2580', idempotencyKey: `test-notif-${Date.now()}` });
  assert.equal(r.ok, true);
  const state = await loadState();
  assert.ok(state.notifications.some((n) => n.body.includes('Sekou Dolo')));
});
