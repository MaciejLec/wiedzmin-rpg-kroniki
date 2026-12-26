import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateCharacter, validateCharacterOptions } from '../src/lib/characters.js';
import { STAT_KEYS } from '../src/data/characters.js';

test('postać ma wszystkie wymagane dane podstawowe', () => {
  const c = generateCharacter({ seed: 123, race: 'elf', profession: 'mag', experience: 'weteran', alignment: 'dobry' });
  for (const key of ['name', 'race', 'age', 'profession', 'origin', 'appearance', 'alignment', 'backstory', 'motivation', 'secret', 'weakness']) {
    assert.ok(c[key], `brak pola ${key}`);
  }
  assert.equal(c.race.id, 'elf');
  assert.equal(c.profession.id, 'mag');
  assert.equal(c.experience.level, 6);
  assert.equal(c.alignment.id, 'dobry');
  assert.match(c.name.full, /\S+ \S+/);
});

test('postać ma wszystkie statystyki RPG i punkty życia', () => {
  const c = generateCharacter({ seed: 9 });
  for (const k of STAT_KEYS) {
    assert.ok(Number.isInteger(c.stats[k]), `statystyka ${k}`);
    assert.ok(c.stats[k] >= 1 && c.stats[k] <= 12);
  }
  assert.ok(c.hp.max > 0);
  assert.equal(c.hp.current, c.hp.max);
  assert.ok(c.skills.length >= 3);
  assert.ok(c.specials.length >= 1);
});

test('ekwipunek zawiera broń, pancerz, przedmioty, mikstury i pieniądze', () => {
  const c = generateCharacter({ seed: 77, profession: 'wiedzmin' });
  assert.ok(c.equipment.weapons.length >= 1);
  assert.ok(c.equipment.armor);
  assert.equal(c.equipment.items.length, 2);
  assert.equal(c.equipment.potions.length, 2);
  assert.ok(c.equipment.money > 0);
});

test('ten sam seed i te same opcje dają identyczną postać', () => {
  const a = generateCharacter({ seed: 'stały', race: 'krasnolud' });
  const b = generateCharacter({ seed: 'stały', race: 'krasnolud' });
  assert.deepEqual({ ...a, createdAt: 0, id: 0 }, { ...b, createdAt: 0, id: 0 });
});

test('sześć postaci z różnych seedów jest zróżnicowanych', () => {
  const list = Array.from({ length: 6 }, (_, i) => generateCharacter({ seed: 1000 + i * 7919 }));
  const names = new Set(list.map((c) => c.name.full));
  const portraits = new Set(list.map((c) => c.portraitSeed));
  assert.ok(names.size >= 5, 'imiona powinny się różnić');
  assert.equal(portraits.size, 6, 'każda postać ma inny seed portretu');
});

test('walidacja parametrów generatora postaci', () => {
  assert.deepEqual(validateCharacterOptions({ count: 1 }), []);
  assert.ok(validateCharacterOptions({ count: 0 }).length > 0);
  assert.ok(validateCharacterOptions({ count: 13 }).length > 0);
  assert.ok(validateCharacterOptions({ count: 2.5 }).length > 0);
  assert.ok(validateCharacterOptions({ count: 1, race: 'smok' }).length > 0);
});
