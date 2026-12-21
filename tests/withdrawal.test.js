import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWithdrawalIntent, confirmWithdrawal } from '../server/payments.js';
import { balanceOf, loadState } from '../server/store.js';
import { demoFeeMinor } from '../lib/format.js';

const USER = 'usr_hawa'; // seeded demo account, PIN 2580

test('withdrawal request checks PIN and balance, posts nothing', async () => {
  const ledgers = (await loadState()).ledger.length;
  const badPin = await createWithdrawalIntent({ provider: 'orange_money', amountMinor: 100000, currency: 'LRD', destination: '+231770102030', pin: '9999', idempotencyKey: `wd-badpin-${Date.now()}`, userId: USER });
  assert.equal(badPin.ok, false);
  const tooBig = await createWithdrawalIntent({ provider: 'orange_money', amountMinor: 999_000_000, currency: 'LRD', destination: '+231770102030', pin: '2580', idempotencyKey: `wd-big-${Date.now()}`, userId: USER });
  assert.equal(tooBig.ok, false);
  const tooSmall = await createWithdrawalIntent({ provider: 'orange_money', amountMinor: 500, currency: 'LRD', destination: '+231770102030', pin: '2580', idempotencyKey: `wd-small-${Date.now()}`, userId: USER });
  assert.equal(tooSmall.ok, false);
  assert.equal((await loadState()).ledger.length, ledgers);
});

test('confirmed withdrawal debits amount + fee exactly once', async () => {
  const amountMinor = 250000; // L$2,500.00
  const fee = demoFeeMinor(amountMinor);
  const before = balanceOf(await loadState(), USER, 'LRD');
  const created = await createWithdrawalIntent({ provider: 'orange_money', amountMinor, currency: 'LRD', destination: '+231770102030', pin: '2580', idempotencyKey: `wd-ok-${Date.now()}`, userId: USER });
  assert.equal(created.ok, true);
  // Nothing debited before provider confirmation
  assert.equal(balanceOf(await loadState(), USER, 'LRD'), before);
  const confirmed = await confirmWithdrawal(created.intent.id, 'success');
  assert.equal(confirmed.intent.status, 'successful');
  assert.equal(before - balanceOf(await loadState(), USER, 'LRD'), amountMinor + fee);
  // Webhook replay must not double-debit
  const replay = await confirmWithdrawal(created.intent.id, 'success');
  assert.equal(replay.replayed, true);
  assert.equal(before - balanceOf(await loadState(), USER, 'LRD'), amountMinor + fee);
});

test('failed withdrawal debits nothing', async () => {
  const before = balanceOf(await loadState(), USER, 'LRD');
  const created = await createWithdrawalIntent({ provider: 'orange_money', amountMinor: 150000, currency: 'LRD', destination: '+231770102030', pin: '2580', idempotencyKey: `wd-fail-${Date.now()}`, userId: USER });
  assert.equal(created.ok, true);
  const failed = await confirmWithdrawal(created.intent.id, 'failed');
  assert.equal(failed.intent.status, 'failed');
  assert.equal(balanceOf(await loadState(), USER, 'LRD'), before);
});

test('idempotent withdrawal request replays without a second intent debit', async () => {
  const key = `wd-idem-${Date.now()}`;
  const first = await createWithdrawalIntent({ provider: 'orange_money', amountMinor: 120000, currency: 'LRD', destination: '+231770102030', pin: '2580', idempotencyKey: key, userId: USER });
  const second = await createWithdrawalIntent({ provider: 'orange_money', amountMinor: 120000, currency: 'LRD', destination: '+231770102030', pin: '2580', idempotencyKey: key, userId: USER });
  assert.equal(first.intent.id, second.intent.id);
});
