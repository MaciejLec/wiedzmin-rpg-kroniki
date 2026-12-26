import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateIdeas, ideaRecord, IDEA_MODES } from '../src/lib/ideas.js';
import { ideaExpansionPrompt } from '../src/lib/ai-prompts.js';
import { isValidState, normalizeState, COLLECTIONS } from '../src/lib/store.js';

test('każdy tryb generuje treść bez nierozwiązanych zmiennych', () => {
  for (const { id } of IDEA_MODES) {
    const list = generateIdeas({ mode: id, count: 4, seed: 77, typeId: 'sledztwo', regionId: 'velen' });
    assert.ok(list.length >= 1, `tryb ${id} pusty`);
    assert.ok(!JSON.stringify(list).match(/\{[a-z]+\}/), `tryb ${id} ma niewypełnione {zmienne}`);
    for (const idea of list) assert.ok(String(idea.text || idea.title).trim().length > 10, `tryb ${id}: pusty tekst`);
  }
});

test('ten sam seed daje ten sam wynik, inny seed inny', () => {
  const a = generateIdeas({ mode: 'miejsce', count: 3, seed: 5 });
  const b = generateIdeas({ mode: 'miejsce', count: 3, seed: 5 });
  const c = generateIdeas({ mode: 'miejsce', count: 3, seed: 6 });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
});

test('liczba pomysłów jest ograniczona i zestawy do sesji mają trzy części', () => {
  assert.equal(generateIdeas({ mode: 'zwrot', count: 99, seed: 1 }).length, 10);
  assert.equal(generateIdeas({ mode: 'zwrot', count: 0, seed: 1 }).length, 3, 'brak wartości = domyślnie 3');
  const sets = generateIdeas({ mode: 'inspiracja', count: 3, seed: 9 });
  assert.equal(sets.length, 3);
  for (const s of sets) {
    assert.equal(s.items.otwarcie.length, 2);
    assert.equal(s.items.konflikt.length, 2);
    assert.equal(s.items.zakonczenie.length, 2);
  }
});

test('NPC z osobowością ma imię, rolę, mowę i sekret', () => {
  const [npc] = generateIdeas({ mode: 'npc', count: 1, seed: 42, regionId: 'velen' });
  assert.ok(npc.npc.name && npc.npc.role && npc.npc.speech && npc.npc.secret && npc.npc.motivation);
  assert.ok(!npc.npc.secret.includes('{'));
});

test('zapis pomysłu ma status „nowy” i puste rozwinięcie', () => {
  const rec = ideaRecord({ kind: 'zwrot', text: 'Test' }, { typeId: 'sledztwo', regionId: 'velen' });
  assert.equal(rec.status, 'nowy');
  assert.equal(rec.expansion, '');
  assert.match(rec.id, /^idea-/);
});

test('prompt rozwinięcia zawiera treść pomysłu i nie zawiera klucza', () => {
  const p = ideaExpansionPrompt({ title: 'Karczma', text: 'Coś się dzieje' }, 'Miejsce');
  assert.ok(p.prompt.includes('Coś się dzieje'));
  assert.ok(!JSON.stringify(p).includes('apiKey'));
});

test('stary zapis projektu bez kolekcji „ideas” pozostaje poprawny i dostaje pustą listę', () => {
  assert.ok(COLLECTIONS.includes('ideas'));
  const old = { version: 1, activeProjectId: 'p1', projects: { p1: { id: 'p1', name: 'Stara', data: { characters: [], maps: [], scenarios: [], npcs: [], monsters: [], items: [] } } }, settings: {} };
  assert.equal(isValidState(old), true, 'stary zapis nie może zostać odrzucony');
  const state = normalizeState(old);
  assert.deepEqual(state.projects.p1.data.ideas, []);
  assert.equal(state.projects.p1.name, 'Stara');
});
