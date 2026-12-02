// Order pipeline check against a throwaway in-memory Postgres (PGlite).
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.PGLITE_DIR = 'memory://';
delete process.env.DATABASE_URL; // never write test orders into the real database
const { createOrder, validateOrder, listOrders, getOrder, setStatus } = await import('../src/lib/orders.ts');

const customer = { name: 'Inês Varela', email: 'Ines.Varela@example.com', phone: '+351 912 448 307', address: 'Rua do Século 41, 2º Esq', city: 'Lisboa', notes: '' };

test('rejects incomplete customer details and empty bags', () => {
  const r = validateOrder({ ...customer, email: 'ines@', phone: 'call me', lines: [] });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.errors.email); assert.ok(r.errors.phone); assert.ok(r.errors.lines);
    assert.equal(r.errors.name, undefined);
  }
});

test('rejects tampered lines: bad quantity, unknown stone, odd slug', () => {
  for (const lines of [[{ slug: 'trinity', qty: 0 }], [{ slug: 'trinity', qty: 1, stone: 'glass' }], [{ slug: '../etc', qty: 1 }], 'not json']) {
    const r = validateOrder({ ...customer, lines });
    assert.equal(r.ok, false, JSON.stringify(lines));
  }
});

test('prices come from the database, never from the client', async () => {
  const r = await createOrder({ ...customer, lines: JSON.stringify([{ slug: 'trinity', qty: 2, stone: 'ruby', price: 1 }, { slug: 'tide', qty: 1 }]) });
  assert.ok(r.ok, JSON.stringify(r));
  if (!r.ok) return;
  assert.equal(r.totalCents, 2 * 22150000 + 4850000); // 2 × ₹2,21,500 + ₹48,500, in paise
  assert.match(r.ref, /^VG-[A-Z2-9]{8}$/);
  const o = await getOrder(r.ref);
  assert.ok(o);
  assert.equal(o.email, 'ines.varela@example.com');
  assert.deepEqual(o.lines.map(l => [l.slug, l.stone, l.unit_cents, l.qty]), [['trinity', 'Ruby', 22150000, 2], ['tide', 'Baroque pearl', 4850000, 1]]);
});

test('same piece with the same stone becomes one line', async () => {
  const r = await createOrder({ ...customer, lines: [{ slug: 'solace', qty: 1, stone: 'sapphire' }, { slug: 'solace', qty: 2, stone: 'sapphire' }, { slug: 'solace', qty: 1 }] });
  assert.ok(r.ok);
  if (!r.ok) return;
  const o = await getOrder(r.ref);
  assert.deepEqual(o!.lines.map(l => [l.stone, l.qty]), [['Sapphire', 3], ['Pear diamond', 1]]);
});

test('unknown pieces and stone swaps on non-3D pieces are refused', async () => {
  const a = await createOrder({ ...customer, lines: [{ slug: 'no-such-ring', qty: 1 }] });
  assert.equal(a.ok, false);
  const b = await createOrder({ ...customer, lines: [{ slug: 'tide', qty: 1, stone: 'emerald' }] });
  assert.equal(b.ok, false);
});

test('new orders reach the admin list, newest first, and status updates stick', async () => {
  const r = await createOrder({ ...customer, name: 'Tomás Abreu', lines: [{ slug: 'riviere', qty: 1 }] });
  assert.ok(r.ok);
  if (!r.ok) return;
  const all = await listOrders();
  assert.equal(all[0].ref, r.ref);
  assert.equal(all[0].status, 'new');
  assert.equal(all[0].items, 1);
  await setStatus(r.ref, 'shipped');
  assert.equal((await getOrder(r.ref))!.status, 'shipped');
  assert.ok((await listOrders('shipped')).some(o => o.ref === r.ref));
  assert.ok(!(await listOrders('new')).some(o => o.ref === r.ref));
});

test('totals beyond the money column are refused, not overflowed', async () => {
  const all = ['trinity', 'solace', 'verdant', 'opaline', 'heirloom-signet', 'verdant-pendant', 'orbit', 'tide', 'ripple', 'crescent-hoops', 'baroque-drops', 'serpent', 'riviere', 'forge-cuff'];
  const r = await createOrder({ ...customer, lines: all.map(slug => ({ slug, qty: 20 })) }); // ≈ ₹3.7 crore
  assert.equal(r.ok, false);
  if (!r.ok) assert.match(r.errors.lines ?? '', /2 crore/);
});
