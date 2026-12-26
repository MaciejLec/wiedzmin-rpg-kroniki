import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle, validate } from '../worker/src/index.js';

const ENV = { ALLOWED_ORIGINS: 'https://maciejlec.github.io,http://127.0.0.1:4173', GEMINI_API_KEY: 'SECRET-TEST-KEY' };
const OK_ORIGIN = 'https://maciejlec.github.io';

function req(path, { method = 'POST', origin = OK_ORIGIN, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (origin) headers.Origin = origin;
  return new Request(`https://proxy.example${path}`, { method, headers, body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
}

function fakeGemini(record, status = 200, payload = { candidates: [{ content: { parts: [{ text: 'OK' }] } }] }) {
  return async (url, init) => {
    record.push({ url, init });
    return new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json' } });
  };
}

test('obcy adres strony dostaje 403 i nie uruchamia Gemini', async () => {
  const calls = [];
  const res = await handle(req('/api/gemini', { origin: 'https://evil.example', body: { prompt: 'x' } }), ENV, fakeGemini(calls));
  assert.equal(res.status, 403);
  assert.equal(calls.length, 0);
  const noOrigin = await handle(req('/api/gemini', { origin: null, body: { prompt: 'x' } }), ENV, fakeGemini(calls));
  assert.equal(noOrigin.status, 403);
});

test('poprawne zapytanie idzie do Gemini z kluczem w nagłówku, a odpowiedź wraca bez klucza', async () => {
  const calls = [];
  const res = await handle(req('/api/gemini', { body: { prompt: 'Cześć', system: 'sys', maxTokens: 300 } }), ENV, fakeGemini(calls));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), OK_ORIGIN);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].url.includes('/models/gemini-3.5-flash-lite:generateContent'));
  assert.equal(calls[0].init.headers['x-goog-api-key'], 'SECRET-TEST-KEY');
  assert.ok(!calls[0].url.includes('SECRET'));
  const payload = JSON.parse(calls[0].init.body);
  assert.equal(payload.generationConfig.maxOutputTokens, 300);
  assert.equal(payload.systemInstruction.parts[0].text, 'sys');
  assert.ok(!(await res.text()).includes('SECRET'));
});

test('walidacja: pusty tekst, za długi tekst, zły model, za duże żądanie', async () => {
  assert.equal(validate({ prompt: '   ' }).ok, false);
  assert.equal(validate({ prompt: 'a'.repeat(8001) }).ok, false);
  assert.equal(validate({ prompt: 'x', model: '../../admin' }).ok, false);
  assert.equal(validate({ prompt: 'x', model: 'gpt-4' }).ok, false);
  const clamped = validate({ prompt: 'x', maxTokens: 999999, temperature: 9 });
  assert.equal(clamped.value.maxTokens, 1500);
  assert.equal(clamped.value.temperature, 2);
  const calls = [];
  const big = await handle(req('/api/gemini', { body: 'x'.repeat(30000) }), ENV, fakeGemini(calls));
  assert.equal(big.status, 413);
  const bad = await handle(req('/api/gemini', { body: '{nie json' }), ENV, fakeGemini(calls));
  assert.equal(bad.status, 400);
  assert.equal(calls.length, 0);
});

test('błąd Gemini jest przekazywany z kodem, a brak klucza daje czytelny błąd', async () => {
  const res = await handle(req('/api/gemini', { body: { prompt: 'x' } }), ENV, fakeGemini([], 429, { error: { message: 'quota' } }));
  assert.equal(res.status, 429);
  const noKey = await handle(req('/api/gemini', { body: { prompt: 'x' } }), { ...ENV, GEMINI_API_KEY: '' }, fakeGemini([]));
  assert.equal(noKey.status, 500);
});

test('awaria połączenia z Gemini zwraca 502 bez szczegółów', async () => {
  const res = await handle(req('/api/gemini', { body: { prompt: 'x' } }), ENV, async () => { throw new Error('socket SECRET-TEST-KEY'); });
  assert.equal(res.status, 502);
  assert.ok(!(await res.text()).includes('SECRET'));
});

test('lista modeli i preflight CORS', async () => {
  const calls = [];
  const res = await handle(req('/api/models', { method: 'GET' }), ENV, fakeGemini(calls, 200, { models: [] }));
  assert.equal(res.status, 200);
  assert.ok(calls[0].url.endsWith('/models?pageSize=200'));
  const pre = await handle(req('/api/gemini', { method: 'OPTIONS' }), ENV, fakeGemini([]));
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get('Access-Control-Allow-Methods'), /POST/);
});

test('tryb obrazu prosi Gemini o modalność IMAGE i nie ustawia limitu tekstu', async () => {
  const calls = [];
  await handle(req('/api/gemini', { body: { model: 'gemini-3.1-flash-image', prompt: 'portret', image: true } }), ENV, fakeGemini(calls));
  const payload = JSON.parse(calls[0].init.body);
  assert.deepEqual(payload.generationConfig.responseModalities, ['TEXT', 'IMAGE']);
  assert.equal(payload.generationConfig.maxOutputTokens, undefined);
});

test('obraz przez Workers AI: zwraca data URL i nie zdradza klucza', async () => {
  const calls = [];
  const env = { ...ENV, AI: { run: async (model, input) => { calls.push({ model, input }); return { image: 'QUJD' }; } } };
  const res = await handle(req('/api/image', { body: { prompt: 'mapa' } }), env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { image: 'data:image/jpeg;base64,QUJD' });
  assert.equal(calls[0].model, '@cf/black-forest-labs/flux-1-schnell');
  assert.equal(calls[0].input.prompt, 'mapa');
});

test('obraz: walidacja, obcy adres, brak powiązania AI i wyczerpany limit', async () => {
  const env = { ...ENV, AI: { run: async () => ({ image: 'QUJD' }) } };
  assert.equal((await handle(req('/api/image', { body: { prompt: '  ' } }), env)).status, 400);
  assert.equal((await handle(req('/api/image', { body: { prompt: 'x'.repeat(2001) } }), env)).status, 400);
  assert.equal((await handle(req('/api/image', { origin: 'https://evil.example', body: { prompt: 'x' } }), env)).status, 403);
  assert.equal((await handle(req('/api/image', { body: { prompt: 'x' } }), ENV)).status, 500);
  const limited = { ...ENV, AI: { run: async () => { throw new Error('You have exceeded your daily neuron quota'); } } };
  assert.equal((await handle(req('/api/image', { body: { prompt: 'x' } }), limited)).status, 429);
});
