import { generateCharacter, validateCharacterOptions, findRace } from '../lib/characters.js';
import { PORTRAIT_STYLES, CUSTOM_STYLE_ID, interpretCustomStyle } from '../lib/portrait.js';
import { RACES, PROFESSIONS, EXPERIENCE_LEVELS, ALIGNMENTS, STAT_KEYS, STAT_NAMES } from '../data/characters.js';
import { characterCardsDocument } from '../lib/print.js';
import { printHTML, readImageFile, nextFrame } from '../lib/browser-print.js';
import { aiImageButton } from './ai.js';
import { characterPortraitPrompt } from '../lib/ai-prompts.js';
import { newSeed, createRng } from '../lib/rng.js';
import { el, toast, field, select, button, confirmBox, emptyState, fmtDate, setContent } from '../ui/ui.js';
import { aiButton } from './ai.js';
import { characterBackstoryPrompt } from '../lib/ai-prompts.js';
import { sectionHead, card, portraitNode, portraitSVG, downloadSVG } from './shared.js';

const form = { count: 1, race: 'losowa', profession: 'losowa', experience: 'poczatkujacy', alignment: 'losowy', style: 'szkic', customStyle: '' };
const openIds = new Set();

function statBox(stats) {
  return el('div', { className: 'stat-grid' }, STAT_KEYS.map((k) => el('div', { className: 'stat-box' }, el('b', {}, stats[k]), el('span', {}, STAT_NAMES[k]))));
}

function styleOptions() {
  return [
    ...PORTRAIT_STYLES.map((s) => ({ value: s.id, label: s.name })),
    { value: CUSTOM_STYLE_ID, label: 'Styl własny (opis)' },
  ];
}

function characterCard(c, ctx) {
  const node = card(el('div', { className: 'char-head' }, portraitNode(c), el('div', { className: 'char-meta' },
    el('h3', {}, c.name?.full),
    el('p', { className: 'tags' },
      el('span', { className: 'tag' }, c.race?.name), el('span', { className: 'tag' }, c.profession?.name),
      el('span', { className: 'tag' }, c.experience?.name), el('span', { className: 'tag' }, c.alignment?.name)),
    el('p', {}, `Wiek ${c.age} · ${c.origin?.name} (${c.origin?.city})`),
    el('p', { className: 'muted' }, `Zapisano: ${fmtDate(c.createdAt)}`),
    el('p', {}, el('b', {}, 'PŻ: '), `${c.hp.current} / ${c.hp.max}`),
    el('p', {}, el('b', {}, 'Pieniądze: '), `${c.equipment.money} koron`),
  )));

  const details = el('div', { className: 'details', hidden: !openIds.has(c.id) },
    statBox(c.stats),
    el('div', { className: 'two-col' },
      el('div', {}, el('h4', {}, 'Dane podstawowe'),
        el('ul', { className: 'plain' },
          el('li', {}, el('b', {}, 'Wygląd: '), `${c.appearance.height}, ${c.appearance.build}, włosy: ${c.appearance.hair}, oczy: ${c.appearance.eyes}`),
          el('li', {}, el('b', {}, 'Ubiór: '), c.appearance.clothing),
          el('li', {}, el('b', {}, 'Znak szczególny: '), c.appearance.mark),
          el('li', {}, el('b', {}, 'Charakter: '), c.personality.join(', ')),
          el('li', {}, el('b', {}, 'Motywacja: '), c.motivation),
          el('li', {}, el('b', {}, 'Sekret: '), c.secret),
          el('li', {}, el('b', {}, 'Słabość: '), c.weakness)),
        el('h4', {}, 'Historia'), el('p', {}, c.backstory)),
      el('div', {},
        el('h4', {}, 'Umiejętności'),
        el('ul', { className: 'plain' }, c.skills.map((s) => el('li', {}, `${s.name} – poziom ${s.level}`))),
        el('h4', {}, 'Zdolności specjalne'), el('ul', { className: 'plain' }, c.specials.map((s) => el('li', {}, s))),
        el('h4', {}, 'Ekwipunek'),
        el('ul', { className: 'plain' },
          el('li', {}, el('b', {}, 'Broń: '), c.equipment.weapons.join(', ')),
          el('li', {}, el('b', {}, 'Pancerz: '), c.equipment.armor),
          el('li', {}, el('b', {}, 'Przedmioty: '), c.equipment.items.join(', ')),
          el('li', {}, el('b', {}, 'Mikstury: '), c.equipment.potions.join(', '))))),
    el('label', { className: 'field-inline' }, 'Notatki',
      el('textarea', { rows: 3, onblur: (e) => { ctx.store.patch('characters', c.id, { notes: e.target.value }); }, placeholder: 'Notatki Mistrza Gry o postaci…' }, c.notes || '')),
    el('div', { className: 'row-wrap' },
      el('label', { className: 'field-inline' }, 'Punkty życia',
        el('input', { type: 'number', min: 0, max: c.hp.max, value: c.hp.current, onchange: (e) => {
          const v = Math.max(0, Math.min(c.hp.max, Number(e.target.value) || 0));
          ctx.store.patch('characters', c.id, { hp: { ...c.hp, current: v } });
          toast(`Punkty życia: ${v} / ${c.hp.max}`, 'success');
        } }))),
  );

  const styleSelect = select(styleOptions(), c.portraitStyle || 'szkic', { 'aria-label': 'Styl ilustracji', onchange: (e) => {
    const style = e.target.value;
    if (style === CUSTOM_STYLE_ID) {
      const text = window.prompt('Opisz styl ilustracji (np. „mroczny akwarelowy, zielone tony”):', c.portraitCustomText || '');
      if (text === null) return;
      ctx.store.patch('characters', c.id, { portraitStyle: style, portraitCustomText: text, portraitCustom: null });
    } else {
      ctx.store.patch('characters', c.id, { portraitStyle: style, portraitCustom: null });
    }
    toast('Zmieniono styl ilustracji.', 'success');
    ctx.rerender();
  } });

  const fileInput = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file);
      ctx.store.patch('characters', c.id, { portraitCustom: dataUrl });
      toast('Własny portret został zapisany.', 'success');
      ctx.rerender();
    } catch (err) {
      toast(err.message, 'error');
    }
  } });

  const svgNow = () => portraitSVG(c);
  const actions = el('div', { className: 'actions' },
    button(openIds.has(c.id) ? 'Zwiń szczegóły' : 'Pokaż szczegóły', () => { openIds.has(c.id) ? openIds.delete(c.id) : openIds.add(c.id); ctx.rerender(); }, 'ghost'),
    button('Nowa ilustracja (ta sama postać)', () => {
      // Zachowujemy postać – zmieniamy tylko seed portretu.
      const seed = newSeed();
      ctx.store.patch('characters', c.id, { portraitSeed: seed, portraitCustom: null });
      toast('Wygenerowano nową ilustrację.', 'success');
      ctx.rerender();
    }, 'gold'),
    button('Wgraj własny portret', () => fileInput.click(), 'ghost'),
    fileInput,
    c.portraitCustom ? button('Przywróć ilustrację generowaną', () => { ctx.store.patch('characters', c.id, { portraitCustom: null }); ctx.rerender(); }, 'ghost') : null,
    aiButton(ctx, 'Rozwiń historię (AI)', () => characterBackstoryPrompt(c), {
      title: 'Rozwinięta historia postaci', applyLabel: 'Zastąp historię',
      onApply: (text) => { ctx.store.patch('characters', c.id, { backstory: text }); toast('Historia zapisana.', 'success'); ctx.rerender(); },
    }),
    aiImageButton(ctx, 'Ilustracja AI (Gemini)', () => characterPortraitPrompt(c), {
      title: 'Ilustracja postaci (AI)', applyLabel: 'Ustaw jako portret',
      onApply: (dataUrl) => { ctx.store.patch('characters', c.id, { portraitCustom: dataUrl }); toast('Ilustracja AI ustawiona.', 'success'); ctx.rerender(); },
    }),
    button('Pobierz PNG', () => downloadSVG(svgNow(), `portret-${c.name.full}`, 3)),
    button('Karta PDF (jedna strona)', () => exportCards([c], ctx, 'jedna')),
    button('Karta PDF (rozbudowana)', () => exportCards([c], ctx, 'rozbudowana')),
    button('Usuń', async () => {
      if (await confirmBox(`Usunąć postać „${c.name.full}” z projektu?`)) { ctx.store.remove('characters', c.id); toast('Postać usunięta.', 'success'); ctx.rerender(); }
    }, 'danger'),
  );

  node.append(el('div', { className: 'style-row' }, el('label', { className: 'field-inline' }, 'Styl ilustracji ', styleSelect)), actions, details);
  return node;
}

async function exportCards(list, ctx, mode) {
  const color = ctx.store.get().settings.printColor !== false;
  const portraits = Object.fromEntries(list.map((c) => [c.id, c.portraitCustom ? `<img src="${c.portraitCustom}" alt="">` : portraitSVG(c)]));
  try {
    await printHTML(characterCardsDocument(list, portraits, { mode, color }));
  } catch (err) {
    if (err.name !== 'AbortError') toast(err.message, 'error');
  }
}

/** Każda postać jako osobny plik PDF (jedno okno druku na postać; nazwa pliku = nazwa postaci). */
async function exportCardsSeparately(list, ctx, mode) {
  const color = ctx.store.get().settings.printColor !== false;
  await ctx.runTask(`Karty PDF – ${list.length} ${list.length === 1 ? 'plik' : 'plików'}`, async (report, signal) => {
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      report(i, list.length, `Karta ${i + 1} z ${list.length}: ${c.name.full} – zapisz plik PDF w oknie druku`);
      const svg = c.portraitCustom ? `<img src="${c.portraitCustom}" alt="">` : portraitSVG(c);
      await printHTML(characterCardsDocument([c], { [c.id]: svg }, { mode, color }), { signal });
    }
    report(list.length, list.length, 'Gotowe.');
  });
}

async function generate(ctx) {
  const opts = { ...form, count: Number(form.count) };
  const errors = validateCharacterOptions(opts);
  if (form.style === CUSTOM_STYLE_ID && !form.customStyle.trim()) errors.push('Dla stylu własnego opisz go w polu poniżej.');
  if (errors.length) { toast(errors.join(' '), 'error'); return; }
  const created = await ctx.runTask(`Generowanie postaci (${opts.count})`, async (report, signal) => {
    const list = [];
    const rng = createRng(newSeed());
    for (let i = 0; i < opts.count; i++) {
      if (signal.aborted) throw new DOMException('Anulowano', 'AbortError');
      await nextFrame();
      const c = generateCharacter({ race: opts.race, profession: opts.profession, experience: opts.experience, alignment: opts.alignment, seed: rng.int(1, 2 ** 31 - 1) });
      c.portraitStyle = form.style;
      c.portraitCustomText = form.style === CUSTOM_STYLE_ID ? form.customStyle.trim() : '';
      list.push(c);
      report(i + 1, opts.count, `Postać ${i + 1} z ${opts.count}: ${c.name.full} (${findRace(c.race.id).name}, ${c.profession.name})`);
    }
    return list;
  });
  if (created) {
    created.forEach((c) => ctx.store.add('characters', c));
    toast(`Wygenerowano ${created.length} ${created.length === 1 ? 'postać' : 'postacie'}. Zapisano w projekcie.`, 'success');
    ctx.rerender();
  }
}

export function renderCharacters(root, ctx) {
  const list = ctx.data('characters');
  const numberInput = el('input', { type: 'number', id: 'count', min: 1, max: 12, step: 1, value: form.count, oninput: (e) => { form.count = e.target.value; } });
  const raceSel = select([{ value: 'losowa', label: 'Losowa' }, ...RACES.map((r) => ({ value: r.id, label: r.name }))], form.race, { id: 'race', onchange: (e) => { form.race = e.target.value; } });
  const profSel = select([{ value: 'losowa', label: 'Losowa' }, ...PROFESSIONS.map((p) => ({ value: p.id, label: p.name }))], form.profession, { id: 'profession', onchange: (e) => { form.profession = e.target.value; } });
  const expSel = select(EXPERIENCE_LEVELS.map((e) => ({ value: e.id, label: e.name })), form.experience, { id: 'experience', onchange: (e) => { form.experience = e.target.value; } });
  const alignSel = select(ALIGNMENTS.map((a) => ({ value: a.id, label: a.name })), form.alignment, { id: 'alignment', onchange: (e) => { form.alignment = e.target.value; } });
  const styleSel = select(styleOptions(), form.style, { id: 'style', onchange: (e) => { form.style = e.target.value; ctx.rerender(); } });
  const customInput = el('textarea', { id: 'custom-style', rows: 2, placeholder: 'np. „mroczne akwarelowe, zielone tony, mgła”', oninput: (e) => { form.customStyle = e.target.value; } }, form.customStyle);
  const progressHint = el('p', { className: 'hint' }, 'Generator działa w przeglądarce: pasek postępu pokazuje przebieg, a „Anuluj” przerywa całą partię.');

  const formCard = card(
    el('h3', {}, 'Parametry postaci'),
    el('div', { className: 'form-grid' },
      field('Liczba postaci (1–12)', numberInput),
      field('Rasa', raceSel, RACES.find((r) => r.id === form.race)?.note || 'Wybierz rasę lub losową.'),
      field('Profesja', profSel),
      field('Poziom doświadczenia', expSel),
      field('Charakter', alignSel),
      field('Styl ilustracji', styleSel),
      form.style === CUSTOM_STYLE_ID ? field('Opis stylu własnego', customInput, `Rozpoznane elementy: ${describeCustom(form.customStyle)}`) : null,
    ),
    el('div', { className: 'actions' },
      button('GENERUJ POSTACIE', () => generate(ctx), 'primary', { id: 'generate-characters' }),
      button('Eksportuj wszystkie karty (jedno PDF)', () => {
        if (!list.length) return toast('Brak postaci w projekcie.', 'warn');
        exportCards(list, ctx, 'jedna');
      }, 'gold'),
      button('Karty rozbudowane – osobny PDF dla każdej postaci', () => {
        if (!list.length) return toast('Brak postaci w projekcie.', 'warn');
        exportCardsSeparately(list, ctx, 'rozbudowana');
      }, 'ghost', { id: 'export-extended-separate' }),
    ),
    progressHint,
  );

  const listNode = list.length
    ? el('div', { className: 'stack', id: 'character-list' }, list.slice().reverse().map((c) => characterCard(c, ctx)))
    : emptyState('Jeszcze nie ma żadnych postaci. Ustaw parametry powyżej i kliknij „GENERUJ POSTACIE”.');

  setContent(root,
    sectionHead('Generator postaci', `Wygeneruj od 1 do 12 postaci z indywidualnym portretem, statystykami, historią i ekwipunkiem. Zapisane postacie: ${list.length}.`),
    formCard,
    el('h3', { className: 'section-title' }, 'Postacie w projekcie'),
    listNode,
  );
  return undefined;
}

function describeCustom(text) {
  const { base, accent } = interpretCustomStyle(text || '');
  const style = PORTRAIT_STYLES.find((s) => s.id === base)?.name || 'Olej';
  return `styl bazowy: ${style}${accent ? ', akcent kolorystyczny' : ''}`;
}
