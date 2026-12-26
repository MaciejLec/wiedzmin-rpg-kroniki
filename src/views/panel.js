import { adventureDocument } from '../lib/print.js';
import { printHTML, nextFrame } from '../lib/browser-print.js';
import { el, button, setContent, toast } from '../ui/ui.js';
import { sectionHead, card, buildMedia } from './shared.js';

/** Składa i drukuje (zapis PDF) kompletny podręcznik przygody aktywnego projektu. */
export async function exportAdventure(ctx) {
  const project = ctx.store.active();
  const color = ctx.store.get().settings.printColor !== false;
  const total = Object.values(project.data).reduce((a, list) => a + list.length, 0);
  if (!total) {
    toast('Projekt jest pusty. Wygeneruj najpierw scenariusz, postacie lub mapy.', 'warn');
    return;
  }
  const html = await ctx.runTask('Składanie kompletnej przygody', async (report, signal) => {
    const check = () => { if (signal.aborted) throw new DOMException('Anulowano', 'AbortError'); };
    report(1, 4, 'Rysowanie map i portretów…');
    await nextFrame(); check();
    const media = buildMedia(project, color);
    report(2, 4, 'Układanie rozdziałów i spisu treści…');
    await nextFrame(); check();
    const doc = adventureDocument(project, media);
    report(3, 4, 'Gotowe – otwieranie okna druku…');
    return doc;
  });
  if (!html) return;
  try {
    await printHTML(html);
    toast('Otwarto okno druku. Wybierz „Zapisz jako PDF”.', 'success');
  } catch (err) {
    if (err.name !== 'AbortError') toast(err.message, 'error');
  }
}

export function renderPanel(root, ctx) {
  const project = ctx.project;
  const counts = [
    ['Postacie', project.data.characters.length, 'postacie', '🧙'],
    ['Mapy', project.data.maps.length, 'mapy', '🗺'],
    ['Scenariusze', project.data.scenarios.length, 'scenariusze', '📜'],
    ['NPC', project.data.npcs.length, 'scenariusze', '🎭'],
    ['Potwory', project.data.monsters.length, 'bestiariusz', '🐺'],
    ['Przedmioty', project.data.items.length, 'ekwipunek', '⚔'],
  ];
  const lastScenario = project.data.scenarios.at(-1);

  setContent(root,
    sectionHead('Panel główny', `Witaj, Mistrzu Gry. Aktywna przygoda: „${project.name}”.`),
    el('div', { className: 'hero card' },
      el('div', { className: 'hero-text' },
        el('h3', {}, 'Przygotuj kompletną przygodę'),
        el('p', {}, 'Wygeneruj scenariusz, postacie, mapy i potwory, a potem pobierz jeden podręcznik PDF w formacie A4 – z okładką, spisem treści i numeracją stron.'),
        el('div', { className: 'actions' },
          button('GENERUJ SCENARIUSZ', () => ctx.navigate('scenariusze'), 'primary'),
          button('POBIERZ KOMPLETNĄ PRZYGODĘ', () => exportAdventure(ctx), 'gold', { id: 'export-adventure' }))),
      el('div', { className: 'hero-sigil', 'aria-hidden': 'true' }, '⚔')),
    el('div', { className: 'counter-grid' }, counts.map(([label, n, route, icon]) => el('button', {
      type: 'button', className: 'counter', onclick: () => ctx.navigate(route),
      'aria-label': `${label}: ${n}, przejdź`,
    }, el('span', { className: 'counter-icon', 'aria-hidden': 'true' }, icon), el('b', {}, n), el('span', {}, label)))),
    el('div', { className: 'two-col' },
      card(el('h3', {}, 'Ostatni scenariusz'),
        lastScenario
          ? el('div', {}, el('p', {}, el('b', {}, lastScenario.title)), el('p', { className: 'muted' }, lastScenario.summary), button('Otwórz w generatorze', () => ctx.navigate('scenariusze'), 'ghost'))
          : el('p', { className: 'muted' }, 'Nie wygenerowano jeszcze żadnego scenariusza.')),
      card(el('h3', {}, 'Jak to działa'),
        el('ol', { className: 'steps' },
          el('li', {}, 'Wybierz parametry w generatorze i kliknij przycisk generowania.'),
          el('li', {}, 'Wyniki zapisują się automatycznie w aktywnym projekcie.'),
          el('li', {}, 'Oceń scenariusz – kolejne propozycje będą lepiej dopasowane.'),
          el('li', {}, 'Pobierz PDF: karty, mapy lub całą przygodę.'))),
    ),
  );
  return undefined;
}
