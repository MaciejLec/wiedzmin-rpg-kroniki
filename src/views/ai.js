import { loadAiConfig, generateText, usingProxy } from '../lib/gemini.js';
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
