import { PORTRAIT_STYLES, CUSTOM_STYLE_ID } from '../lib/portrait.js';
import { el, toast, field, select, button, confirmBox, setContent, runTask } from '../ui/ui.js';
import { sectionHead, card } from './shared.js';
import { loadAiConfig, saveAiConfig, clearAiKey, listTextModels, usingProxy, DEFAULT_MODEL, IMAGE_PROVIDERS } from '../lib/gemini.js';

function aiCard(ctx) {
  const proxy = usingProxy();
  const cfg = loadAiConfig();
  const modelInput = el('input', { type: 'text', id: 'ai-model', value: cfg.model, placeholder: DEFAULT_MODEL, maxlength: 80 });
  const keyInput = proxy ? null : el('input', { type: 'password', id: 'ai-key', autocomplete: 'off', spellcheck: false, placeholder: cfg.apiKey ? 'Klucz zapisany – wpisz nowy, aby zmienić' : 'Wklej klucz z Google AI Studio' });
  const status = el('p', { id: 'ai-status', className: 'hint' }, proxy
    ? 'Klucz Gemini jest przechowywany po stronie serwera (pośrednik Cloudflare) – nie trzeba go wpisywać.'
    : cfg.apiKey ? `Klucz zapisany w tej przeglądarce (…${cfg.apiKey.slice(-4)}).` : 'Brak klucza – funkcje AI są wyłączone.');
  const models = el('p', { id: 'ai-models', className: 'hint' });

  const save = () => {
    const key = keyInput ? keyInput.value.trim() : '';
    const model = modelInput.value.trim() || DEFAULT_MODEL;
    // Pusty klucz w polu oznacza „nie zmieniaj”.
    saveAiConfig(key ? { apiKey: key, model } : { model });
    toast('Ustawienia AI zapisane.', 'success');
    ctx.rerender();
  };

  const imageSel = select(IMAGE_PROVIDERS.map((p) => ({ value: p.id, label: p.label })), cfg.imageProvider, {
    id: 'ai-image-provider', onchange: (e) => { saveAiConfig({ imageProvider: e.target.value }); toast('Dostawca obrazów zapisany.', 'success'); },
  });
  const fields = [
    field('Model tekstowy', modelInput, `Domyślnie ${DEFAULT_MODEL}. Jeśli Google wycofa model, wybierz inny z listy po sprawdzeniu.`),
    field('Dostawca ilustracji', imageSel, 'Cloudflare działa na darmowym dziennym limicie. Gemini wymaga płatnego planu w Google AI Studio.'),
  ];
  if (keyInput) fields.unshift(field('Klucz API Gemini', keyInput, 'Klucz możesz uzyskać bezpłatnie w Google AI Studio. Jest zapisany tylko w tej przeglądarce – nie trafia do repozytorium ani do eksportu JSON.'));

  const actions = [
    button('Zapisz ustawienia AI', save, 'gold', { id: 'ai-save' }),
    button('Sprawdź dostępne modele', async () => {
      const key = keyInput ? (keyInput.value.trim() || loadAiConfig().apiKey) : '';
      const list = await runTask('Sprawdzanie połączenia z AI', (report, signal) => listTextModels({ apiKey: key, signal }));
      if (!list) return;
      const flash = list.filter((m) => /flash|pro/.test(m));
      models.textContent = `Dostępne modele tekstowe (${list.length}): ${flash.slice(0, 12).join(', ') || list.slice(0, 12).join(', ')}`;
      toast('Połączenie z AI działa.', 'success');
    }, 'ghost', { id: 'ai-check' }),
  ];
  if (!proxy) actions.push(button('Usuń klucz', async () => {
    if (await confirmBox('Usunąć klucz Gemini z tej przeglądarki?', { okLabel: 'Usuń klucz' })) { clearAiKey(); toast('Klucz usunięty.', 'success'); ctx.rerender(); }
  }, 'danger', { id: 'ai-clear' }));

  return card(el('h3', {}, 'Asystent AI (Google Gemini) – opcjonalny'),
    el('p', {}, 'Gemini pomaga rozwinąć historię postaci, wzbogacić scenariusz, opisać potwora i wymyślić nazwy lokacji na mapie. Każda funkcja działa dopiero po kliknięciu i nie zmienia nic bez Twojej zgody.'),
    el('div', { className: 'form-grid' }, ...fields),
    status,
    el('div', { className: 'actions' }, ...actions),
    models,
    el('p', { className: 'hint' }, 'Ilustracje Gemini wymagają płatnego planu w Google AI Studio (darmowy limit dla modeli obrazów wynosi zero). Ilustracje Cloudflare korzystają z darmowego dziennego limitu Workers AI.'),
    el('p', { className: 'hint' }, 'Uwaga: po kliknięciu funkcji AI wybrany fragment (np. historia postaci lub opis scenariusza) zostaje wysłany do Google Gemini. Nie wysyłamy danych osobowych ani całych projektów.'));
}

export function renderSettings(root, ctx) {
  const store = ctx.store;
  const settings = store.get().settings;
  const projectsCount = Object.keys(store.get().projects).length;
  const totalItems = Object.values(store.get().projects).reduce((acc, p) => acc + Object.values(p.data).reduce((a, l) => a + l.length, 0), 0);

  const styleSel = select([...PORTRAIT_STYLES.map((s) => ({ value: s.id, label: s.name })), { value: CUSTOM_STYLE_ID, label: 'Styl własny (opis)' }], settings.portraitStyle, {
    id: 'default-style', onchange: (e) => { store.updateSettings({ portraitStyle: e.target.value }); toast('Domyślny styl zapisany.', 'success'); },
  });
  const customInput = el('textarea', { id: 'custom-style-text', rows: 2, maxlength: 300, placeholder: 'np. „mroczne akwarelowe, zielone tony”' }, settings.customPortraitText || '');
  customInput.addEventListener('change', () => { store.updateSettings({ customPortraitText: customInput.value.trim() }); toast('Opis stylu własnego zapisany.', 'success'); });
  const colorSel = select([{ value: 'color', label: 'Kolorowe (pergamin i barwy)' }, { value: 'bw', label: 'Czarno-białe' }], settings.printColor === false ? 'bw' : 'color', {
    id: 'print-color', onchange: (e) => { store.updateSettings({ printColor: e.target.value === 'color' }); toast('Tryb wydruku zapisany.', 'success'); },
  });
  const motion = el('input', { type: 'checkbox', id: 'reduced-motion', checked: settings.reducedMotion ? true : null, onchange: (e) => {
    store.updateSettings({ reducedMotion: e.target.checked });
    document.body.classList.toggle('reduce-motion', e.target.checked);
    toast('Ustawienie animacji zapisane.', 'success');
  } });
  document.body.classList.toggle('reduce-motion', !!settings.reducedMotion);

  setContent(root,
    sectionHead('Ustawienia', 'Preferencje zapisują się w tej przeglądarce. Aplikacja działa bez kont i bez kluczy API; klucz Gemini jest potrzebny tylko do opcjonalnych funkcji AI.'),
    aiCard(ctx),
    card(el('h3', {}, 'Ilustracje i wydruk'),
      el('div', { className: 'form-grid' },
        field('Domyślny styl ilustracji postaci', styleSel, 'Dotyczy nowo generowanych postaci.'),
        field('Opis stylu własnego', customInput, 'Słowa kluczowe (np. „mroczny”, „akwarela”, „zielony”) określają styl bazowy i kolor akcentu.'),
        field('Kolory w wydrukach', colorSel, 'Wydruk czarno-biały oszczędza tusz i działa na każdej drukarce.')),
      el('label', { className: 'check' }, motion, ' Ogranicz animacje (dla wrażliwych na ruch)')),
    card(el('h3', {}, 'Dane lokalne'),
      el('p', {}, `Projektów w przeglądarce: ${projectsCount}. Zapisanych elementów we wszystkich projektach: ${totalItems}.`),
      el('p', { className: 'hint' }, 'Dane są przechowywane w localStorage tej przeglądarki. Wyczyszczenie danych witryny w przeglądarce je usunie – wcześniej wyeksportuj projekty do JSON.'),
      el('div', { className: 'actions' }, button('Usuń wszystkie dane aplikacji', async () => {
        if (await confirmBox('Usunąć WSZYSTKIE projekty i zapisane dane? Tej operacji nie można cofnąć. Najpierw wyeksportuj projekty do JSON, jeśli chcesz je zachować.')) {
          store.resetAll();
          toast('Dane usunięte. Utworzono nowy pusty projekt.', 'success');
          ctx.rerender();
        }
      }, 'danger', { id: 'reset-all' }))),
    card(el('h3', {}, 'Informacje o aplikacji'),
      el('ul', { className: 'plain' },
        el('li', {}, 'Generatory działają bez zewnętrznych API. Funkcje AI są opcjonalne i wymagają Twojego klucza Gemini.'),
        el('li', {}, 'Ilustracje postaci i potworów są tworzone algorytmicznie w SVG (każda postać ma własny portret).'),
        el('li', {}, 'Eksport PDF działa przez okno druku przeglądarki – wybierz „Zapisz jako PDF”.'),
        el('li', {}, 'Numery stron w spisie treści i w stopce są przygotowane dla przeglądarek opartych na Chromium (Chrome, Edge); w Safari i Firefoksie stopka może być pominięta.'))),
  );
  return undefined;
}
