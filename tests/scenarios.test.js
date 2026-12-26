import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateScenario, generateSimilarScenario, generateDifferentScenario, validateScenarioOptions,
  buildPreferenceProfile, preferencesFromRating, mapOptionsForScenario,
} from '../src/lib/scenarios.js';
import { LENGTHS, ADVENTURE_TYPES, MOODS, DIFFICULTIES } from '../src/data/scenarios.js';

const REQUIRED_SECTIONS = [
  'title', 'summary', 'history', 'setting', 'mainConflict', 'heroMotivation', 'npcs', 'locations',
  'enemies', 'monsters', 'clues', 'twists', 'moralChoices', 'consequences', 'endings', 'rewards',
  'sideQuests', 'gmNotes',
];

test('scenariusz zawiera wszystkie 18 wymaganych sekcji', () => {
  const s = generateScenario({ seed: 1, length: 'cztery-szesc' });
  for (const key of REQUIRED_SECTIONS) {
    const v = s[key];
    assert.ok(v !== undefined && v !== null && (typeof v === 'string' ? v.length > 0 : (Array.isArray(v) ? v.length > 0 : true)), `sekcja ${key}`);
  }
  assert.equal(REQUIRED_SECTIONS.length, 18);
});

test('liczba aktów zależy od długości przygody', () => {
  for (const len of LENGTHS) {
    const s = generateScenario({ seed: 7, length: len.id });
    assert.equal(s.acts.length, len.acts, len.id);
  }
});

test('każdy akt ma opis, działania graczy, testy i konsekwencje sukcesu i porażki', () => {
  const s = generateScenario({ seed: 42, length: 'kampania' });
  for (const a of s.acts) {
    assert.ok(a.description);
    assert.ok(a.playerActions.length >= 3);
    assert.ok(a.tests.length >= 1 && a.tests.every((t) => t.skill && Number.isInteger(t.dc)));
    assert.ok(a.successConsequence);
    assert.ok(a.failureConsequence);
  }
});

test('trudność wpływa na progi testów', () => {
  const easy = generateScenario({ seed: 5, difficulty: 'latwy', length: 'kilka-godzin' });
  const hard = generateScenario({ seed: 5, difficulty: 'bardzo-trudny', length: 'kilka-godzin' });
  const avg = (s) => s.acts.flatMap((a) => a.tests).reduce((acc, t) => acc + t.dc, 0) / s.acts.flatMap((a) => a.tests).length;
  assert.ok(avg(hard) > avg(easy) + 4);
});

test('wszystkie typy przygód, nastroje i poziomy trudności działają', () => {
  for (const t of ADVENTURE_TYPES) {
    const s = generateScenario({ seed: 3, type: t.id, mood: MOODS[0].id, difficulty: DIFFICULTIES[1].id });
    assert.equal(s.params.type, t.id);
    assert.ok(s.summary.length > 20);
  }
});

test('lokalizacja „Inna” używa podanej nazwy', () => {
  const s = generateScenario({ seed: 9, region: 'inna', customRegion: 'Wyspy Zmierzchu' });
  assert.equal(s.params.regionName, 'Wyspy Zmierzchu');
  assert.ok(s.setting.includes('Wyspy Zmierzchu'));
});

test('ten sam seed daje ten sam scenariusz', () => {
  const a = generateScenario({ seed: 'x', length: 'godzina' });
  const b = generateScenario({ seed: 'x', length: 'godzina' });
  assert.equal(a.title, b.title);
  assert.deepEqual(a.acts, b.acts);
});

test('podobny scenariusz zachowuje klimat, region i poziom (bez zmian z oceny)', () => {
  const base = generateScenario({ seed: 11, mood: 'tragiczny', difficulty: 'trudny', type: 'horror', region: 'temeria', length: 'cztery-szesc' });
  const rated = { ...base, ratings: { stars: 5, categories: { fabula: 5, klimat: 5, trudnosc: 3, npc: 3, zakonczenie: 3, oryginalnosc: 3 }, comment: '' } };
  const similar = generateSimilarScenario(rated, 99);
  assert.equal(similar.params.mood, 'tragiczny');
  assert.equal(similar.params.difficulty, 'trudny');
  assert.equal(similar.params.region, 'temeria');
  assert.equal(similar.params.type, 'horror');
  assert.equal(similar.similarTo, base.id);
  assert.notEqual(similar.title + similar.summary, base.title + base.summary);
});

test('ocena trudności wpływa na poziom podobnego scenariusza', () => {
  const base = generateScenario({ seed: 12, difficulty: 'sredni' });
  const tooEasy = generateSimilarScenario({ ...base, ratings: { stars: 2, categories: { trudnosc: 5 } } }, 1);
  const tooHard = generateSimilarScenario({ ...base, ratings: { stars: 2, categories: { trudnosc: 1 } } }, 1);
  assert.equal(tooEasy.params.difficulty, 'trudny');
  assert.equal(tooHard.params.difficulty, 'latwy');
});

test('zupełnie inny scenariusz zmienia typ i nastrój', () => {
  const base = generateScenario({ seed: 13, type: 'skarb', mood: 'heroiczny' });
  for (let i = 0; i < 5; i++) {
    const other = generateDifferentScenario(base, 100 + i);
    assert.notEqual(other.params.type, 'skarb');
    assert.notEqual(other.params.mood, 'heroiczny');
    assert.equal(other.differentFrom, base.id);
  }
});

test('preferencje z ocen: komentarz i kategorie zmieniają parametry', () => {
  const { prefs, notes } = preferencesFromRating({ stars: 5, categories: { npc: 5, zakonczenie: 5 }, comment: 'Za dużo walki, więcej rozmów' });
  assert.equal(prefs.altEnding, true);
  assert.ok(prefs.npcCount >= 4);
  assert.ok(notes.length >= 2);
});

test('profil preferencji agreguje oceny', () => {
  const a = generateScenario({ seed: 1, mood: 'mroczny' });
  const b = generateScenario({ seed: 2, mood: 'mroczny' });
  const c = generateScenario({ seed: 3, mood: 'humorystyczny' });
  const rated = [a, b, c].map((s, i) => ({ ...s, ratings: { stars: i === 2 ? 1 : 5, categories: {} } }));
  const profile = buildPreferenceProfile(rated);
  assert.equal(profile.ratedCount, 3);
  assert.equal(profile.moods[0].id, 'mroczny');
});

test('mapa powiązana ze scenariuszem używa jego nazw miejsc', () => {
  const s = generateScenario({ seed: 4, region: 'velen' });
  const opts = mapOptionsForScenario(s);
  assert.equal(opts.scenarioId, s.id);
  assert.ok(opts.scenarioNames.length > 0);
});

test('walidacja formularza scenariusza', () => {
  const ok = { players: 4, length: 'godzina', type: 'sledztwo', difficulty: 'latwy', mood: 'mroczny', region: 'velen' };
  assert.deepEqual(validateScenarioOptions(ok), []);
  assert.ok(validateScenarioOptions({ ...ok, players: 11 }).length > 0);
  assert.ok(validateScenarioOptions({ ...ok, region: 'inna', customRegion: '' }).length > 0);
});
