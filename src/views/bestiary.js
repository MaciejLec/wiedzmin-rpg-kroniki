import { generateMonster, createCustomMonster, generateMonsterSVG, MONSTER_FORMS, FORMS } from '../lib/monsters.js';
import { MONSTERS_BASE, MONSTER_MODS } from '../data/items.js';
import { monsterBlock } from '../lib/print.js';
import { printHTML, nextFrame } from '../lib/browser-print.js';
import { newSeed } from '../lib/rng.js';
import { el, toast, field, select, button, confirmBox, emptyState, setContent } from '../ui/ui.js';
import { sectionHead, card, downloadSVG } from './shared.js';
import { aiImageButton, aiRunText } from './ai.js';
import { monsterGenerationPrompt, parseMonsterJson, monsterArtPrompt } from '../lib/ai-prompts.js';
import { aiButton } from './ai.js';
import { monsterDescriptionPrompt } from '../lib/ai-prompts.js';

const genForm = { base: 'losowy', mod: 'losowy' };
let aiHint = '';
const customForm = { name: '', danger: '3', habitat: '', behaviour: '', tactic: '', attacks: '', weaknesses: '', resistances: '', rewards: '', description: '', form: 'quadruped' };

function monsterCard(m, ctx) {
  const svg = generateMonsterSVG(m);
  const art = m.aiImage ? el('img', { src: m.aiImage, alt: `Ilustracja AI: ${m.name}`, className: 'monster-art' }) : svgNode(svg, 'monster-art');
  const inProject = ctx.data('monsters').some((x) => x.id === m.id);
  const node = card(
    el('div', { className: 'monster-head' },
      art,
      el('div', {},
        el('h3', {}, m.name, ' ', el('span', { className: 'badge' }, m.custom ? 'własny' : `zagrożenie ${m.danger}`)),
        el('p', {}, m.description),
        el('p', { className: 'tags' }, el('span', { className: 'tag' }, `Siedlisko: ${m.habitat}`), el('span', { className: 'tag' }, `Zagrożenie ${m.danger}/10`)),
      )),
    el('div', { className: 'stat-grid small' },
      el('div', { className: 'stat-box' }, el('b', {}, m.stats.punktyZycia), el('span', {}, 'Punkty życia')),
      el('div', { className: 'stat-box' }, el('b', {}, m.stats.obrona), el('span', {}, 'Obrona')),
      el('div', { className: 'stat-box' }, el('b', {}, m.stats.atak), el('span', {}, 'Atak')),
      el('div', { className: 'stat-box' }, el('b', {}, m.stats.percepcja), el('span', {}, 'Percepcja'))),
    el('div', { className: 'details-text' },
      el('p', {}, el('b', {}, 'Zachowanie: '), m.behaviour || '–'),
      el('p', {}, el('b', {}, 'Ataki: '), (m.attacks || []).join('; ') || '–'),
      el('p', {}, el('b', {}, 'Słabości: '), m.weaknesses || '–', ' · ', el('b', {}, 'Odporności: '), m.resistances || '–'),
      el('p', {}, el('b', {}, 'Taktyka walki: '), m.tactic),
      el('p', {}, el('b', {}, 'Nagrody: '), `${m.rewards.korony} koron, ${m.rewards.doswiadczenie} PD`, m.rewards.skladniki?.length ? `, ${m.rewards.skladniki.join(', ')}` : '')),
    el('div', { className: 'actions' },
      button('Pobierz ilustrację PNG', () => downloadSVG(svg, m.name, 3, '#14100d')),
      inProject ? aiImageButton(ctx, 'Ilustracja AI (Gemini/Cloudflare)', () => monsterArtPrompt(m), {
        title: 'Ilustracja bestii (AI)', applyLabel: 'Ustaw ilustrację',
        onApply: (dataUrl) => { ctx.store.patch('monsters', m.id, { aiImage: dataUrl }); toast('Ilustracja AI ustawiona.', 'success'); ctx.rerender(); },
      }) : null,
      m.aiImage && inProject ? button('Usuń ilustrację AI', () => { ctx.store.patch('monsters', m.id, { aiImage: null }); toast('Ilustracja usunięta.', 'success'); ctx.rerender(); }, 'ghost') : null,
      m.id && ctx.data('monsters').some((x) => x.id === m.id) ? aiButton(ctx, 'Opisz potwora (AI)', () => monsterDescriptionPrompt(m), {
        title: 'Opis potwora', applyLabel: 'Zastąp opis',
        onApply: (text) => { ctx.store.patch('monsters', m.id, { description: text }); toast('Opis zapisany.', 'success'); ctx.rerender(); },
      }) : null,
      button('Wydruk karty (PDF)', () => exportMonster(m, ctx), 'ghost'),
      button('Usuń', async () => {
        if (await confirmBox(`Usunąć potwora „${m.name}” z projektu?`)) { ctx.store.remove('monsters', m.id); toast('Potwór usunięty.', 'success'); ctx.rerender(); }
      }, 'danger')),
  );
  return node;
}

function svgNode(svg, className) {
  const node = el('div', { className, role: 'img', 'aria-label': 'Ilustracja potwora' });
  node.innerHTML = svg;
  return node;
}

async function exportMonster(m, ctx) {
  const color = ctx.store.get().settings.printColor !== false;
  const art = m.aiImage ? `<img src="${m.aiImage}" alt="">` : generateMonsterSVG(m);
  const html = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${m.name}</title><style>${PRINT_BASE}</style></head><body class="${color ? 'color' : 'bw'}"><div class="chapter">${monsterBlock(m, art)}</div></body></html>`;
  try { await printHTML(html); } catch (err) { if (err.name !== 'AbortError') toast(err.message, 'error'); }
}

const PRINT_BASE = `@page{size:A4;margin:15mm} body{font-family:Georgia,serif;font-size:10.5pt;color:#1c1410} .chapter{width:180mm} .box{border:1pt solid #b38a2e;padding:3mm} .thumb{width:50mm;height:50mm;border:1pt solid #7a1b14} .thumb svg,.thumb img{width:100%;height:100%} h3{color:#7a1b14;margin:0 0 2mm} p{margin:0 0 2mm}`;

/** Bestia z AI: tekst (JSON) zamieniany na potwora z projektu; ilustrację dodaje się osobnym przyciskiem. */
async function generateAiMonster(ctx) {
  const text = await aiRunText(ctx, 'Generowanie bestii (AI)', () => monsterGenerationPrompt({ hint: aiHint }));
  if (text == null) return;
  try {
    const monster = createCustomMonster(parseMonsterJson(text));
    ctx.store.add('monsters', monster);
    toast(`Dodano bestię: ${monster.name}. Możesz od razu wygenerować jej ilustrację AI.`, 'success');
    ctx.rerender();
  } catch (err) {
    toast(err.message || 'Nie udało się przygotować bestii.', 'error');
  }
}

async function generateMonsterAction(ctx) {
  const monster = await ctx.runTask('Generowanie potwora', async (report, signal) => {
    const steps = ['Losowanie gatunku', 'Modyfikator i statystyki', 'Ilustracja'];
    for (let i = 0; i < steps.length; i++) {
      if (signal.aborted) throw new DOMException('Anulowano', 'AbortError');
      report(i, steps.length, steps[i] + '…');
      await nextFrame();
    }
    const m = generateMonster({
      seed: newSeed(),
      baseId: genForm.base === 'losowy' ? undefined : genForm.base,
      mod: genForm.mod === 'losowy' ? undefined : genForm.mod,
    });
    report(steps.length, steps.length, `Gotowe: ${m.name}`);
    return m;
  });
  if (monster) {
    ctx.store.add('monsters', monster);
    toast(`Dodano potwora: ${monster.name}.`, 'success');
    ctx.rerender();
  }
}

function saveCustom(ctx) {
  try {
    const monster = createCustomMonster({ ...customForm, danger: Number(customForm.danger) });
    ctx.store.add('monsters', monster);
    Object.keys(customForm).forEach((k) => { customForm[k] = k === 'danger' ? '3' : k === 'form' ? 'quadruped' : ''; });
    toast('Własny potwór zapisany w projekcie.', 'success');
    ctx.rerender();
  } catch (err) {
    toast(err.message, 'error');
  }
}

export function renderBestiary(root, ctx) {
  const monsters = ctx.data('monsters');
  const baseSel = select([{ value: 'losowy', label: 'Losowy gatunek' }, ...MONSTERS_BASE.map((m) => ({ value: m.id, label: m.name }))], genForm.base, { id: 'mon-base', onchange: (e) => { genForm.base = e.target.value; } });
  const modSel = select([{ value: 'losowy', label: 'Losowy modyfikator' }, ...MONSTER_MODS.map((m) => ({ value: m.id, label: m.name }))], genForm.mod, { id: 'mon-mod', onchange: (e) => { genForm.mod = e.target.value; } });

  const bindText = (key, id, extra = {}) => el('input', { type: 'text', id, value: customForm[key], maxlength: 120, oninput: (e) => { customForm[key] = e.target.value; }, ...extra });
  const bindArea = (key, id, rows = 2) => el('textarea', { id, rows, maxlength: 800, oninput: (e) => { customForm[key] = e.target.value; } }, customForm[key]);
  const customCard = card(
    el('h3', {}, 'Stwórz własnego potwora'),
    el('div', { className: 'form-grid' },
      field('Nazwa', bindText('name', 'c-name')),
      field('Zagrożenie (1–10)', el('input', { type: 'number', id: 'c-danger', min: 1, max: 10, value: customForm.danger, oninput: (e) => { customForm.danger = e.target.value; } })),
      field('Forma', select(MONSTER_FORMS.map((f) => ({ value: f.id, label: f.name })), customForm.form, { id: 'c-form', onchange: (e) => { customForm.form = e.target.value; } })),
      field('Siedlisko', bindText('habitat', 'c-habitat')),
      field('Zachowanie', bindArea('behaviour', 'c-behaviour')),
      field('Taktyka walki', bindArea('tactic', 'c-tactic')),
      field('Ataki (po jednym w wierszu)', bindArea('attacks', 'c-attacks', 3)),
      field('Słabości', bindText('weaknesses', 'c-weak')),
      field('Odporności', bindText('resistances', 'c-res')),
      field('Składniki i nagrody (po jednym w wierszu)', bindArea('rewards', 'c-rewards', 2)),
      field('Opis', bindArea('description', 'c-desc', 2)),
    ),
    el('div', { className: 'actions' }, button('Zapisz własnego potwora', () => saveCustom(ctx), 'gold', { id: 'save-custom-monster' })),
  );

  const catalog = el('div', { className: 'catalog' }, MONSTERS_BASE.map((base) => {
    const preview = generateMonsterSVG({ ...base, seed: 7, form: FORMS[base.id] || 'quadruped' });
    return el('div', { className: 'catalog-item' },
      svgNode(preview, 'thumb-art'),
      el('b', {}, base.name),
      el('span', { className: 'muted' }, ` zagrożenie ${base.danger}`),
      el('p', { className: 'hint' }, base.habitat),
      button('Dodaj do projektu', () => {
        genForm.base = base.id;
        genForm.mod = 'zwykly';
        generateMonsterAction(ctx);
      }, 'ghost'));
  }));

  setContent(root,
    sectionHead('Bestiariusz', 'Potwory z folkloru Wiedźmina: generator, katalog i własne stworzenia. Każdy potwór ma ilustrację, statystyki, słabości, taktykę i nagrody.'),
    card(el('h3', {}, 'Generator potworów'),
      el('div', { className: 'form-grid' }, field('Gatunek', baseSel), field('Modyfikator', modSel)),
      el('div', { className: 'actions' }, button('GENERUJ POTWORA', () => generateMonsterAction(ctx), 'primary', { id: 'generate-monster' })),
      el('div', { className: 'ai-block' },
        field('Podpowiedź dla AI (opcjonalnie)', el('input', { type: 'text', id: 'mon-ai-hint', maxlength: 200, placeholder: 'np. wielki pająk w bagnach, który zwabia dzieci', value: aiHint, oninput: (e) => { aiHint = e.target.value; } })),
        el('div', { className: 'actions' }, button('Wygeneruj bestię (AI)', () => generateAiMonster(ctx), 'gold', { id: 'generate-monster-ai' })))),
    customCard,
    el('h3', { className: 'section-title' }, `Potwory w projekcie (${monsters.length})`),
    monsters.length ? el('div', { className: 'stack' }, monsters.slice().reverse().map((m) => monsterCard(m, ctx))) : emptyState('Brak potworów w projekcie. Wygeneruj albo stwórz własnego.'),
    el('h3', { className: 'section-title' }, 'Katalog gatunków'),
    el('p', { className: 'lead' }, 'Kliknij „Dodaj do projektu”, aby zapisać gatunek z modyfikatorem „Zwykły”.'),
    catalog,
  );
  return undefined;
}

