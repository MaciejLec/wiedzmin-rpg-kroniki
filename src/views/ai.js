import { loadAiConfig, generateText, generateImage, usingProxy } from '../lib/gemini.js';
import { compressDataUrl } from '../lib/browser-print.js';
import { el, toast, runTask, modal, button } from '../ui/ui.js';

/** Czy klucz Gemini jest zapisany w tej przeglądarce. */
export function aiReady() {
  return usingProxy() || !!loadAiConfig().apiKey;
}

/**
 * Przycisk wspomagany przez AI. Bez klucza nie wysyła niczego i wskazuje Ustawienia.
 * @param ctx        kontekst aplikacji (runTask, navigate)
 * @param label      tekst przycisku
 * @param request    () => { system, prompt, maxTokens } – szablon zapytania
 * @param options    { title, applyLabel, onApply(text) } – onApply może rzucić błąd, wtedy pokazujemy komunikat
 */
export function aiButton(ctx, label, request, { title, applyLabel = 'Zastosuj', onApply } = {}) {
  const node = button(label, async () => {
    if (!aiReady()) {
      toast('Najpierw dodaj klucz Gemini w Ustawieniach (AI).', 'warn');
      ctx.navigate('ustawienia');
      return;
    }
    const cfg = loadAiConfig();
    const text = await runTask(title || label, async (report, signal) => {
      report(0, 1, 'Wysyłanie zapytania do Gemini…');
      return generateText({ apiKey: cfg.apiKey, model: cfg.model, signal, ...request() });
    });
    if (text == null) return; // błąd lub anulowanie zostały już pokazane
    const choice = await modal({
      title: title || label,
      content: el('div', {},
        el('p', { className: 'hint' }, 'Wynik wygenerowany przez Gemini. Możesz go zastosować albo tylko skopiować. Zawsze sprawdź treść przed użyciem.'),
        el('pre', { className: 'ai-output' }, text)),
      buttons: [
        { label: 'Zamknij', value: null, kind: 'ghost' },
        { label: 'Kopiuj', value: 'copy', kind: 'ghost' },
        ...(onApply ? [{ label: applyLabel, value: 'apply', kind: 'primary' }] : []),
      ],
    });
    if (choice === 'copy') {
      try { await navigator.clipboard.writeText(text); toast('Skopiowano do schowka.', 'success'); } catch { toast('Nie udało się skopiować. Zaznacz tekst ręcznie.', 'warn'); }
    }
    if (choice === 'apply' && onApply) {
      try {
        await onApply(text);
      } catch (err) {
        toast(err?.message || 'Nie udało się zastosować wyniku.', 'error');
      }
    }
  }, 'ghost', { 'data-ai': 'true', title: 'Funkcja AI (Gemini). Wymaga klucza w Ustawieniach.' });
  return node;
}

/**
 * Przycisk generowania obrazu (Gemini). Pokazuje podgląd; dopiero „Zastosuj” zapisuje obraz.
 * @param request () => { prompt }
 * @param options { title, applyLabel, onApply(dataUrl), maxSide }
 */
export function aiImageButton(ctx, label, request, { title, applyLabel = 'Zastosuj', onApply, maxSide = 640 } = {}) {
  return button(label, async () => {
    if (!aiReady()) {
      toast('Najpierw skonfiguruj AI w Ustawieniach.', 'warn');
      ctx.navigate('ustawienia');
      return;
    }
    const cfg = loadAiConfig();
    const image = await runTask(title || label, async (report, signal) => {
      report(0, 1, 'Gemini rysuje… to może potrwać kilkanaście sekund.');
      const raw = await generateImage({ apiKey: cfg.apiKey, provider: cfg.imageProvider, signal, ...request() });
      report(1, 1, 'Przygotowanie podglądu…');
      return compressDataUrl(raw, maxSide);
    });
    if (!image) return;
    const choice = await modal({
      title: title || label,
      content: el('div', {},
        el('p', { className: 'hint' }, 'Obraz wygenerowany przez AI. Zastosowanie go zastąpi poprzednią ilustrację.'),
        el('img', { src: image, alt: 'Podgląd wygenerowanego obrazu', className: 'ai-preview' })),
      buttons: [
        { label: 'Odrzuć', value: null, kind: 'ghost' },
        ...(onApply ? [{ label: applyLabel, value: 'apply', kind: 'primary' }] : []),
      ],
    });
    if (choice === 'apply' && onApply) {
      try { await onApply(image); } catch (err) { toast(err?.message || 'Nie udało się zapisać obrazu.', 'error'); }
    }
  }, 'ghost', { 'data-ai': 'true', title: 'Ilustracja AI (Gemini). Wymaga płatnego planu w Google AI Studio.' });
}

/**
 * Uruchamia zapytanie tekstowe z oknem postępu i zwraca surowy tekst odpowiedzi
 * (albo null, gdy AI nie jest skonfigurowane lub zapytanie się nie powiodło – wtedy użytkownik już dostał komunikat).
 */
export async function aiRunText(ctx, title, request) {
  if (!aiReady()) {
    toast('Najpierw skonfiguruj AI w Ustawieniach.', 'warn');
    ctx.navigate('ustawienia');
    return null;
  }
  const cfg = loadAiConfig();
  return runTask(title, async (report, signal) => {
    report(0, 1, 'Gemini tworzy propozycję…');
    return generateText({ apiKey: cfg.apiKey, model: cfg.model, signal, ...request() });
  });
}
