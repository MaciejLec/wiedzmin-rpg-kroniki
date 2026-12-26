import { ideasSection } from './ideas.js';
import { aiButton } from './ai.js';
import { scenarioExpansionPrompt } from '../lib/ai-prompts.js';
import {
  generateScenario, generateSimilarScenario, generateDifferentScenario, validateScenarioOptions,
  buildPreferenceProfile, mapOptionsForScenario, RATING_CATEGORIES,
} from '../lib/scenarios.js';
import { PLAYER_COUNTS, LENGTHS, ADVENTURE_TYPES, DIFFICULTIES, MOODS, REGIONS } from '../data/scenarios.js';
import { scenarioSection } from '../lib/print.js';
import { generateMap } from '../lib/maps.js';
import { adventureDocument } from '../lib/print.js';
import { printHTML, nextFrame } from '../lib/browser-print.js';
import { newSeed } from '../lib/rng.js';
import { el, toast, field, select, button, confirmBox, emptyState, setContent, fromHTML, fmtDate } from '../ui/ui.js';
import { sectionHead, card } from './shared.js';

const form = { players: '4', length: 'cztery-szesc', type: 'mieszana', difficulty: 'sredni', mood: 'mroczny', region: 'velen', customRegion: '' };
const expanded = new Set();
const ratingOpen = new Set();

const labelOf = (list, id) => list.find((x) => x.id === id)?.name || id;

function stars(n) {
  return n ? '★'.repeat(n) + '☆'.repeat(5 - n) : 'nieoceniony';
}

async function run(ctx, label, steps, fn) {
  return ctx.runTask(label, async (report, signal) => {
    for (let i = 0; i < steps.length; i++) {
      if (signal.aborted) throw new DOMException('Anulowano', 'AbortError');
      report(i, steps.length, `${steps[i]}…`);
      await nextFrame();
    }
    const result = fn();
    report(steps.length, steps.length, 'Scenariusz gotowy.');
    return result;
  });
}

const STEPS = ['Losowanie haczyka i konfliktu', 'Tworzenie NPC i przeciwników', 'Układanie aktów i testów', 'Zwroty akcji, zakończenia i nagrody'];

async function generateNew(ctx) {
  const errors = validateScenarioOptions(form);
  if (errors.length) { toast(errors.join(' '), 'error'); return; }
  const s = await run(ctx, 'Generowanie scenariusza', STEPS, () => generateScenario({ ...form, seed: newSeed(), players: Number(form.players), customRegion: form.region === 'inna' ? form.customRegion.trim() : '' }));
  if (s) {
    ctx.store.add('scenarios', s);
    expanded.add(s.id);
    toast('Scenariusz wygenerowany i zapisany w projekcie.', 'success');
    ctx.rerender();
  }
}

async function generateVariant(ctx, base, kind) {
  const label = kind === 'similar' ? 'Generowanie podobnego scenariusza' : 'Generowanie zupełnie innego scenariusza';
  const s = await run(ctx, label, STEPS, () => (kind === 'similar' ? generateSimilarScenario(base, newSeed()) : generateDifferentScenario(base, newSeed())));
  if (s) {
    ctx.store.add('scenarios', s);
    expanded.add(s.id);
    if (s.preferenceNotes?.length) toast(s.preferenceNotes.join(' '), 'info');
    toast('Nowy scenariusz zapisany w projekcie.', 'success');
    ctx.rerender();
  }
}

function ratingForm(s, ctx) {
  const current = s.ratings || { stars: 0, categories: {}, comment: '' };
  const starInputs = [1, 2, 3, 4, 5].map((n) => el('span', { className: 'star-option' },
    el('input', { type: 'radio', name: `stars-${s.id}`, id: `st-${s.id}-${n}`, value: n, checked: current.stars === n ? true : null }),
    el('label', { htmlFor: `st-${s.id}-${n}`, title: `${n} ${n === 1 ? 'gwiazdka' : 'gwiazdki'}` }, '★')));
  const catSelects = RATING_CATEGORIES.map((c) => field(c.name, select([1, 2, 3, 4, 5].map((v) => ({ value: v, label: String(v) })), current.categories?.[c.id] || 3, { id: `cat-${s.id}-${c.id}`, 'data-cat': c.id })));
  const comment = el('textarea', { id: `com-${s.id}`, rows: 2, maxlength: 600, placeholder: 'np. „Za dużo walki, więcej rozmów z NPC”' }, current.comment || '');
  return el('div', { className: 'rating-form' },
    el('h4', {}, 'Ocena scenariusza'),
    el('div', { className: 'stars-row', role: 'radiogroup', 'aria-label': 'Ocena w gwiazdkach' }, starInputs),
    el('div', { className: 'form-grid' }, catSelects),
    field('Komentarz', comment),
    el('div', { className: 'actions' }, button('Zapisz ocenę', () => {
      const checked = document.querySelector(`input[name="stars-${s.id}"]:checked`);
      if (!checked) { toast('Wybierz liczbę gwiazdek (1–5).', 'error'); return; }
      const categories = {};
      document.querySelectorAll(`select[id^="cat-${s.id}-"]`).forEach((sel) => { categories[sel.dataset.cat] = Number(sel.value); });
      ctx.store.patch('scenarios', s.id, { ratings: { stars: Number(checked.value), categories, comment: comment.value.trim(), ratedAt: new Date().toISOString() } });
      ratingOpen.delete(s.id);
      toast('Ocena zapisana. Kolejne propozycje uwzględnią tę ocenę.', 'success');
      ctx.rerender();
    }, 'gold')),
  );
}

function scenarioCard(s, ctx) {
  const isOpen = expanded.has(s.id);
  const head = el('div', { className: 'scn-head' },
    el('div', {},
      el('h3', {}, s.title),
      el('p', {}, s.summary),
      el('p', { className: 'tags' },
        el('span', { className: 'tag' }, s.params.lengthName), el('span', { className: 'tag' }, s.params.typeName),
        el('span', { className: 'tag' }, s.params.difficultyName), el('span', { className: 'tag' }, s.params.moodName),
        el('span', { className: 'tag' }, s.params.regionName), el('span', { className: 'tag' }, `Gracze: ${s.params.players}`)),
      el('p', { className: 'muted' }, `Ocena: ${stars(s.ratings?.stars)} · ${fmtDate(s.createdAt)}${s.similarTo ? ' · wariant podobny' : ''}${s.differentFrom ? ' · wariant inny' : ''}`)));
  const actions = el('div', { className: 'actions' },
    button(isOpen ? 'Zwiń scenariusz' : 'Pokaż scenariusz', () => { isOpen ? expanded.delete(s.id) : expanded.add(s.id); ctx.rerender(); }, 'ghost'),
    button(s.ratings ? 'Zmień ocenę' : 'Oceń scenariusz', () => { ratingOpen.has(s.id) ? ratingOpen.delete(s.id) : ratingOpen.add(s.id); expanded.add(s.id); ctx.rerender(); }, 'ghost'),
    button('GENERUJ PODOBNY SCENARIUSZ', () => generateVariant(ctx, s, 'similar'), 'gold'),
    button('GENERUJ ZUPEŁNIE INNY SCENARIUSZ', () => generateVariant(ctx, s, 'different'), 'ghost'),
    button('Dodaj NPC do projektu', () => addNpcs(ctx, s), 'ghost'),
    aiButton(ctx, 'Wzbogać scenariusz (AI)', () => scenarioExpansionPrompt(s), {
      title: 'Wzbogacenie scenariusza', applyLabel: 'Dodaj do notatek projektu',
      onApply: (text) => {
        const old = ctx.project.notes ? `${ctx.project.notes}\n\n` : '';
        ctx.store.setNotes(`${old}=== ${s.title} – wzbogacenie AI ===\n${text}`);
        toast('Dodano do notatek projektu.', 'success');
        ctx.rerender();
      },
    }),
    button('Mapa do scenariusza', () => makeMap(ctx, s), 'ghost'),
    button('Pobierz PDF', () => exportScenario(ctx, s), 'ghost'),
    button('Usuń', async () => {
      if (await confirmBox(`Usunąć scenariusz „${s.title}”?`)) { ctx.store.remove('scenarios', s.id); toast('Scenariusz usunięty.', 'success'); ctx.rerender(); }
    }, 'danger'));

  const body = [];
  if (isOpen) {
    body.push(fromHTML(scenarioSection(s)));
    if (s.preferenceNotes?.length) body.push(el('div', { className: 'box' }, el('h4', {}, 'Uwzględnione oceny'), el('ul', {}, s.preferenceNotes.map((n) => el('li', {}, n)))));
  }
  if (ratingOpen.has(s.id)) body.push(ratingForm(s, ctx));
  else if (s.ratings?.comment) body.push(el('p', { className: 'muted' }, `Twój komentarz: „${s.ratings.comment}”`));
  return card(head, actions, ...body);
}

function addNpcs(ctx, s) {
  const existing = new Set(ctx.data('npcs').filter((n) => n.scenarioId === s.id).map((n) => n.name));
  const fresh = (s.npcs || []).filter((n) => !existing.has(n.name));
  if (!fresh.length) return toast('Wszyscy NPC z tego scenariusza są już w projekcie.', 'info');
  fresh.forEach((n) => ctx.store.add('npcs', { ...n, id: `npc-${s.id}-${n.name}`.replace(/\s+/g, '-'), scenarioId: s.id, scenarioTitle: s.title, createdAt: new Date().toISOString() }));
  toast(`Dodano ${fresh.length} NPC do projektu.`, 'success');
  ctx.rerender();
}

function makeMap(ctx, s) {
  const opts = mapOptionsForScenario(s);
  const map = generateMap({ ...opts, size: 'srednia', detail: 2, style: 'pergamin', grid: true, names: true, pois: true, seed: opts.seed });
  ctx.store.add('maps', map);
  toast('Utworzono mapę powiązaną z tym scenariuszem.', 'success');
  ctx.navigate('mapy');
}

async function exportScenario(ctx, s) {
  const color = ctx.store.get().settings.printColor !== false;
  const project = { name: s.title, notes: '', data: { characters: [], maps: [], scenarios: [s], npcs: [], monsters: [], items: [] } };
  const html = adventureDocument(project, { color });
  try {
    await printHTML(html);
  } catch (err) {
    if (err.name !== 'AbortError') toast(err.message, 'error');
  }
}

function npcCard(ctx) {
  const npcs = ctx.data('npcs');
  if (!npcs.length) return null;
  return card(el('h3', {}, `NPC w projekcie (${npcs.length})`),
    el('ul', { className: 'plain' }, npcs.map((n) => el('li', {},
      el('b', {}, n.name), ` – ${n.role} (${n.attitude})${n.scenarioTitle ? `, ze scenariusza „${n.scenarioTitle}”` : ''} `,
      el('button', { type: 'button', className: 'link-btn', onclick: async () => {
        if (await confirmBox(`Usunąć NPC „${n.name}” z projektu?`)) { ctx.store.remove('npcs', n.id); toast('NPC usunięty.', 'success'); ctx.rerender(); }
      } }, 'usuń')))));
}

function profileCard(scenarios) {
  const p = buildPreferenceProfile(scenarios);
  if (!p.ratedCount) {
    return card(el('h3', {}, 'Profil preferencji'), el('p', { className: 'muted' }, 'Oceń scenariusze, a aplikacja zapamięta, jaki klimat, typ i trudność dobrze Ci służą. Najpierw wygeneruj scenariusz i oceń go.'));
  }
  const fmt = (list, dict) => list.slice(0, 3).map((x) => `${labelOf(dict, x.id)} (${x.score > 0 ? '+' : ''}${x.score})`).join(', ') || '–';
  return card(el('h3', {}, 'Profil preferencji'),
    el('p', {}, `Na podstawie ${p.ratedCount} ocenionych scenariuszy (wynik: suma ocen minus 3 gwiazdki):`),
    el('ul', { className: 'plain' },
      el('li', {}, el('b', {}, 'Klimaty: '), fmt(p.moods, MOODS)),
      el('li', {}, el('b', {}, 'Rodzaje przygód: '), fmt(p.types, ADVENTURE_TYPES)),
      el('li', {}, el('b', {}, 'Lokalizacje: '), fmt(p.regions, REGIONS)),
      el('li', {}, el('b', {}, 'Poziomy trudności: '), fmt(p.difficulties, DIFFICULTIES))));
}

export function renderScenarios(root, ctx) {
  const list = ctx.data('scenarios');
  const regionSel = select(REGIONS.map((r) => ({ value: r.id, label: r.name })), form.region, { id: 'region', onchange: (e) => { form.region = e.target.value; ctx.rerender(); } });
  const formCard = card(
    el('h3', {}, 'Parametry przygody'),
    el('div', { className: 'form-grid' },
      field('Liczba graczy (1–10)', select(PLAYER_COUNTS.map((n) => ({ value: n, label: String(n) })), form.players, { id: 'players', onchange: (e) => { form.players = e.target.value; } })),
      field('Długość przygody', select(LENGTHS.map((l) => ({ value: l.id, label: l.name })), form.length, { id: 'length', onchange: (e) => { form.length = e.target.value; } })),
      field('Rodzaj przygody', select(ADVENTURE_TYPES.map((t) => ({ value: t.id, label: t.name })), form.type, { id: 'type', onchange: (e) => { form.type = e.target.value; } })),
      field('Poziom trudności', select(DIFFICULTIES.map((d) => ({ value: d.id, label: d.name })), form.difficulty, { id: 'difficulty', onchange: (e) => { form.difficulty = e.target.value; } })),
      field('Klimat', select(MOODS.map((m) => ({ value: m.id, label: m.name })), form.mood, { id: 'mood', onchange: (e) => { form.mood = e.target.value; } })),
      field('Lokalizacja', regionSel),
      form.region === 'inna' ? field('Nazwa lokalizacji', el('input', { type: 'text', id: 'custom-region', maxlength: 60, value: form.customRegion, placeholder: 'np. Wyspy Zmierzchu', oninput: (e) => { form.customRegion = e.target.value; } })) : null,
    ),
    el('div', { className: 'actions' }, button('GENERUJ SCENARIUSZ', () => generateNew(ctx), 'primary', { id: 'generate-scenario' }),
      button('Stwórz mapę do ostatniego', () => { const last = list.at(-1); if (!last) return toast('Najpierw wygeneruj scenariusz.', 'warn'); makeMap(ctx, last); }, 'ghost')),
  );

  setContent(root,
    sectionHead('Generator scenariuszy', 'Scenariusze podzielone na akty, z 18 wymaganymi sekcjami, testami umiejętności, wyborami moralnymi i zakończeniami. Oceń je – kolejne propozycje uwzględnią Twój gust.'),
    formCard,
    profileCard(list),
    el('h3', { className: 'section-title' }, `Scenariusze w projekcie (${list.length})`),
    list.length ? el('div', { className: 'stack' }, list.slice().reverse().map((s) => scenarioCard(s, ctx))) : emptyState('Brak scenariuszy. Wygeneruj pierwszy powyżej.'),
    npcCard(ctx),
    ideasSection(ctx),
  );
  return undefined;
}

