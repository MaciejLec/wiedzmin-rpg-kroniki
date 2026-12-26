import { safeFilename, downloadText } from '../lib/browser-print.js';
import { parseProjectJSON } from '../lib/store.js';
import { el, toast, field, button, confirmBox, modal, setContent, fmtDate, emptyState } from '../ui/ui.js';
import { sectionHead, card } from './shared.js';
import { exportAdventure } from './panel.js';

const LABELS = { characters: 'postaci', maps: 'map', scenarios: 'scenariuszy', npcs: 'NPC', monsters: 'potworów', items: 'przedmiotów' };

function countsText(p) {
  return Object.entries(LABELS).map(([k, label]) => `${p.data[k]?.length || 0} ${label}`).join(' · ');
}

async function askName(title, initial) {
  const input = el('input', { type: 'text', value: initial, maxlength: 120, id: 'project-name' });
  const result = await modal({
    title,
    content: field('Nazwa projektu', input),
    buttons: [
      { label: 'Anuluj', value: null, kind: 'ghost' },
      { label: 'Zapisz', value: 'ok', kind: 'primary', onClick: (close) => {
        if (!input.value.trim()) { toast('Nazwa nie może być pusta.', 'error'); return; }
        close('ok');
      } },
    ],
    onOpen: () => input.select(),
  });
  return result ? input.value.trim() : null;
}

export function renderProjects(root, ctx) {
  const store = ctx.store;
  const state = store.get();
  const active = store.active();
  const projects = Object.values(state.projects).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  const newInput = el('input', { type: 'text', id: 'new-project-name', maxlength: 120, placeholder: 'np. Kampania nad Pontarem' });
  const importInput = el('input', { type: 'file', accept: 'application/json,.json', id: 'import-file', onchange: async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      parseProjectJSON(text);
      store.importProject(text);
      toast('Projekt zaimportowany i ustawiony jako aktywny.', 'success');
      ctx.rerender();
    } catch (err) {
      toast(err.message, 'error');
    }
  } });

  const notes = el('textarea', { id: 'project-notes', rows: 5, placeholder: 'Notatki do przygody: sesje, decyzje, zapowiedzi…' }, active.notes || '');
  notes.addEventListener('change', () => { store.setNotes(notes.value); toast('Notatki zapisane.', 'success'); });

  const list = projects.map((p) => el('article', { className: p.id === active.id ? 'card project active' : 'card project' },
    el('div', { className: 'project-head' },
      el('h3', {}, p.name, p.id === active.id ? el('span', { className: 'badge' }, ' aktywny') : null),
      el('p', { className: 'muted' }, `Zmieniono: ${fmtDate(p.updatedAt)} · utworzono: ${fmtDate(p.createdAt)}`),
      el('p', {}, countsText(p))),
    el('div', { className: 'actions' },
      p.id !== active.id ? button('Otwórz', () => { store.switchProject(p.id); toast(`Otwarto projekt „${p.name}”.`, 'success'); ctx.rerender(); }, 'primary') : null,
      button('Zmień nazwę', async () => {
        const name = await askName('Zmień nazwę projektu', p.name);
        if (name) { store.renameProject(p.id, name); toast('Nazwa zmieniona.', 'success'); ctx.rerender(); }
      }, 'ghost'),
      button('Kopiuj', async () => {
        const name = await askName('Nazwa kopii', `${p.name} (kopia)`);
        if (name) { store.copyProject(p.id, name); toast('Utworzono kopię projektu i otwarto ją.', 'success'); ctx.rerender(); }
      }, 'ghost'),
      button('Eksport JSON', () => {
        downloadText(store.exportProject(p.id), `${safeFilename(p.name, 'json').replace(/\.json$/, '')}-projekt.json`);
        toast('Plik JSON pobrany.', 'success');
      }, 'ghost'),
      button('Usuń', async () => {
        if (state.projects && Object.keys(state.projects).length <= 1) { toast('Nie można usunąć ostatniego projektu.', 'error'); return; }
        if (await confirmBox(`Usunąć projekt „${p.name}” wraz z całą zawartością? Tej operacji nie można cofnąć.`)) {
          try { store.deleteProject(p.id); toast('Projekt usunięty.', 'success'); ctx.rerender(); } catch (err) { toast(err.message, 'error'); }
        }
      }, 'danger'),
    )));

  setContent(root,
    sectionHead('Moje przygody', 'Każdy projekt to osobna kampania: postacie, mapy, scenariusze, NPC, potwory, ekwipunek, oceny i notatki. Zmiany zapisują się automatycznie w tej przeglądarce.'),
    card(el('h3', {}, `Aktywny projekt: ${active.name}`),
      field('Notatki projektu', notes, 'Zapisują się po opuszczeniu pola.'),
      el('div', { className: 'actions' }, button('POBIERZ KOMPLETNĄ PRZYGODĘ (PDF)', () => exportAdventure(ctx), 'gold', { id: 'export-adventure-2' }))),
    card(el('h3', {}, 'Nowy projekt'),
      el('div', { className: 'row-wrap' }, field('Nazwa', newInput),
        button('Utwórz projekt', () => {
          const name = newInput.value.trim();
          if (!name) { toast('Podaj nazwę projektu.', 'error'); return; }
          store.createProject(name);
          newInput.value = '';
          toast('Utworzono nowy projekt.', 'success');
          ctx.rerender();
        }, 'primary'))),
    card(el('h3', {}, 'Import projektu z JSON'),
      el('p', { className: 'hint' }, 'Wybierz plik wyeksportowany wcześniej w tej aplikacji. Projekt zostanie dodany jako nowy.'),
      importInput),
    el('h3', { className: 'section-title' }, `Zapisane projekty (${projects.length})`),
    list.length ? el('div', { className: 'stack', id: 'project-list' }, list) : emptyState('Brak projektów.'),
  );
  return undefined;
}

