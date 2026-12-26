/**
 * Klient Google Gemini API (warstwa opcjonalna).
 * Klucz podaje użytkownik w Ustawieniach; zapisuje się tylko w localStorage tej przeglądarki
 * (osobny klucz, poza danymi projektów, więc nie trafia do eksportu JSON ani do repozytorium).
 */

export const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
export const AI_STORAGE_KEY = 'wiedzmin-rpg-kroniki:gemini';
export const DEFAULT_MODEL = 'gemini-2.5-flash';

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
    return { apiKey: typeof data.apiKey === 'string' ? data.apiKey : '', model: typeof data.model === 'string' && data.model ? data.model : DEFAULT_MODEL };
  } catch {
    return { apiKey: '', model: DEFAULT_MODEL };
  }
}

export function saveAiConfig(config, storage = globalThis.localStorage) {
  const current = loadAiConfig(storage);
  const next = { apiKey: (config.apiKey ?? current.apiKey).trim(), model: (config.model ?? current.model).trim() || DEFAULT_MODEL };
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
export async function generateText({ apiKey, model = DEFAULT_MODEL, prompt, system = '', maxTokens = 1024, temperature = 0.9, signal, fetchImpl = globalThis.fetch }) {
  if (!apiKey) throw new AiError('Brak klucza API. Dodaj go w Ustawieniach.', 'no-key');
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: maxTokens, temperature },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };

  let response;
  try {
    response = await fetchImpl(`${GEMINI_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new AiError('Brak połączenia z Gemini. Sprawdź internet.', 'network');
  }
  if (!response.ok) {
    let detail = '';
    try { detail = (await response.json())?.error?.message || ''; } catch { /* brak treści błędu */ }
    throw explainHttpError(response.status, detail);
  }
  return extractText(await response.json());
}

/** Lista modeli, które potrafią generować tekst. Służy do sprawdzenia klucza. */
export async function listTextModels({ apiKey, signal, fetchImpl = globalThis.fetch }) {
  if (!apiKey) throw new AiError('Brak klucza API. Dodaj go w Ustawieniach.', 'no-key');
  let response;
  try {
    response = await fetchImpl(`${GEMINI_BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': apiKey }, signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new AiError('Brak połączenia z Gemini. Sprawdź internet.', 'network');
  }
  if (!response.ok) throw explainHttpError(response.status);
  const data = await response.json();
  return (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
    .sort();
}
