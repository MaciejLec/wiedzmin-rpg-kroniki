import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateText, listTextModels, extractText, loadAiConfig, saveAiConfig, clearAiKey, AI_STORAGE_KEY, DEFAULT_MODEL, GEMINI_BASE, AiError } from '../src/lib/gemini.js';
import { parseNameList, characterBackstoryPrompt, scenarioExpansionPrompt, monsterDescriptionPrompt, locationNamesPrompt } from '../src/lib/ai-prompts.js';
import { generateCharacter } from '../src/lib/characters.js';
import { generateScenario } from '../src/lib/scenarios.js';

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k), raw: data };
}

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

test('generateText wysyła klucz w nagłówku, a nie w adresie URL', async () => {
  let seen;
  const fetchImpl = async (url, init) => {
    seen = { url, init };
    return jsonResponse(200, { candidates: [{ content: { parts: [{ text: 'Odpowiedź' }] } }] });
  };
  const out = await generateText({ apiKey: 'TEST-KEY', prompt: 'Cześć', fetchImpl, proxyUrl: '' });
  assert.equal(out, 'Odpowiedź');
  assert.ok(seen.url.startsWith(`${GEMINI_BASE}/models/${DEFAULT_MODEL}:generateContent`));
  assert.ok(!seen.url.includes('TEST-KEY'), 'klucz nie może być w URL');
  assert.equal(seen.init.headers['x-goog-api-key'], 'TEST-KEY');
  const body = JSON.parse(seen.init.body);
  assert.equal(body.contents[0].parts[0].text, 'Cześć');
});

test('generateText bez klucza nie wysyła żądania', async () => {
  let called = false;
  await assert.rejects(generateText({ apiKey: '', prompt: 'x', proxyUrl: '', fetchImpl: async () => { called = true; } }), (e) => e instanceof AiError && e.code === 'no-key');
  assert.equal(called, false);
});

test('błędy HTTP są tłumaczone na komunikaty po polsku', async () => {
  const cases = [[401, 'auth'], [403, 'auth'], [404, 'model'], [429, 'quota'], [500, 'server'], [418, 'unknown']];
  for (const [status, code] of cases) {
    await assert.rejects(
      generateText({ apiKey: 'k', prompt: 'x', proxyUrl: '', fetchImpl: async () => jsonResponse(status, { error: { message: 'x' } }) }),
      (e) => e instanceof AiError && e.code === code,
      `status ${status}`,
    );
  }
});

test('błąd sieci daje czytelny komunikat, a przerwanie jest przekazywane dalej', async () => {
  await assert.rejects(generateText({ apiKey: 'k', prompt: 'x', proxyUrl: '', fetchImpl: async () => { throw new TypeError('fetch failed'); } }), (e) => e.code === 'network');
  const abort = new Error('aborted'); abort.name = 'AbortError';
  await assert.rejects(generateText({ apiKey: 'k', prompt: 'x', proxyUrl: '', fetchImpl: async () => { throw abort; } }), (e) => e.name === 'AbortError');
});

test('extractText obsługuje zablokowaną i pustą odpowiedź', () => {
  assert.throws(() => extractText({ candidates: [{ finishReason: 'SAFETY' }] }), (e) => e.code === 'blocked');
  assert.throws(() => extractText({ promptFeedback: { blockReason: 'OTHER' } }), (e) => e.code === 'blocked');
  assert.throws(() => extractText({ candidates: [{ content: { parts: [] } }] }), (e) => e.code === 'empty');
  assert.equal(extractText({ candidates: [{ content: { parts: [{ text: 'a' }, { text: 'b' }] } }] }), 'ab');
});

test('listTextModels zwraca tylko modele obsługujące generateContent', async () => {
  const fetchImpl = async () => jsonResponse(200, { models: [
    { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/text-embedding', supportedGenerationMethods: ['embedContent'] },
  ] });
  assert.deepEqual(await listTextModels({ apiKey: 'k', fetchImpl, proxyUrl: '' }), ['gemini-2.5-flash']);
});

test('tryb pośrednika: klucz nie jest potrzebny, a zapytanie idzie do Workera', async () => {
  let seen;
  const fetchImpl = async (url, init) => { seen = { url, init }; return jsonResponse(200, { candidates: [{ content: { parts: [{ text: 'z serwera' }] } }] }); };
  const out = await generateText({ apiKey: '', prompt: 'Cześć', fetchImpl, proxyUrl: 'https://proxy.example' });
  assert.equal(out, 'z serwera');
  assert.equal(seen.url, 'https://proxy.example/api/gemini');
  assert.equal(seen.init.headers['x-goog-api-key'], undefined, 'przeglądarka nie wysyła klucza');
  assert.equal(JSON.parse(seen.init.body).prompt, 'Cześć');
  const models = await listTextModels({ fetchImpl: async (url) => { seen = url; return jsonResponse(200, { models: [] }); }, proxyUrl: 'https://proxy.example' });
  assert.deepEqual(models, []);
  assert.equal(seen, 'https://proxy.example/api/models');
});

test('konfiguracja AI trzyma klucz osobno i nie używa klucza projektów', () => {
  const storage = memoryStorage();
  assert.deepEqual(loadAiConfig(storage), { apiKey: '', model: DEFAULT_MODEL, imageProvider: 'cloudflare' });
  saveAiConfig({ apiKey: '  abc  ', model: 'gemini-x' }, storage);
  assert.deepEqual(loadAiConfig(storage), { apiKey: 'abc', model: 'gemini-x', imageProvider: 'cloudflare' });
  assert.ok(storage.raw.has(AI_STORAGE_KEY));
  assert.ok(![...storage.raw.keys()].some((k) => k === 'wiedzmin-rpg-kroniki:v1'), 'nie zapisuje do stanu projektów');
  saveAiConfig({ model: 'gemini-y' }, storage);
  assert.equal(loadAiConfig(storage).apiKey, 'abc', 'zmiana modelu nie kasuje klucza');
  clearAiKey(storage);
  assert.equal(loadAiConfig(storage).apiKey, '');
});

test('parseNameList wyciąga listę z tekstu i obramowania Markdown', () => {
  assert.deepEqual(parseNameList('```json\n["Las", "Bagno", "Wieża"]\n```', 2), ['Las', 'Bagno']);
  assert.deepEqual(parseNameList('Oto nazwy: ["A", " B ", 3, ""] koniec', 2), ['A', 'B']);
  assert.throws(() => parseNameList('brak listy', 1), /nie zawiera/);
  assert.throws(() => parseNameList('["jedna"]', 3), /1 z 3/);
  assert.throws(() => parseNameList('[nie json]', 1), /odczytać/);
});

test('szablony promptów zawierają dane postaci i scenariusza, a nie klucz', () => {
  const c = generateCharacter({ seed: 5, race: 'elf', profession: 'mag' });
  const p = characterBackstoryPrompt(c);
  assert.ok(p.prompt.includes(c.name.full));
  assert.ok(p.system.includes('polsk'));
  const s = generateScenario({ seed: 7, players: 4, length: 'godzina', type: 'morderstwo' });
  const sp = scenarioExpansionPrompt(s);
  assert.ok(sp.prompt.includes(s.title));
  assert.ok(monsterDescriptionPrompt({ name: 'Utopiec', habitat: 'woda' }).prompt.includes('Utopiec'));
  const mp = locationNamesPrompt({ title: 'Mapa', type: 'las', locations: [{ kind: 'wioska', name: 'X' }, { kind: 'zamek', name: 'Y' }] }, 2);
  assert.ok(mp.prompt.includes('JSON'));
  assert.ok(!JSON.stringify([p, sp, mp]).includes('apiKey'));
});
