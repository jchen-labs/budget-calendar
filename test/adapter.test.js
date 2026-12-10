import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../budget-adapter.js';
const { toDoc, fromDoc } = globalThis.BudgetAdapter;
const C = ['tx', 'events'];

test('toDoc: live records and markers', () => {
  const d = toDoc({ tx: { a: { id: 'a', amount: 5, updated: 10 } }, events: {} }, { tx: { b: 20 } }, C);
  assert.equal(d.app, 'budget-calendar');
  assert.equal(d.collections.tx.a.amount, 5);
  assert.deepEqual(d.collections.tx.b, { id: 'b', deleted: true, updated: 20 });
});

test('toDoc: missing updated becomes 0', () => {
  const d = toDoc({ tx: { a: { id: 'a', amount: 5 } }, events: {} }, {}, C);
  assert.equal(d.collections.tx.a.updated, 0);
});

test('fromDoc: markers go to T, not S', () => {
  const doc = { app: 'budget-calendar', v: 1, collections: { tx: { a: { id: 'a', updated: 1 }, b: { id: 'b', deleted: true, updated: 20 } } } };
  const { S, T } = fromDoc(doc, C);
  assert.ok(S.tx.a);
  assert.ok(!('b' in S.tx));
  assert.equal(T.tx.b, 20);
  assert.deepEqual(S.events, {});
  assert.deepEqual(T.events, {});
});

test('round trip', () => {
  const S = { tx: { a: { id: 'a', amount: 5, updated: 10 } }, events: { e: { id: 'e', title: 'Dinner', updated: 3 } } };
  const T = { tx: { b: 20 }, events: {} };
  assert.deepEqual(fromDoc(toDoc(S, T, C), C), { S, T });
});
