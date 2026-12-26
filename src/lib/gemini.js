/**
 * Klient Google Gemini API (warstwa opcjonalna).
 * Klucz podaje użytkownik w Ustawieniach; zapisuje się tylko w localStorage tej przeglądarki
 * (osobny klucz, poza danymi projektów, więc nie trafia do eksportu JSON ani do repozytorium).
 */

export const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
export const AI_STORAGE_KEY = 'wiedzmin-rpg-kroniki:gemini';
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
/**
 * Adres pośrednika (Cloudflare Worker, katalog worker/). Klucz Gemini jest po stronie serwera,
 * więc aplikacja nie potrzebuje klucza od użytkownika. Pusty adres = tryb bezpośredni z kluczem z Ustawień.
 */
export const AI_PROXY_URL = 'https://wiedzmin-ai-proxy.mleciejewski.workers.dev';

export function usingProxy(proxyUrl = AI_PROXY_URL) {
  return !!proxyUrl;
}

export class AiError extends Error {
  constructor(message, code = 'error') {
    super(message);
    this.name = 'AiError';
    this.code = code;
  }
}

/** Odczyt konfiguracji AI z przekazanego magazynu (domyślnie localStorage). */
export function loadAiConfig(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(AI_STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return {
      apiKey: typeof data.apiKey === 'string' ? data.apiKey : '',
      model: typeof data.model === 'string' && data.model ? data.model : DEFAULT_MODEL,
      imageProvider: IMAGE_PROVIDERS.some((p) => p.id === data.imageProvider) ? data.imageProvider : DEFAULT_IMAGE_PROVIDER,
    };
  } catch {
    return { apiKey: '', model: DEFAULT_MODEL, imageProvider: DEFAULT_IMAGE_PROVIDER };
  }
}

export function saveAiConfig(config, storage = globalThis.localStorage) {
  const current = loadAiConfig(storage);
  const next = {
    apiKey: (config.apiKey ?? current.apiKey).trim(),
    model: (config.model ?? current.model).trim() || DEFAULT_MODEL,
    imageProvider: IMAGE_PROVIDERS.some((p) => p.id === config.imageProvider) ? config.imageProvider : current.imageProvider,
  };
  storage.setItem(AI_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearAiKey(storage = globalThis.localStorage) {
  storage.removeItem(AI_STORAGE_KEY);
}

/** Tłumaczy kod odpowiedzi HTTP na zrozumiały komunikat po polsku. */
export function explainHttpError(status, detail = '') {
  if (status === 400) return new AiError(`Gemini odrzucił zapytanie (400). ${detail}`.trim(), 'bad-request');
  if (status === 401 || status === 403) return new AiError('Klucz API został odrzucony (401/403). Sprawdź klucz w Ustawieniach.', 'auth');
  if (status === 404) return new AiError('Wybrany model nie istnieje lub nie jest dostępny dla tego klucza. Wybierz inny model w Ustawieniach.', 'model');
  if (status === 429) return new AiError('Przekroczono limit zapytań (429). Odczekaj chwilę lub sprawdź limity w Google AI Studio.', 'quota');
  if (status >= 500) return new AiError(`Usługa Gemini jest chwilowo niedostępna (${status}). Spróbuj ponownie za chwilę.`, 'server');
  return new AiError(`Nieoczekiwana odpowiedź Gemini (${status}).`, 'unknown');
}

/** Wyciąga tekst z odpowiedzi generateContent. Rzuca błąd, gdy treść została zablokowana. */
export function extractText(data) {
  const candidate = data?.candidates?.[0];
  const text = (candidate?.content?.parts || []).map((p) => p.text || '').join('').trim();
  if (text) return text;
  if (data?.promptFeedback?.blockReason) throw new AiError(`Gemini nie przetworzył tego zapytania (${data.promptFeedback.blockReason}).`, 'blocked');
  if (candidate?.finishReason === 'SAFETY') throw new AiError('Gemini zablokował odpowiedź ze względów bezpieczeństwa. Spróbuj zmienić tekst lub spróbuj ponownie.', 'blocked');
  throw new AiError('Gemini nie zwrócił treści. Spróbuj ponownie.', 'empty');
}

/**
 * Wysyła jedno zapytanie tekstowe.
 * @param {object} p { apiKey, model, prompt, system?, maxTokens?, temperature?, signal?, fetchImpl? }
 */
export async function generateText({ apiKey, model = DEFAULT_MODEL, prompt, system = '', maxTokens = 1024, temperature = 0.9, signal, fetchImpl = globalThis.fetch, proxyUrl = AI_PROXY_URL }) {
  if (usingProxy(proxyUrl)) {
    return readResponse(await send(fetchImpl, `${proxyUrl}/api/gemini`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, system, prompt, maxTokens, temperature }),
      signal,
    }));
  }
  if (!apiKey) throw new AiError('Brak klucza API. Dodaj go w Ustawieniach.', 'no-key');
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: maxTokens, temperature },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };

  return readResponse(await send(fetchImpl, `${GEMINI_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
    signal,
  }));
}

/** Wysyła żądanie; błędy sieci zamienia na AiError (przerwanie przechodzi dalej). */
async function send(fetchImpl, url, init) {
  try {
    return await fetchImpl(url, init);
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new AiError('Brak połączenia z Gemini. Sprawdź internet.', 'network');
  }
}

async function readResponse(response) {
  if (!response.ok) {
    let detail = '';
    try { detail = (await response.json())?.error?.message || ''; } catch { /* brak treści błędu */ }
    throw explainHttpError(response.status, detail);
  }
  return extractText(await response.json());
}

/** Lista modeli, które potrafią generować tekst. Służy do sprawdzenia klucza. */
export async function listTextModels({ apiKey, signal, fetchImpl = globalThis.fetch, proxyUrl = AI_PROXY_URL }) {
  if (!usingProxy(proxyUrl) && !apiKey) throw new AiError('Brak klucza API. Dodaj go w Ustawieniach.', 'no-key');
  const response = await send(fetchImpl, usingProxy(proxyUrl) ? `${proxyUrl}/api/models` : `${GEMINI_BASE}/models?pageSize=200`, {
    headers: usingProxy(proxyUrl) ? {} : { 'x-goog-api-key': apiKey },
    signal,
  });
  if (!response.ok) throw explainHttpError(response.status);
  const data = await response.json();
  return (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
    .sort();
}

/** Modele generujące obrazy (domyślny; można zmienić w Ustawieniach). */
export const DEFAULT_IMAGE_MODEL = 'gemini-3.1-flash-image';

/** Dostawcy obrazów: Cloudflare (darmowy dzienny limit przez pośrednik) albo Gemini (wymaga płatności). */
export const IMAGE_PROVIDERS = [
  { id: 'cloudflare', label: 'Cloudflare Workers AI (FLUX, darmowy dzienny limit)' },
  { id: 'gemini', label: 'Google Gemini (wymaga płatnego planu)' },
];
export const DEFAULT_IMAGE_PROVIDER = 'cloudflare';

/** Wyciąga obraz (data URL) z odpowiedzi generateContent. */
export function extractImage(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const img = parts.find((p) => p.inlineData?.data);
  if (img) return `data:${img.inlineData.mimeType || 'image/png'};base64,${img.inlineData.data}`;
  if (data?.promptFeedback?.blockReason) throw new AiError(`Gemini nie przetworzył tego opisu (${data.promptFeedback.blockReason}). Zmień opis i spróbuj ponownie.`, 'blocked');
  throw new AiError('Gemini nie zwrócił obrazu. Spróbuj ponownie.', 'empty');
}

/**
 * Generuje obraz. Wymaga włączonego płatnego planu w Google AI Studio – darmowy limit dla modeli obrazów wynosi zero.
 * @returns data URL obrazu (PNG/JPEG)
 */
export async function generateImage({ prompt, model = DEFAULT_IMAGE_MODEL, signal, fetchImpl = globalThis.fetch, proxyUrl = AI_PROXY_URL, apiKey = '', provider = DEFAULT_IMAGE_PROVIDER }) {
  if (provider === 'cloudflare') {
    if (!usingProxy(proxyUrl)) throw new AiError('Obrazy Cloudflare wymagają pośrednika (adres AI_PROXY_URL).', 'no-proxy');
    const response = await send(fetchImpl, `${proxyUrl}/api/image`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }), signal,
    });
    if (!response.ok) {
      let detail = '';
      try { detail = (await response.json())?.error?.message || ''; } catch { /* brak treści */ }
      throw new AiError(detail || `Nie udało się wygenerować obrazu (${response.status}).`, response.status === 429 ? 'quota' : 'image');
    }
    const data = await response.json();
    if (!data?.image) throw new AiError('Model nie zwrócił obrazu.', 'empty');
    return data.image;
  }
  if (!usingProxy(proxyUrl) && !apiKey) throw new AiError('Brak klucza API. Dodaj go w Ustawieniach.', 'no-key');
  let response;
  if (usingProxy(proxyUrl)) {
    response = await send(fetchImpl, `${proxyUrl}/api/gemini`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, image: true, temperature: 1 }), signal,
    });
  } else {
    response = await send(fetchImpl, `${GEMINI_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }), signal,
    });
  }
  if (!response.ok) {
    let detail = '';
    try { detail = (await response.json())?.error?.message || ''; } catch { /* brak treści */ }
    const err = explainHttpError(response.status, detail);
    if (err.code === 'quota') err.message = 'Limit obrazów Gemini jest wyczerpany. Generowanie obrazów wymaga włączonego płatnego planu w Google AI Studio (darmowy limit dla tych modeli wynosi zero).';
    throw err;
  }
  return extractImage(await response.json());
}
