import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMonster, generateMonsterSVG, createCustomMonster, validateCustomMonster } from '../src/lib/monsters.js';
import { generateItem, generateItemSVG } from '../src/lib/items.js';
import { MONSTERS_BASE, ITEM_CATEGORIES, RARITIES, MONSTER_MODS } from '../src/data/items.js';

test('każdy gatunek z bestiariusza generuje kompletny wpis z ilustracją', () => {
  for (const base of MONSTERS_BASE) {
    const m = generateMonster({ seed: 3, baseId: base.id });
    for (const k of ['name', 'habitat', 'behaviour', 'attacks', 'weaknesses', 'resistances', 'tactic', 'rewards', 'stats']) {
      assert.ok(m[k] !== undefined && m[k] !== '', `${base.id}: ${k}`);
    }
    assert.ok(generateMonsterSVG(m).includes('<svg'));
  }
});

test('modyfikatory zmieniają zagrożenie i punkty życia', () => {
  assert.equal(MONSTER_MODS.length, 6);
  const alfa = generateMonster({ seed: 1, baseId: 'nekker', mod: 'alfa' });
  const mlody = generateMonster({ seed: 1, baseId: 'nekker', mod: 'mlody' });
  assert.ok(alfa.stats.punktyZycia > mlody.stats.punktyZycia);
  assert.ok(alfa.danger >= mlody.danger);
});

test('ten sam seed daje tego samego potwora', () => {
  assert.deepEqual(
    { ...generateMonster({ seed: 'm' }), id: 0, createdAt: 0 },
    { ...generateMonster({ seed: 'm' }), id: 0, createdAt: 0 },
  );
});

test('własny potwór wymaga poprawnych danych', () => {
  assert.ok(validateCustomMonster({ name: '', danger: 3, habitat: 'las', tactic: 'x' }).length > 0);
  assert.ok(validateCustomMonster({ name: 'Ogr', danger: 11, habitat: 'las', tactic: 'x' }).length > 0);
  assert.ok(validateCustomMonster({ name: 'Ogr', danger: 3, habitat: '', tactic: 'x' }).length > 0);
  assert.throws(() => createCustomMonster({ name: 'X', danger: 3, habitat: 'las', tactic: 'x' }));
  const m = createCustomMonster({ name: 'Ogr Bagienny', danger: 5, habitat: 'bagno', tactic: 'Atakuje z wody', attacks: 'Maczuga 2k6\nUchwyt 1k8', rewards: 'Kieł ogra' });
  assert.equal(m.custom, true);
  assert.equal(m.attacks.length, 2);
  assert.equal(m.name, 'Ogr Bagienny');
});

test('przedmioty: każda kategoria i rzadkość działa', () => {
  assert.equal(RARITIES.length, 5);
  for (const cat of ITEM_CATEGORIES) {
    for (const r of RARITIES) {
      const it = generateItem({ seed: 9, category: cat.id, rarity: r.id });
      assert.equal(it.category, cat.id);
      assert.equal(it.rarity, r.id);
      assert.ok(it.name && it.description && it.value > 0);
      assert.ok(generateItemSVG(it).includes('<svg'));
    }
  }
});

test('wartość rośnie wraz z rzadkością', () => {
  const common = generateItem({ seed: 4, category: 'miecz', rarity: 'pospolity' });
  const unique = generateItem({ seed: 4, category: 'miecz', rarity: 'unikat' });
  assert.ok(unique.value > common.value);
});

test('mikstura pochodzi z listy mikstur i ma efekt', () => {
  const it = generateItem({ seed: 2, category: 'mikstura' });
  assert.ok(it.description.length > 5);
  assert.deepEqual(it.properties, []);
});
