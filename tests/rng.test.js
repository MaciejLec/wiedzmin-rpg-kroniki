import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng, hashString, fill } from '../src/lib/rng.js';

test('ten sam seed daje tę samą sekwencję', () => {
  const a = createRng(42);
  const b = createRng(42);
  for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
});

test('różne seedy dają różne sekwencje', () => {
  assert.notEqual(createRng(1).next(), createRng(2).next());
});

test('hashString jest stabilny i obsługuje polskie znaki', () => {
  assert.equal(hashString('Wiedźmin'), hashString('Wiedźmin'));
  assert.notEqual(hashString('ź'), hashString('z'));
});

test('int i float mieszczą się w zakresie', () => {
  const r = createRng('zakres');
  for (let i = 0; i < 500; i++) {
    const n = r.int(3, 6);
    assert.ok(n >= 3 && n <= 6 && Number.isInteger(n));
    const f = r.float(1, 2);
    assert.ok(f >= 1 && f < 2);
  }
});

test('pick z pustej tablicy rzuca błąd', () => {
  assert.throws(() => createRng(1).pick([]));
});

test('fork daje stabilny, ale odrębny strumień', () => {
  const base = createRng(7);
  assert.equal(base.fork('x').next(), createRng(7).fork('x').next());
  assert.notEqual(base.fork('x').next(), base.fork('y').next());
});

test('fill podstawia zmienne i zostawia nieznane', () => {
  assert.equal(fill('Witaj, {imie} z {miasto}! {brak}', { imie: 'Ada', miasto: 'Wyzima' }), 'Witaj, Ada z Wyzima! {brak}');
});
