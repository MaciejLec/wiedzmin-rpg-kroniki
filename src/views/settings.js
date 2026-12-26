import { PORTRAIT_STYLES, CUSTOM_STYLE_ID } from '../lib/portrait.js';
import { el, toast, field, select, button, confirmBox, setContent } from '../ui/ui.js';
import { sectionHead, card } from './shared.js';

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
    sectionHead('Ustawienia', 'Preferencje zapisują się w tej przeglądarce. Aplikacja nie wysyła danych na zewnątrz i nie wymaga kont ani kluczy API.'),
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
        el('li', {}, 'Generatory działają bez zewnętrznych API i bez płatnych usług.'),
        el('li', {}, 'Ilustracje postaci i potworów są tworzone algorytmicznie w SVG (każda postać ma własny portret).'),
        el('li', {}, 'Eksport PDF działa przez okno druku przeglądarki – wybierz „Zapisz jako PDF”.'),
        el('li', {}, 'Numery stron w spisie treści i w stopce są przygotowane dla przeglądarek opartych na Chromium (Chrome, Edge); w Safari i Firefoksie stopka może być pominięta.'))),
  );
  return undefined;
}
