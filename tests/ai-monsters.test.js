import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMonsterJson, monsterGenerationPrompt, monsterArtPrompt } from '../src/lib/ai-prompts.js';
import { createCustomMonster } from '../src/lib/monsters.js';

const GOOD = {
  name: 'Pełzacz z Ostrego Jaru', habitat: 'bagna', danger: 6,
  description: 'Ogromna jaszczurka z żółtymi oczami. Czai się w mule.', behaviour: 'Czeka w wodzie, aż ofiara podejdzie.',
  tactic: 'Atakuje z zaskoczenia i ciągnie pod wodę.', weaknesses: 'ogień', resistances: 'trucizny',
  attacks: ['Ugryzienie 3k6', 'Ogon 2k6'], rewards: ['Łuska pełzacza', 'Jad'], form: 'serpent',
};

test('parser czyta JSON otoczony tekstem i obramowaniem Markdown', () => {
  const text = 'Oto potwór:\n```json\n' + JSON.stringify(GOOD) + '\n```\nMiłej zabawy.';
  const d = parseMonsterJson(text);
  assert.equal(d.name, 'Pełzacz z Ostrego Jaru');
  assert.equal(d.danger, 6);
  assert.equal(d.form, 'serpent');
  assert.equal(d.attacks, 'Ugryzienie 3k6\nOgon 2k6');
  assert.equal(d.rewards, 'Łuska pełzacza\nJad');
});

test('parser normalizuje złe wartości: zagrożenie, formę i puste pola', () => {
  const d = parseMonsterJson(JSON.stringify({ name: 'Cień', danger: 99, form: 'smok', attacks: 'a;b;c;d;e' }));
  assert.equal(d.danger, 10);
  assert.equal(d.form, 'quadruped');
  assert.equal(d.habitat, 'nieznane');
  assert.ok(d.tactic.length > 0);
  assert.equal(parseMonsterJson(JSON.stringify({ name: 'X1', danger: -5 })).danger, 1);
});

test('parser zgłasza błąd po polsku, gdy odpowiedź nie zawiera potwora', () => {
  assert.throws(() => parseMonsterJson('bez json'), /nie zwrócił/);
  assert.throws(() => parseMonsterJson('{"name": "Potwór", danger: }'), /odczytać/);
  assert.throws(() => parseMonsterJson(JSON.stringify({ name: 'x' })), /nazwy/);
});

test('wynik parsera przechodzi walidację createCustomMonster', () => {
  const monster = createCustomMonster(parseMonsterJson(JSON.stringify(GOOD)));
  assert.equal(monster.custom, true);
  assert.equal(monster.attacks.length, 2);
  assert.equal(monster.form, 'serpent');
  assert.ok(monster.id.startsWith('mon-own-'));
});

test('prompty bestii zawierają podpowiedź i prośbę o JSON, bez klucza', () => {
  const p = monsterGenerationPrompt({ hint: 'wielki pająk w bagnach' });
  assert.ok(p.prompt.includes('wielki pająk w bagnach'));
  assert.ok(p.prompt.includes('WYŁĄCZNIE obiekt JSON'));
  assert.ok(!JSON.stringify(p).includes('apiKey'));
  const art = monsterArtPrompt({ name: 'Pełzacz', form: 'serpent', habitat: 'bagna' });
  assert.ok(art.prompt.includes('Pełzacz'));
  assert.ok(art.prompt.includes('no text'));
});
