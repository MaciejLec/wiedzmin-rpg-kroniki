import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractImage, generateImage, AiError } from '../src/lib/gemini.js';
import { characterPortraitPrompt, mapArtPrompt } from '../src/lib/ai-prompts.js';
import { generateCharacter } from '../src/lib/characters.js';
import { generateMap } from '../src/lib/maps.js';

const PNG_B64 = 'iVBORw0KGgo=';
const imageReply = { candidates: [{ content: { parts: [{ text: 'opis' }, { inlineData: { mimeType: 'image/png', data: PNG_B64 } }] } }] };
const jsonResponse = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test('extractImage zwraca data URL z pierwszej części z obrazem', () => {
  assert.equal(extractImage(imageReply), `data:image/png;base64,${PNG_B64}`);
  assert.throws(() => extractImage({ candidates: [{ content: { parts: [{ text: 'tylko tekst' }] } }] }), (e) => e.code === 'empty');
  assert.throws(() => extractImage({ promptFeedback: { blockReason: 'SAFETY' } }), (e) => e.code === 'blocked');
});

test('generateImage w trybie pośrednika prosi o obraz i nie wysyła klucza', async () => {
  let seen;
  const fetchImpl = async (url, init) => { seen = { url, init }; return jsonResponse(200, imageReply); };
  const out = await generateImage({ prompt: 'mapa', fetchImpl, proxyUrl: 'https://proxy.example', provider: 'gemini' });
  assert.equal(out, `data:image/png;base64,${PNG_B64}`);
  assert.equal(seen.url, 'https://proxy.example/api/gemini');
  const body = JSON.parse(seen.init.body);
  assert.equal(body.image, true);
  assert.equal(body.prompt, 'mapa');
  assert.equal(seen.init.headers['x-goog-api-key'], undefined);
});

test('generateImage w trybie bezpośrednim ustawia modalności TEXT i IMAGE', async () => {
  let seen;
  await generateImage({ prompt: 'x', apiKey: 'K', proxyUrl: '', provider: 'gemini', fetchImpl: async (url, init) => { seen = { url, init }; return jsonResponse(200, imageReply); } });
  assert.deepEqual(JSON.parse(seen.init.body).generationConfig.responseModalities, ['TEXT', 'IMAGE']);
  assert.equal(seen.init.headers['x-goog-api-key'], 'K');
});

test('limit 429 przy obrazach tłumaczy, że potrzebny jest płatny plan', async () => {
  await assert.rejects(
    generateImage({ prompt: 'x', proxyUrl: 'https://proxy.example', provider: 'gemini', fetchImpl: async () => jsonResponse(429, { error: { message: 'quota' } }) }),
    (e) => e instanceof AiError && e.code === 'quota' && /płatnego planu/.test(e.message),
  );
});

test('szablony obrazów opisują postać i mapę bez klucza i bez tekstu do wklejenia', () => {
  const c = generateCharacter({ seed: 9, race: 'krasnolud', profession: 'wiedzmin' });
  const p = characterPortraitPrompt(c);
  assert.ok(p.prompt.includes(c.name.full));
  assert.ok(/no text/.test(p.prompt));
  const m = generateMap({ seed: 3, type: 'zamek', size: 'mala', detail: 2, style: 'pergamin' });
  const mp = mapArtPrompt(m);
  assert.ok(mp.prompt.includes(m.typeName));
  assert.ok(!JSON.stringify([p, mp]).includes('apiKey'));
});
