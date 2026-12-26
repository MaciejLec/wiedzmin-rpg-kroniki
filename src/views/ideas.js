import { generateIdeas, ideaRecord, kindName, IDEA_MODES, IDEA_STATUSES } from '../lib/ideas.js';
import { ADVENTURE_TYPES, REGIONS } from '../data/scenarios.js';
import { ideaExpansionPrompt } from '../lib/ai-prompts.js';
import { el, toast, field, select, button, confirmBox, emptyState, fmtDate } from '../ui/ui.js';
import { card } from './shared.js';
import { aiButton } from './ai.js';

const form = { mode: 'zwrot', typeId: ADVENTURE_TYPES[0].id, regionId: REGIONS[0].id, count: '3' };
let batch = [];
let statusFilter = 'wszystkie';

const STATUS_NAME = Object.fromEntries(IDEA_STATUSES.map((s) => [s.id, s.name]));

function copyText(text) {
  navigator.clipboard?.writeText(text).then(() => toast('Skopiowano do schowka.', 'success'), () => toast('Nie udało się skopiować.', 'warn'));
}

function saveBatchItem(ctx, idea) {
  if (idea.kind === 'npc') {
    ctx.store.add('npcs', { id: `npc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, ...idea.npc, createdAt: new Date().toISOString() });
    toast(`Zapisano NPC „${idea.npc.name}” (widoczny w scenariuszach).`, 'success');
  } else {
    ctx.store.add('ideas', ideaRecord(idea, { typeId: form.typeId, regionId: form.regionId }));
    toast('Pomysł zapisany w projekcie.', 'success');
  }
  ctx.rerender();
}

function batchCard(idea, index, ctx) {
  const text = idea.items
    ? [el('p', {}, el('b', {}, 'Otwarcie: '), idea.items.otwarcie.join(' ')), el('p', {}, el('b', {}, 'Konflikt: '), idea.items.konflikt.join(' ')), el('p', {}, el('b', {}, 'Zakończenie: '), idea.items.zakonczenie.join(' '))]
    : [el('p', {}, idea.text)];
  return el('article', { className: 'idea-card', 'data-idea-kind': idea.kind },
    el('div', { className: 'idea-head' },
      el('span', { className: 'tag' }, kindName(idea.kind)),
      idea.title ? el('h4', {}, idea.title) : null),
    ...text,
    el('div', { className: 'actions' },
      button(idea.kind === 'npc' ? 'Zapisz NPC w projekcie' : 'Zapisz w projekcie', () => saveBatchItem(ctx, idea), 'gold', { 'data-save-idea': String(index) }),
      button('Kopiuj', () => copyText(idea.title ? `${idea.title}\n${idea.text}` : idea.text), 'ghost')));
}

function projectIdeaCard(item, ctx) {
  const setStatus = (status) => { ctx.store.patch('ideas', item.id, { status }); ctx.rerender(); };
  return el('article', { className: 'idea-card', 'data-project-idea': item.id },
    el('div', { className: 'idea-head' },
      el('span', { className: 'tag' }, kindName(item.kind)),
      el('span', { className: `tag status-${item.status}` }, STATUS_NAME[item.status] || item.status),
      item.title ? el('h4', {}, item.title) : null,
      el('span', { className: 'muted' }, ` ${item.regionName || ''} · ${fmtDate(item.createdAt)}`)),
    el('p', {}, item.text),
    item.expansion ? el('div', { className: 'idea-expansion' }, el('b', {}, 'Rozwinięcie AI: '), el('span', {}, item.expansion)) : null,
    el('div', { className: 'actions' },
      ...IDEA_STATUSES.map((s) => button(s.name, () => setStatus(s.id), item.status === s.id ? 'gold' : 'ghost', { 'data-status': s.id })),
      aiButton(ctx, 'Rozwiń (AI)', () => ideaExpansionPrompt(item, kindName(item.kind)), {
        title: 'Rozwinięcie pomysłu', applyLabel: 'Zapisz rozwinięcie',
        onApply: (text) => { ctx.store.patch('ideas', item.id, { expansion: text }); toast('Rozwinięcie zapisane.', 'success'); ctx.rerender(); },
      }),
      button('Kopiuj', () => copyText(item.title ? `${item.title}\n${item.text}` : item.text), 'ghost'),
      button('Usuń', async () => {
        if (await confirmBox('Usunąć ten pomysł z projektu?')) { ctx.store.remove('ideas', item.id); toast('Pomysł usunięty.', 'success'); ctx.rerender(); }
      }, 'danger')));
}

/** Sekcja „Generator pomysłów” – zwroty, haczyki, miejsca, wydarzenia, NPC, zestawy do sesji + lista w projekcie. */
export function ideasSection(ctx) {
  const modeSel = select(IDEA_MODES.map((m) => ({ value: m.id, label: m.name })), form.mode, { id: 'ideas-mode', onchange: (e) => { form.mode = e.target.value; batch = []; ctx.rerender(); } });
  const typeSel = select(ADVENTURE_TYPES.map((t) => ({ value: t.id, label: t.name })), form.typeId, { id: 'ideas-type', onchange: (e) => { form.typeId = e.target.value; } });
  const regionSel = select(REGIONS.map((r) => ({ value: r.id, label: r.name })), form.regionId, { id: 'ideas-region', onchange: (e) => { form.regionId = e.target.value; } });
  const countInput = el('input', { type: 'number', id: 'ideas-count', min: 1, max: 10, value: form.count, oninput: (e) => { form.count = e.target.value; } });

  const generator = card(
    el('h3', {}, 'Generator pomysłów'),
    el('p', { className: 'hint' }, 'Generator pomysłów dla Mistrza Gry: wybierz, czego potrzebujesz, zapisz to, co się przyda, i odrzuć resztę. Zapisane pomysły trafiają do listy poniżej.'),
    el('div', { className: 'form-grid' },
      field('Co wygenerować', modeSel),
      field('Rodzaj przygody', typeSel),
      field('Region', regionSel),
      field('Liczba (1–10)', countInput)),
    el('div', { className: 'actions' }, button('GENERUJ POMYSŁY', () => {
      const count = Number(form.count);
      if (!Number.isInteger(count) || count < 1 || count > 10) { toast('Liczba pomysłów: od 1 do 10.', 'error'); return; }
      batch = generateIdeas({ mode: form.mode, typeId: form.typeId, regionId: form.regionId, count });
      ctx.rerender();
    }, 'primary', { id: 'generate-ideas' })),
    batch.length ? el('div', { className: 'idea-batch' },
      el('div', { className: 'actions' }, button('Zapisz wszystkie', () => {
        batch.forEach((idea) => saveBatchItem(ctx, idea));
      }, 'ghost', { id: 'save-all-ideas' })),
      ...batch.map((idea, i) => batchCard(idea, i, ctx))) : null);

  const items = ctx.data('ideas');
  const shown = statusFilter === 'wszystkie' ? items : items.filter((i) => i.status === statusFilter);
  const filterSel = select([{ value: 'wszystkie', label: 'Wszystkie' }, ...IDEA_STATUSES.map((s) => ({ value: s.id, label: s.name }))], statusFilter, {
    id: 'ideas-filter', onchange: (e) => { statusFilter = e.target.value; ctx.rerender(); },
  });

  const list = card(
    el('h3', {}, `Pomysły w projekcie (${items.length})`),
    el('div', { className: 'form-grid' }, field('Pokaż', filterSel)),
    shown.length ? el('div', { className: 'stack' }, shown.slice().reverse().map((i) => projectIdeaCard(i, ctx))) : emptyState(items.length ? 'Brak pomysłów o tym statusie.' : 'Brak zapisanych pomysłów. Wygeneruj i zapisz pierwsze powyżej.'));

  return el('section', { id: 'ideas' }, generator, list);
}
