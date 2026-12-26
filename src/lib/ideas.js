// Generator pomysłów dla Mistrza Gry: zwroty akcji, haczyki, miejsca, wydarzenia, NPC, zestawy do sesji.
import { createRng, fill, newSeed } from './rng.js';
import { REGIONS, ADVENTURE_TYPES, HOOKS, TWISTS, EVENTS, NPC_ROLES, NPC_NAMES, ARTIFACTS, VICTIMS, CLIENTS } from '../data/scenarios.js';
import {
  IDEA_KINDS, PLACE_KINDS, PLACE_NAME_PARTS, PLACE_DETAILS, LEGEND_TEMPLATES, SCENE_OPENINGS, CONFLICTS,
  ENDINGS_IDEAS, NPC_SPEECH, NPC_MOTIVES, NPC_SECRETS,
} from '../data/ideas.js';

export const IDEA_MODES = [
  { id: 'zwrot', name: 'Zwroty akcji' },
  { id: 'haczyk', name: 'Haczyki' },
  { id: 'miejsce', name: 'Miejsca i legendy' },
  { id: 'wydarzenie', name: 'Wydarzenia' },
  { id: 'npc', name: 'NPC z osobowością' },
  { id: 'inspiracja', name: 'Zestawy do sesji' },
];

export const kindName = (id) => IDEA_KINDS.find((k) => k.id === id)?.name || id;

function regionOf(id) {
  return REGIONS.find((r) => r.id === id) || REGIONS[0];
}

function variables(rng, region) {
  return {
    miasto: rng.pick(region.cities),
    potwor: rng.pick(region.monsters),
    przedmiot: rng.pick(ARTIFACTS),
    frakcja: rng.pick(region.factions),
    ofiara: rng.pick(VICTIMS),
    zleceniodawca: rng.pick(CLIENTS),
    npc: rng.pick(NPC_NAMES),
    lokacja: rng.pick(region.places),
    miejsce: rng.pick(region.places),
  };
}

/** Wybiera n różnych wpisów z tabeli typu przygody (albo z całej tabeli, gdy typu brak). */
function fromTable(rng, table, typeId, n) {
  const list = table[typeId] || Object.values(table).flat();
  const picked = rng.sample(list, Math.min(n, list.length));
  // Gdy tabela jest krótsza niż liczba pomysłów, dopełniamy losowaniem; zmienne (miasto, NPC…) różnią tekst.
  while (picked.length < n) picked.push(rng.pick(list));
  return picked;
}

/**
 * Generuje partię pomysłów.
 * @param {{mode:string, typeId?:string, regionId?:string, count?:number, seed?:number}} opts
 * @returns {Array<{kind:string,title?:string,text:string,npc?:object,items?:object}>}
 */
export function generateIdeas(opts = {}) {
  const seed = opts.seed ?? newSeed();
  const rng = createRng(seed);
  const region = regionOf(opts.regionId);
  const typeId = ADVENTURE_TYPES.some((t) => t.id === opts.typeId) ? opts.typeId : ADVENTURE_TYPES[0].id;
  const count = Math.min(Math.max(Number(opts.count) || 3, 1), 10);
  const mode = IDEA_MODES.some((m) => m.id === opts.mode) ? opts.mode : 'zwrot';

  if (mode === 'zwrot' || mode === 'haczyk' || mode === 'wydarzenie') {
    const table = mode === 'zwrot' ? TWISTS : mode === 'haczyk' ? HOOKS : EVENTS;
    return fromTable(rng, table, typeId, count).map((tpl) => ({ kind: mode, text: fill(tpl, variables(rng, region)) }));
  }

  if (mode === 'miejsce') {
    return Array.from({ length: count }, () => {
      const kind = rng.pick(PLACE_KINDS);
      const title = `${kind.name}: ${rng.pick(PLACE_NAME_PARTS.adj)} ${rng.pick(PLACE_NAME_PARTS.noun)}`;
      const vars = variables(rng, region);
      const legend = fill(rng.pick(LEGEND_TEMPLATES), { ...vars, miejsce: title.split(': ')[1] });
      return { kind: 'miejsce', title, text: `${rng.pick(PLACE_DETAILS)} ${legend}` };
    });
  }

  if (mode === 'npc') {
    return rng.sample(NPC_ROLES, Math.min(count, NPC_ROLES.length)).map((role) => {
      const vars = variables(rng, region);
      const name = rng.pick(NPC_NAMES);
      const speech = rng.pick(NPC_SPEECH);
      const motive = rng.pick(NPC_MOTIVES);
      const secret = fill(rng.pick(NPC_SECRETS), vars);
      return {
        kind: 'npc',
        title: name,
        text: `${role.role[0].toUpperCase()}${role.role.slice(1)} z ${vars.miasto}; ${speech}. Motywacja: ${motive}. Sekret: ${secret}`,
        npc: {
          name, role: role.role, attitude: role.attitude,
          description: `${role.role[0].toUpperCase()}${role.role.slice(1)} z ${vars.miasto}; ${speech}.`,
          dialogue: rng.pick(role.lines), secret, motivation: motive, speech,
        },
      };
    });
  }

  // inspiracja: zestawy do sesji (otwarcie, konflikt, zakończenie)
  return Array.from({ length: Math.min(count, 5) }, (_, i) => {
    const vars = variables(rng, region);
    const openings = rng.sample(SCENE_OPENINGS, 2).map((t) => fill(t, vars));
    const conflicts = rng.sample(CONFLICTS, 2).map((t) => fill(t, vars));
    const endings = rng.sample(ENDINGS_IDEAS, 2);
    const items = { otwarcie: openings, konflikt: conflicts, zakonczenie: endings };
    const title = `Zestaw ${i + 1}: ${vars.miasto}`;
    const text = [
      `Otwarcie: ${openings.join(' ')}`,
      `Konflikt: ${conflicts.join(' ')}`,
      `Zakończenie: ${endings.join(' ')}`,
    ].join('\n');
    return { kind: 'inspiracja', title, text, items };
  });
}

/** Zamienia wygenerowany pomysł w rekord do zapisu w projekcie (kolekcja „ideas”). */
export function ideaRecord(idea, { typeId, regionId } = {}) {
  const seed = newSeed();
  return {
    id: `idea-${seed.toString(36)}`,
    kind: idea.kind,
    title: idea.title || '',
    text: idea.text,
    status: 'nowy',
    expansion: '',
    typeId: typeId || '',
    regionName: regionOf(regionId).name,
    createdAt: new Date().toISOString(),
  };
}

export const IDEA_STATUSES = [
  { id: 'nowy', name: 'Nowy' },
  { id: 'uzyty', name: 'Użyty' },
  { id: 'odrzucony', name: 'Odrzucony' },
];

