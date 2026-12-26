import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateItem, generateItemSVG, createCustomItem, validateCustomItem } from '../src/lib/items.js';

test('każdy przedmiot ma własną ikonę, nawet w tej samej kategorii', () => {
  for (const category of ['miecz', 'topor', 'kusza', 'pancerz', 'mikstura', 'artefakt', 'magiczny']) {
    const svgs = new Set();
    for (let i = 0; i < 30; i++) svgs.add(generateItemSVG(generateItem({ seed: 1000 + i * 37, category })));
    assert.equal(svgs.size, 30, `kategoria ${category}: ${svgs.size} unikalnych z 30`);
  }
});

test('ikona jest deterministyczna dla tego samego przedmiotu', () => {
  const item = generateItem({ seed: 4242, category: 'miecz' });
  assert.equal(generateItemSVG(item), generateItemSVG(item));
});

test('walidacja własnego przedmiotu zgłasza błędy po polsku', () => {
  const bad = validateCustomItem({ name: '  ', category: 'nieznana', rarity: 'x', value: '-5' });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((e) => /nazwę/.test(e)));
  assert.ok(bad.errors.some((e) => /kategorię/.test(e)));
  assert.ok(bad.errors.some((e) => /Wartość/.test(e)));
  assert.equal(validateCustomItem({ name: 'x', category: 'miecz', rarity: 'rzadki', value: '0' }).ok, true, 'wartość 0 jest dozwolona');
});

test('własny przedmiot zapisuje się z danymi, właściwościami i ikoną', () => {
  const it = createCustomItem({ name: 'Ostrze Velen', category: 'miecz', rarity: 'legendarny', value: '900', damage: '3k8', properties: 'Ogień\nLekki; cichy', description: '' });
  assert.equal(it.name, 'Ostrze Velen');
  assert.equal(it.custom, true);
  assert.equal(it.rarityColor, '#c98a2a');
  assert.deepEqual(it.properties, ['Ogień', 'Lekki', 'cichy']);
  assert.equal(it.damage, '3k8');
  assert.ok(it.description.length > 0);
  assert.ok(generateItemSVG(it).includes('Ostrze Velen'));
  assert.throws(() => createCustomItem({ name: '', category: 'miecz', rarity: 'rzadki', value: '1' }), /nazwę/);
});
