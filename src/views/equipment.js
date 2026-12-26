import { generateItem, generateItemSVG } from '../lib/items.js';
import { ITEM_CATEGORIES, RARITIES } from '../data/items.js';
import { newSeed, createRng } from '../lib/rng.js';
import { nextFrame } from '../lib/browser-print.js';
import { el, toast, field, select, button, confirmBox, emptyState, setContent } from '../ui/ui.js';
import { sectionHead, card, downloadSVG } from './shared.js';

const form = { category: 'miecz', rarity: 'losowa', count: '3' };

function itemCard(it, ctx) {
  const svg = generateItemSVG(it);
  const art = el('div', { className: 'item-art', role: 'img', 'aria-label': `Ikona: ${it.name}` });
  art.innerHTML = svg;
  return card(
    el('div', { className: 'item-head' }, art,
      el('div', {},
        el('h3', { style: { color: it.rarityColor } }, it.name),
        el('p', { className: 'tags' }, el('span', { className: 'tag' }, it.categoryName), el('span', { className: 'tag', style: { borderColor: it.rarityColor, color: it.rarityColor } }, it.rarityName)),
        el('p', {}, it.description),
        it.damage ? el('p', {}, el('b', {}, 'Obrażenia: '), it.damage, ' · ', el('b', {}, 'Umiejętność: '), it.skill) : null,
        it.properties?.length ? el('ul', { className: 'plain' }, it.properties.map((p) => el('li', {}, p))) : null,
        el('p', {}, el('b', {}, 'Wartość: '), `${it.value} koron`))),
    el('div', { className: 'actions' },
      button('Pobierz ikonę PNG', () => downloadSVG(svg, it.name, 3, '#14100d')),
      button('Usuń', async () => {
        if (await confirmBox(`Usunąć „${it.name}” z ekwipunku?`)) { ctx.store.remove('items', it.id); toast('Przedmiot usunięty.', 'success'); ctx.rerender(); }
      }, 'danger')),
  );
}

async function generate(ctx) {
  const count = Number(form.count);
  if (!Number.isInteger(count) || count < 1 || count > 20) { toast('Liczba przedmiotów: od 1 do 20.', 'error'); return; }
  const items = await ctx.runTask(`Generowanie ekwipunku (${count})`, async (report, signal) => {
    const rng = createRng(newSeed());
    const list = [];
    for (let i = 0; i < count; i++) {
      if (signal.aborted) throw new DOMException('Anulowano', 'AbortError');
      await nextFrame();
      list.push(generateItem({
        seed: rng.int(1, 2 ** 31 - 1),
        category: form.category,
        rarity: form.rarity === 'losowa' ? undefined : form.rarity,
      }));
      report(i + 1, count, `Przedmiot ${i + 1} z ${count}`);
    }
    return list;
  });
  if (items) {
    items.forEach((it) => ctx.store.add('items', it));
    toast(`Wygenerowano ${items.length} przedmiotów.`, 'success');
    ctx.rerender();
  }
}

export function renderEquipment(root, ctx) {
  const items = ctx.data('items');
  const catSel = select(ITEM_CATEGORIES.map((c) => ({ value: c.id, label: c.name })), form.category, { id: 'item-category', onchange: (e) => { form.category = e.target.value; } });
  const rarSel = select([{ value: 'losowa', label: 'Losowa (wg rzadkości)' }, ...RARITIES.map((r) => ({ value: r.id, label: r.name }))], form.rarity, { id: 'item-rarity', onchange: (e) => { form.rarity = e.target.value; } });
  const countInput = el('input', { type: 'number', id: 'item-count', min: 1, max: 20, value: form.count, oninput: (e) => { form.count = e.target.value; } });

  setContent(root,
    sectionHead('Generator ekwipunku', 'Miecze, topory, kusze, pancerze, mikstury, eliksiry, artefakty i przedmioty magiczne. Każdy ma nazwę, opis, rzadkość, właściwości, wartość i ikonę.'),
    card(el('h3', {}, 'Parametry przedmiotu'),
      el('div', { className: 'form-grid' },
        field('Kategoria', catSel),
        field('Rzadkość', rarSel),
        field('Liczba (1–20)', countInput)),
      el('div', { className: 'actions' }, button('GENERUJ PRZEDMIOTY', () => generate(ctx), 'primary', { id: 'generate-items' }))),
    el('h3', { className: 'section-title' }, `Ekwipunek projektu (${items.length})`),
    items.length ? el('div', { className: 'stack' }, items.slice().reverse().map((it) => itemCard(it, ctx))) : emptyState('Brak przedmiotów. Wygeneruj pierwszą partię powyżej.'),
  );
  return undefined;
}
