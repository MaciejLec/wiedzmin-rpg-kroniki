import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, emptyState, parseProjectJSON, COLLECTIONS, EXPORT_FORMAT } from '../src/lib/store.js';
import { adventureDocument, characterCardsDocument, mapDocument, PRINT_CSS, h } from '../src/lib/print.js';
import { generateScenario } from '../src/lib/scenarios.js';
import { generateCharacter } from '../src/lib/characters.js';
import { generateMap, renderMapSVG } from '../src/lib/maps.js';
import { generateMonster } from '../src/lib/monsters.js';
import { generateItem } from '../src/lib/items.js';

function memoryStorage(failWrites = false) {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { if (failWrites) throw new Error('QuotaExceededError'); data.set(k, String(v)); },
    raw: data,
  };
}

test('zapis przeżywa ponowne otwarcie (localStorage)', () => {
  const storage = memoryStorage();
  const s1 = createStore(storage);
  s1.load();
  const c = generateCharacter({ seed: 5 });
  s1.add('characters', c);
  const s2 = createStore(storage);
  s2.load();
  assert.equal(s2.active().data.characters.length, 1);
  assert.equal(s2.active().data.characters[0].name.full, c.name.full);
});

test('dodawanie, edycja i usuwanie wpisów w projekcie', () => {
  const store = createStore(memoryStorage());
  store.load();
  const m = generateMonster({ seed: 1 });
  store.add('monsters', m);
  store.patch('monsters', m.id, { notes: 'Zabity przy moście' });
  assert.equal(store.active().data.monsters[0].notes, 'Zabity przy moście');
  store.remove('monsters', m.id);
  assert.equal(store.active().data.monsters.length, 0);
  assert.throws(() => store.add('nieznana', {}));
});

test('projekty: tworzenie, kopiowanie (nowe identyfikatory), zmiana nazwy, usuwanie', () => {
  const store = createStore(memoryStorage());
  store.load();
  store.add('items', generateItem({ seed: 1 }));
  const originalId = store.active().data.items[0].id;
  const copyId = store.copyProject(store.active().id, 'Kopia kampanii');
  assert.equal(store.active().id, copyId);
  assert.equal(store.active().name, 'Kopia kampanii');
  assert.notEqual(store.active().data.items[0].id, originalId, 'kopia ma nowe identyfikatory wpisów');
  store.renameProject(copyId, 'Nowa nazwa');
  assert.equal(store.active().name, 'Nowa nazwa');
  store.deleteProject(copyId);
  assert.equal(Object.keys(store.get().projects).length, 1);
  assert.throws(() => store.deleteProject(store.active().id), /ostatniego/);
  assert.throws(() => store.renameProject(store.active().id, '   '), /pusta/);
});

test('eksport i import projektu – pełny obieg', () => {
  const src = createStore(memoryStorage());
  src.load();
  src.add('scenarios', generateScenario({ seed: 2 }));
  src.setNotes('Notatka sesji 1');
  const json = src.exportProject(src.active().id);
  const parsed = JSON.parse(json);
  assert.equal(parsed.format, EXPORT_FORMAT);

  const dst = createStore(memoryStorage());
  dst.load();
  dst.importProject(json);
  assert.equal(dst.active().data.scenarios.length, 1);
  assert.equal(dst.active().notes, 'Notatka sesji 1');
  assert.equal(Object.keys(dst.get().projects).length, 2);
});

test('import odrzuca niepoprawne pliki z jasnym komunikatem', () => {
  assert.throws(() => parseProjectJSON('{nie json'), /JSON/);
  assert.throws(() => parseProjectJSON(JSON.stringify({ format: 'cos-innego' })), /nie jest plik projektu/);
  assert.throws(() => parseProjectJSON(JSON.stringify({ format: EXPORT_FORMAT, project: { name: '', data: {} } })), /nazwy/);
  assert.throws(() => parseProjectJSON(JSON.stringify({ format: EXPORT_FORMAT, project: { name: 'X', data: { characters: 'zle' } } })), /characters/);
  const ok = parseProjectJSON(JSON.stringify({ format: EXPORT_FORMAT, project: { name: 'X', data: { characters: [{ name: 'a' }] } } }));
  assert.equal(ok.data.characters.length, 1);
  assert.ok(ok.data.characters[0].id, 'import nadaje identyfikatory brakującym wpisom');
});

test('błąd zapisu (brak miejsca) nie wywala aplikacji i jest zgłaszany', () => {
  const store = createStore(memoryStorage(true));
  store.load();
  store.add('characters', generateCharacter({ seed: 1 }));
  assert.match(store.lastSaveError().message, /Quota/);
});

test('uszkodzony zapis w localStorage nie blokuje startu', () => {
  const storage = memoryStorage();
  storage.raw.set('wiedzmin-rpg-kroniki:v1', '{to nie jest json');
  const store = createStore(storage);
  const state = store.load();
  assert.ok(state.activeProjectId);
  assert.ok(Object.keys(state.projects).length >= 1);
});

test('reset usuwa dane, ale zachowuje ustawienia', () => {
  const store = createStore(memoryStorage());
  store.load();
  store.updateSettings({ printColor: false });
  store.add('items', generateItem({ seed: 4 }));
  store.resetAll();
  assert.equal(store.active().data.items.length, 0);
  assert.equal(store.get().settings.printColor, false);
});

test('dokument przygody: okładka, spis treści i wszystkie rozdziały', () => {
  const store = createStore(memoryStorage());
  store.load();
  const scenario = generateScenario({ seed: 6, length: 'kilka-sesji' });
  store.add('scenarios', scenario);
  const map = generateMap({ seed: 6, type: 'region' });
  store.add('maps', map);
  store.add('characters', generateCharacter({ seed: 6 }));
  store.add('monsters', generateMonster({ seed: 6 }));
  store.add('items', generateItem({ seed: 6 }));
  const project = store.active();
  const html = adventureDocument(project, {
    mapSvg: { [map.id]: renderMapSVG(map) }, portraits: {}, monsterSvg: {}, itemSvg: {}, color: false,
  });
  for (const title of ['Spis treści', 'Scenariusz', 'Mapy', 'Karty postaci', 'Karty NPC', 'Bestiariusz', 'Ekwipunek', 'Notatki Mistrza Gry']) {
    assert.ok(html.includes(title), `brak sekcji: ${title}`);
  }
  assert.ok(html.includes('class="chapter cover"'));
  assert.ok(html.includes('id="toc"'));
  assert.ok(html.includes('size: A4'));
  assert.ok(html.includes('counter(page)'), 'numeracja stron');
  for (const label of ['Tytuł i 2. Streszczenie', '3. Tło historyczne', '13. Wybory moralne', '18. Notatki dla Mistrza Gry']) {
    assert.ok(html.includes(label), label);
  }
});

test('karty postaci: tryb jednej strony i rozbudowany', () => {
  const chars = [generateCharacter({ seed: 1 }), generateCharacter({ seed: 2 })];
  const portraits = Object.fromEntries(chars.map((c) => [c.id, '<svg></svg>']));
  const one = characterCardsDocument(chars, portraits, { mode: 'jedna', color: true });
  const ext = characterCardsDocument(chars, portraits, { mode: 'rozbudowana', color: false });
  assert.equal((one.match(/class="chapter"/g) || []).length, 2);
  assert.ok(ext.includes('Historia postaci'));
  assert.ok(ext.includes('<body class="bw">'), 'tryb czarno-biały ustawia klasę bw');
  assert.ok(one.includes('<body class="color">'), 'tryb kolorowy domyślny');
});

test('mapa do PDF zawiera SVG i legendę', () => {
  const m = generateMap({ seed: 8, type: 'zamek' });
  const html = mapDocument(m, renderMapSVG(m));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('Legenda i miejsca'));
});

test('dane użytkownika są escapowane w dokumentach do druku', () => {
  assert.equal(h('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  const c = generateCharacter({ seed: 3 });
  c.name = { full: '<script>alert(1)</script>', first: 'x', last: 'y' };
  const html = characterCardsDocument([c], { [c.id]: '' }, { mode: 'jedna' });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('styl wydruku zawiera A4 i marginesy', () => {
  assert.ok(PRINT_CSS.includes('A4'));
  assert.ok(PRINT_CSS.includes('break-before: page') || PRINT_CSS.includes('page-break-before'));
});

test('stan domyślny ma wszystkie kolekcje', () => {
  const s = emptyState();
  const project = Object.values(s.projects)[0];
  for (const c of COLLECTIONS) assert.deepEqual(project.data[c], []);
});
