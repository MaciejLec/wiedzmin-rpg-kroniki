import { MAP_TYPES, MAP_SIZES, MAP_STYLES, MARKER_ICONS, generateMap, renderMapSVG, addMarker, removeMarker, renameLocations } from '../lib/maps.js';
import { mapDocument } from '../lib/print.js';
import { aiButton } from './ai.js';
import { locationNamesPrompt, parseNameList } from '../lib/ai-prompts.js';
import { printHTML, nextFrame } from '../lib/browser-print.js';
import { aiImageButton } from './ai.js';
import { mapArtPrompt } from '../lib/ai-prompts.js';
import { newSeed } from '../lib/rng.js';
import { el, toast, runTask, field, select, button, confirmBox, emptyState, modal, setContent, fmtDate } from '../ui/ui.js';
import { sectionHead, card, downloadSVG } from './shared.js';

const form = { type: 'swiat', size: 'srednia', detail: '2', style: 'pergamin', count: '', grid: true, names: true, pois: true, title: '' };
let selectedId = null;
let markMode = false;

const ICON_LABELS = { flag: 'Chorągiew', skull: 'Czaszka (niebezpieczeństwo)', star: 'Gwiazda (cel)', sword: 'Miecz (walka)', question: 'Znak zapytania', chest: 'Skrzynia' };

async function generate(ctx) {
  const count = form.count === '' ? undefined : Number(form.count);
  if (count !== undefined && (!Number.isInteger(count) || count < 2 || count > 14)) {
    toast('Liczba lokacji musi być liczbą całkowitą od 2 do 14 (lub pusta).', 'error');
    return;
  }
  const map = await ctx.runTask('Generowanie mapy', async (report, signal) => {
    const steps = ['Teren i wysokości', 'Rzeki i jeziora', 'Lokacje i nazwy', 'Drogi i symbole'];
    for (let i = 0; i < steps.length; i++) {
      if (signal.aborted) throw new DOMException('Anulowano', 'AbortError');
      report(i, steps.length, steps[i] + '…');
      await nextFrame();
    }
    const m = generateMap({
      seed: newSeed(), type: form.type, size: form.size, detail: Number(form.detail), style: form.style,
      grid: form.grid, names: form.names, pois: form.pois, locationCount: count,
      title: form.title.trim() || undefined,
    });
    report(steps.length, steps.length, 'Mapa gotowa.');
    return m;
  });
  if (map) {
    ctx.store.add('maps', map);
    selectedId = map.id;
    toast('Mapa wygenerowana i zapisana w projekcie.', 'success');
    ctx.rerender();
  }
}

function openMarkerDialog(ctx, map, x, y) {
  const label = el('input', { type: 'text', maxlength: 60, placeholder: 'np. Ślady krwi, Wejście do skarbca', id: 'marker-label' });
  const icon = select(MARKER_ICONS.map((i) => ({ value: i, label: ICON_LABELS[i] })), 'flag', { id: 'marker-icon' });
  modal({
    title: 'Nowy znacznik',
    content: el('div', { className: 'form-grid one' }, field('Opis znacznika', label), field('Ikona', icon)),
    buttons: [
      { label: 'Anuluj', value: null, kind: 'ghost' },
      { label: 'Dodaj znacznik', value: true, kind: 'primary', onClick: (close) => {
        const text = label.value.trim();
        if (!text) { toast('Wpisz opis znacznika.', 'error'); label.focus(); return; }
        close(true);
      } },
    ],
    onOpen: () => label.focus(),
  }).then((ok) => {
    if (!ok) return;
    const next = addMarker(map, { x: Math.round(x), y: Math.round(y), label: label.value.trim(), icon: icon.value });
    ctx.store.patch('maps', map.id, { markers: next.markers });
    toast('Dodano znacznik.', 'success');
    ctx.rerender();
  });
}

function mapEditor(map, ctx) {
  const stage = el('div', { className: 'map-stage', 'aria-label': 'Podgląd mapy. Gdy tryb znaczników jest włączony, kliknij mapę, by dodać znacznik.' });
  stage.innerHTML = renderMapSVG(map);
  const svgEl = stage.querySelector('svg');
  if (svgEl) {
    svgEl.setAttribute('class', 'map-svg');
    svgEl.addEventListener('click', (e) => {
      if (!markMode) return;
      const pt = svgEl.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(svgEl.getScreenCTM().inverse());
      openMarkerDialog(ctx, map, p.x, p.y);
    });
  }
  const style = MAP_STYLES.find((s) => s.id === map.style) || MAP_STYLES[0];

  const nameInputs = map.locations.map((loc, i) => el('label', { className: 'field-inline' }, `${i + 1}. ${loc.kind}`,
    el('input', { type: 'text', value: loc.name, maxlength: 60, 'data-loc': loc.id, 'aria-label': `Nazwa miejsca ${i + 1}` })));
  const saveNames = button('Zapisz nazwy miejsc', () => {
    const inputs = [...document.querySelectorAll('[data-loc]')];
    const locations = map.locations.map((loc) => {
      const input = inputs.find((n) => n.dataset.loc === loc.id);
      return { ...loc, name: (input?.value || loc.name).trim() || loc.name };
    });
    ctx.store.patch('maps', map.id, { locations });
    toast('Nazwy miejsc zapisane.', 'success');
    ctx.rerender();
  }, 'ghost');

  const titleInput = el('input', { type: 'text', value: map.title, maxlength: 90, id: 'map-title' });
  const markerList = map.markers.length
    ? el('ol', { className: 'plain-list' }, map.markers.map((m, i) => el('li', {}, `${i + 1}. ${m.label} `,
      el('button', { type: 'button', className: 'link-btn', onclick: async () => {
        if (await confirmBox(`Usunąć znacznik „${m.label}”?`)) {
          ctx.store.patch('maps', map.id, { markers: removeMarker(map, m.id).markers });
          toast('Znacznik usunięty.', 'success');
          ctx.rerender();
        }
      } }, 'usuń'))))
    : el('p', { className: 'muted' }, 'Brak znaczników. Włącz tryb znaczników i kliknij mapę.');

  const markBtn = el('button', { type: 'button', className: markMode ? 'btn btn-gold' : 'btn btn-ghost', 'aria-pressed': String(markMode), onclick: () => { markMode = !markMode; ctx.rerender(); } },
    markMode ? 'Tryb znaczników: włączony' : 'Tryb znaczników: wyłączony');

  return el('div', { className: 'editor' },
    el('div', { className: 'editor-head' },
      el('h3', {}, map.title),
      el('p', { className: 'muted' }, `${map.typeName} · ${map.sizeName} · ${style.name} · zapisano ${fmtDate(map.createdAt)}`)),
    stage,
    map.aiImage ? el('figure', { className: 'map-art' },
      el('img', { src: map.aiImage, alt: `Ilustracja AI mapy ${map.title}` }),
      el('figcaption', { className: 'actions' },
        button('Pobierz ilustrację PNG', () => { const a = document.createElement('a'); a.href = map.aiImage; a.download = `ilustracja-${map.title}.jpg`; a.click(); }, 'ghost'),
        button('Usuń ilustrację AI', () => { ctx.store.patch('maps', map.id, { aiImage: null }); toast('Ilustracja usunięta.', 'success'); ctx.rerender(); }, 'danger'))) : null,
    el('div', { className: 'actions' },
      markBtn,
      aiImageButton(ctx, 'Ilustracja mapy AI (Gemini)', () => mapArtPrompt(map), {
        title: 'Ilustracja mapy (AI)', applyLabel: 'Zapisz ilustrację',
        onApply: (dataUrl) => { ctx.store.patch('maps', map.id, { aiImage: dataUrl }); toast('Ilustracja zapisana przy mapie.', 'success'); ctx.rerender(); },
      }),
      button('Pobierz PDF', () => printHTML(mapDocument(map, renderMapSVG(map), { color: ctx.store.get().settings.printColor !== false })).catch((e) => e.name !== 'AbortError' && toast(e.message, 'error')), 'gold'),
      button('Pobierz PNG', () => downloadSVG(renderMapSVG(map), map.title, 2, style.paper), 'ghost'),
      map.locations.length ? aiButton(ctx, 'Wymyśl nazwy lokacji (AI)', () => locationNamesPrompt(map, map.locations.length), {
        title: 'Nazwy lokacji', applyLabel: 'Zastosuj nazwy',
        onApply: (text) => { ctx.store.patch('maps', map.id, renameLocations(map, parseNameList(text, map.locations.length))); toast('Nazwy zapisane.', 'success'); ctx.rerender(); },
      }) : null,
      button('Usuń mapę', async () => {
        if (await confirmBox(`Usunąć mapę „${map.title}”?`)) { ctx.store.remove('maps', map.id); selectedId = null; toast('Mapa usunięta.', 'success'); ctx.rerender(); }
      }, 'danger')),
    el('div', { className: 'two-col' },
      card(el('h4', {}, 'Tytuł i opcje wyświetlania'),
        field('Tytuł mapy', titleInput),
        el('div', { className: 'actions' }, button('Zapisz tytuł', () => {
          const t = titleInput.value.trim();
          if (!t) return toast('Tytuł nie może być pusty.', 'error');
          ctx.store.patch('maps', map.id, { title: t });
          toast('Tytuł zapisany.', 'success');
          ctx.rerender();
        }, 'ghost')),
        el('div', { className: 'checks' },
          checkbox('Siatka RPG', map.grid, (v) => { ctx.store.patch('maps', map.id, { grid: v }); ctx.rerender(); }),
          checkbox('Nazwy miejsc', map.showNames, (v) => { ctx.store.patch('maps', map.id, { showNames: v }); ctx.rerender(); }),
          checkbox('Punkty zainteresowania', map.showPois, (v) => { ctx.store.patch('maps', map.id, { showPois: v }); ctx.rerender(); })),
          ),
      card(el('h4', {}, 'Nazwy miejsc'), ...nameInputs, saveNames),
    ),
    card(el('h4', {}, 'Znaczniki gracza'), markerList,
      el('p', { className: 'hint' }, `Dostępne ikony: ${MARKER_ICONS.map((i) => ICON_LABELS[i]).join(', ')}.`)),
    card(el('h4', {}, 'Punkty zainteresowania'),
      map.pois.length ? el('ul', { className: 'plain' }, map.pois.map((p) => el('li', {}, p.label))) : el('p', { className: 'muted' }, 'Wyłączone w tej mapie.')),
  );
}

function checkbox(label, checked, onChange) {
  const input = el('input', { type: 'checkbox', checked: checked ? true : null, onchange: (e) => onChange(e.target.checked) });
  return el('label', { className: 'check' }, input, ' ', label);
}

export function renderMaps(root, ctx) {
  const maps = ctx.data('maps');
  const selected = maps.find((m) => m.id === selectedId) || maps.at(-1);
  if (selected) selectedId = selected.id;

  const typeSel = select(MAP_TYPES.map((t) => ({ value: t.id, label: t.name })), form.type, { id: 'map-type', onchange: (e) => { form.type = e.target.value; } });
  const sizeSel = select(MAP_SIZES.map((s) => ({ value: s.id, label: s.name })), form.size, { id: 'map-size', onchange: (e) => { form.size = e.target.value; } });
  const detailSel = select([{ value: '1', label: '1 – podstawowa' }, { value: '2', label: '2 – standardowa' }, { value: '3', label: '3 – bardzo szczegółowa' }], form.detail, { id: 'map-detail', onchange: (e) => { form.detail = e.target.value; } });
  const styleSel = select(MAP_STYLES.map((s) => ({ value: s.id, label: s.name })), form.style, { id: 'map-style', onchange: (e) => { form.style = e.target.value; } });
  const countInput = el('input', { type: 'number', id: 'map-count', min: 2, max: 14, placeholder: 'domyślnie wg wielkości', value: form.count, oninput: (e) => { form.count = e.target.value; } });
  const titleInput = el('input', { type: 'text', id: 'map-new-title', maxlength: 90, placeholder: 'np. Pogranicze Velen', value: form.title, oninput: (e) => { form.title = e.target.value; } });

  const formCard = card(
    el('h3', {}, 'Parametry mapy'),
    el('div', { className: 'form-grid' },
      field('Typ mapy', typeSel),
      field('Wielkość mapy', sizeSel),
      field('Stopień szczegółowości', detailSel),
      field('Styl graficzny', styleSel),
      field('Liczba lokacji', countInput, 'Zostaw puste, aby dobrać automatycznie.'),
      field('Tytuł (opcjonalnie)', titleInput),
    ),
    el('div', { className: 'checks' },
      checkbox2('Obecność siatki RPG', 'grid'), checkbox2('Nazwy miejsc', 'names'), checkbox2('Punkty zainteresowania', 'pois')),
    el('div', { className: 'actions' }, button('GENERUJ MAPĘ', () => generate(ctx), 'primary', { id: 'generate-map' })),
  );

  const list = maps.length
    ? el('ul', { className: 'map-list', 'aria-label': 'Mapy w projekcie' }, maps.slice().reverse().map((m) => el('li', {},
      el('button', { type: 'button', className: m.id === selected?.id ? 'map-pick active' : 'map-pick', onclick: () => { selectedId = m.id; ctx.rerender(); }, 'aria-current': m.id === selected?.id ? 'true' : null },
        el('b', {}, m.title), el('span', { className: 'muted' }, ` ${m.typeName}`)))))
    : null;

  setContent(root,
    sectionHead('Generator map', 'Mapy fantasy w 12 typach i 5 stylach. Możesz dodawać znaczniki, edytować nazwy miejsc i eksportować mapę do PDF lub PNG.'),
    formCard,
    el('div', { className: 'two-col map-layout' },
      el('div', {}, el('h3', { className: 'section-title' }, `Mapy w projekcie (${maps.length})`), list ?? emptyState('Nie ma jeszcze map. Wygeneruj pierwszą powyżej.')),
      selected ? mapEditor(selected, ctx) : el('div', {}, emptyState('Wybierz mapę z listy lub wygeneruj nową.'))),
  );
}

function checkbox2(label, key) {
  return el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: form[key] ? true : null, onchange: (e) => { form[key] = e.target.checked; } }), ' ', label);
}

