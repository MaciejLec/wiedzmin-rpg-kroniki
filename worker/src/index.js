// Pośrednik między aplikacją (GitHub Pages) a Google Gemini API.
// Klucz API leży w sekrecie Workera (GEMINI_API_KEY), nigdy nie trafia do przeglądarki ani do repozytorium.
// Endpointy:
//   POST /api/gemini  – { model, system, prompt, maxTokens, temperature } -> odpowiedź Gemini
//   GET  /api/models  – lista modeli tekstowych (do sprawdzenia, że serwer działa)
//   POST /api/image   – { prompt } -> { image: data URL } przez Workers AI (FLUX.1 schnell)

const GEMINI = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MODEL_RE = /^gemini-[a-z0-9.-]{1,60}$/i;
const MAX_BODY = 20000;      // bajtów w żądaniu
const MAX_PROMPT = 8000;     // znaków
const MAX_SYSTEM = 2000;     // znaków
const MAX_TOKENS = 1500;     // limit odpowiedzi – chroni przed nadużyciem limitu
const IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';
const MAX_IMAGE_PROMPT = 2000;

export function validate(body) {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Nieprawidłowe żądanie.' };
  const model = body.model === undefined || body.model === '' ? DEFAULT_MODEL : String(body.model);
  if (!MODEL_RE.test(model)) return { ok: false, error: 'Nieprawidłowa nazwa modelu.' };
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) return { ok: false, error: 'Pusty tekst zapytania.' };
  if (prompt.length > MAX_PROMPT) return { ok: false, error: `Zapytanie jest za długie (max ${MAX_PROMPT} znaków).` };
  const system = typeof body.system === 'string' ? body.system.slice(0, MAX_SYSTEM) : '';
  const maxTokens = Number.isInteger(body.maxTokens) ? Math.min(Math.max(body.maxTokens, 1), MAX_TOKENS) : 1024;
  const temperature = typeof body.temperature === 'number' ? Math.min(Math.max(body.temperature, 0), 2) : 0.9;
  const image = body.image === true;
  return { ok: true, value: { model, prompt, system, maxTokens, temperature, image } };
}

export function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

function json(obj, status, headers = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
}

async function passthrough(upstream, cors) {
  return new Response(await upstream.text(), { status: upstream.status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });
}

export async function handle(request, env, fetchImpl = fetch) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return json({ error: { message: 'Ta strona nie ma dostępu do pośrednika AI.' } }, 403);

  const cors = corsHeaders(origin);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (!env.GEMINI_API_KEY) return json({ error: { message: 'Serwer AI nie ma skonfigurowanego klucza.' } }, 500, cors);

  const url = new URL(request.url);
  try {
    if (request.method === 'GET' && url.pathname === '/api/models') {
      const upstream = await fetchImpl(`${GEMINI}/models?pageSize=200`, { headers: { 'x-goog-api-key': env.GEMINI_API_KEY } });
      return passthrough(upstream, cors);
    }
    if (request.method === 'POST' && url.pathname === '/api/gemini') {
      const text = await request.text();
      if (text.length > MAX_BODY) return json({ error: { message: 'Żądanie jest za duże.' } }, 413, cors);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: { message: 'Nieprawidłowy JSON.' } }, 400, cors); }
      const v = validate(body);
      if (!v.ok) return json({ error: { message: v.error } }, 400, cors);
      const { model, prompt, system, maxTokens, temperature, image } = v.value;
      const payload = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: image ? undefined : maxTokens, temperature },
      };
      if (image) payload.generationConfig.responseModalities = ['TEXT', 'IMAGE'];
      if (system) payload.systemInstruction = { parts: [{ text: system }] };
      const upstream = await fetchImpl(`${GEMINI}/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify(payload),
      });
      return passthrough(upstream, cors);
    }
    if (request.method === 'POST' && url.pathname === '/api/image') {
      const text = await request.text();
      if (text.length > MAX_BODY) return json({ error: { message: 'Żądanie jest za duże.' } }, 413, cors);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: { message: 'Nieprawidłowy JSON.' } }, 400, cors); }
      const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt) return json({ error: { message: 'Pusty opis obrazu.' } }, 400, cors);
      if (prompt.length > MAX_IMAGE_PROMPT) return json({ error: { message: 'Opis obrazu jest za długi.' } }, 400, cors);
      if (!env.AI) return json({ error: { message: 'Serwer nie ma powiązanego Workers AI.' } }, 500, cors);
      try {
        const result = await env.AI.run(IMAGE_MODEL, { prompt, steps: 4 });
        if (!result?.image) return json({ error: { message: 'Model nie zwrócił obrazu.' } }, 502, cors);
        return json({ image: `data:image/jpeg;base64,${result.image}` }, 200, cors);
      } catch (err) {
        const msg = String(err?.message || '');
        const quota = /neuron|quota|limit|capacity/i.test(msg);
        return json({ error: { message: quota ? 'Dzienny darmowy limit Workers AI został wyczerpany. Spróbuj jutro albo wybierz Gemini w Ustawieniach.' : 'Workers AI nie wygenerował obrazu. Spróbuj ponownie.' } }, quota ? 429 : 502, cors);
      }
    }
    return json({ error: { message: 'Nie znaleziono.' } }, 404, cors);
  } catch {
    return json({ error: { message: 'Pośrednik AI nie mógł połączyć się z Gemini.' } }, 502, cors);
  }
}

export default {
  fetch: (request, env) => handle(request, env),
};
