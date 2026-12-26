// Generator scenariuszy RPG: 18 wymaganych sekcji, podział na akty, oceny i „podobne”/„zupełnie inne” scenariusze.
import { createRng, fill, newSeed } from './rng.js';
import {
  PLAYER_COUNTS, LENGTHS, ADVENTURE_TYPES, DIFFICULTIES, MOODS, REGIONS, ARTIFACTS, VICTIMS, CLIENTS,
  HOOKS, TWISTS, EVENTS, ACT_TITLES, NPC_ROLES, NPC_NAMES, ENDINGS, MORAL_DILEMMAS, SIDE_QUESTS,
  GM_NOTES, ACTION_TEMPLATES, TEST_SKILLS,
} from '../data/scenarios.js';
import { MONSTERS_BASE } from '../data/items.js';

export const RATING_CATEGORIES = [
  { id: 'fabula', name: 'Fabuła' },
  { id: 'oryginalnosc', name: 'Oryginalność' },
  { id: 'klimat', name: 'Klimat' },
  { id: 'trudnosc', name: 'Trudność (3 = w sam raz)' },
  { id: 'npc', name: 'Bohaterowie NPC' },
  { id: 'zakonczenie', name: 'Zakończenie' },
];

const byId = (list, id) => list.find((x) => x.id === id);
const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const TITLE_PATTERNS = [
  'Cień nad {miejsce}', 'Krew pod {miejsce}', 'Szept z {miejsce}', 'Ostatnia noc w {miejsce}',
  'Klątwa {miejsce}', 'Pieśń {miejsce}', 'Ślady w {miejsce}', 'Sekret {miejsce}', 'Zimne serce {miejsce}',
  'Dług wobec {miejsce}', 'Ogień nad {miejsce}', 'Złodziej z {miejsce}',
];

function pickRegion(rng, regionId, customRegion) {
  if (regionId === 'inna' && customRegion) {
    return { ...REGIONS.find((r) => r.id === 'inna'), name: customRegion, climate: 'według opisu Mistrza Gry' };
  }
  return byId(REGIONS, regionId) || rng.pick(REGIONS);
}

function makeNpcs(rng, region, count) {
  const roles = rng.sample(NPC_ROLES, Math.min(count, NPC_ROLES.length));
  const names = rng.sample(NPC_NAMES, count);
  return roles.map((r, i) => ({
    name: names[i],
    role: r.role,
    attitude: r.attitude,
    description: `${capitalize(r.role)} z ${rng.pick(region.cities)}, ${rng.pick(['o ostrym spojrzeniu', 'z nerwowym tikiem dłoni', 'w zbyt drogim płaszczu', 'z bliznami na szyi', 'z kałużą wody pod butami', 'o cichym, łamiącym się głosie'])}.`,
    dialogue: r.lines[i % r.lines.length],
    secret: rng.pick(['Zna prawdę o zniknięciu i boi się jej wyjawić.', 'Otrzymuje pieniądze od przeciwnika.', 'Kocha kogoś z przeciwnej strony.', 'Ukrywa nazwisko, które mogłoby go zgubić.', 'Sam był kiedyś ofiarą tej samej zbrodni.']),
  }));
}

function makeMonsters(rng, region, difficulty) {
  const pool = MONSTERS_BASE.filter((m) => region.monsters.includes(m.name));
  const list = pool.length ? pool : MONSTERS_BASE.slice(0, 4);
  return rng.sample(list, Math.min(2, list.length)).map((m) => ({
    name: m.name,
    danger: Math.min(10, m.danger + (difficulty.id === 'bardzo-trudny' ? 1 : 0)),
    tactic: m.tactic,
    weakness: m.weakness,
    habitat: m.habitat,
  }));
}

function makeEnemies(rng, region, players, difficulty) {
  const kinds = ['najemnik', 'strażnik', 'zabójca', 'mag-renegat', 'łowca nagród'];
  const count = Math.max(1, Math.round((1 + players / 4) * difficulty.encounterMul));
  return Array.from({ length: Math.min(count, 6) }, () => ({
    name: `${capitalize(rng.pick(kinds))} ${rng.pick(['z', 'spod'])} ${rng.pick(region.factions)}`,
    tactic: rng.pick(['Atakuje z zasadzki i wycofuje się przy pierwszej ranie.', 'Stawia tarczę przed dowódcą i wzywa posiłki.', 'Unika walki w otwartym terenie, zastawia pułapki.', 'Walczy zajadle; pierwszy cios zawsze celuje w nogi.']),
  }));
}

function buildNarrative(rng, type, region, mood, hookTemplate, twistTemplate, vars) {
  const hook = fill(hookTemplate, vars);
  const twist = fill(twistTemplate, vars);
  return { hook, twist, mood };
}

/**
 * Tworzy scenariusz. Te same parametry + seed = ten sam scenariusz.
 * @param {object} opts
 *  - seed, players (1–10), length (id z LENGTHS), type (id typu), difficulty (id), mood (id),
 *  - region (id), customRegion (tekst), avoidHook / avoidTwist (indeksy do pominięcia)
 *  - preferences (opcjonalnie): { npcCount, encounterDelta, extraDialogue, altEnding }
 */
export function generateScenario(opts = {}) {
  const seed = opts.seed ?? newSeed();
  const rng = createRng(seed);
  const players = PLAYER_COUNTS.includes(Number(opts.players)) ? Number(opts.players) : 4;
  const length = byId(LENGTHS, opts.length) || byId(LENGTHS, 'cztery-szesc');
  const typeId = opts.type && byId(ADVENTURE_TYPES, opts.type) ? opts.type : rng.pick(ADVENTURE_TYPES).id;
  const type = byId(ADVENTURE_TYPES, typeId);
  const difficulty = byId(DIFFICULTIES, opts.difficulty) || byId(DIFFICULTIES, 'sredni');
  const mood = byId(MOODS, opts.mood) || rng.pick(MOODS);
  const region = pickRegion(rng, opts.region, opts.customRegion);
  const prefs = opts.preferences || {};

  const hookPool = HOOKS[typeId] || HOOKS.mieszana;
  const twistPool = TWISTS[typeId] || TWISTS.mieszana;
  const hookIdx = (() => {
    const choices = hookPool.map((_, i) => i).filter((i) => i !== opts.avoidHook);
    return rng.pick(choices.length ? choices : [0]);
  })();
  const twistIdx = (() => {
    const choices = twistPool.map((_, i) => i).filter((i) => i !== opts.avoidTwist);
    return rng.pick(choices.length ? choices : [0]);
  })();

  const vars = {
    miasto: rng.pick(region.cities),
    potwor: rng.pick(region.monsters),
    przedmiot: rng.pick(ARTIFACTS),
    frakcja: rng.pick(region.factions),
    ofiara: rng.pick(VICTIMS),
    zleceniodawca: rng.pick(CLIENTS),
    npc: rng.pick(NPC_NAMES),
    lokacja: rng.pick(region.places),
  };
  const narrative = buildNarrative(rng, type, region, mood, hookPool[hookIdx], twistPool[twistIdx], vars);
  const title = fill(rng.pick(TITLE_PATTERNS), { miejsce: vars.miasto });

  const npcCount = prefs.npcCount || 3;
  const npcs = makeNpcs(rng, region, npcCount);
  const monsters = makeMonsters(rng, region, difficulty);
  const enemies = makeEnemies(rng, region, players, difficulty);

  const encounterBase = length.encounters + (prefs.encounterDelta || 0);
  const actCount = length.acts;
  const acts = Array.from({ length: actCount }, (_, i) => {
    const title = ACT_TITLES[Math.min(i, ACT_TITLES.length - 1)];
    const eventText = fill(rng.pick(EVENTS[typeId] || EVENTS.mieszana), vars);
    const npc = npcs[i % npcs.length];
    const dc = difficulty.dc + rng.int(-1, 1);
    const tests = [
      { skill: rng.pick(TEST_SKILLS), dc, description: `Sprawdź, czy drużyna wyczuwa prawdę w scenie „${title.toLowerCase()}”.` },
      { skill: rng.pick(TEST_SKILLS), dc: dc + 2, description: 'Próba wpływu na przeciwnika lub szybkiej reakcji.' },
    ].slice(0, i === actCount - 1 ? 2 : 1 + (i % 2));
    const encounters = Math.max(0, Math.round(encounterBase * difficulty.encounterMul * (i === actCount - 1 ? 1.2 : 1)));
    const isFinal = i === actCount - 1;
    return {
      number: i + 1,
      title,
      description: eventText,
      npcDialogue: npc ? { npc: npc.name, line: npc.dialogue } : null,
      playerActions: rng.sample(ACTION_TEMPLATES, 3).map((t) => fill(t, { ...vars, npc: npc?.name || vars.npc })),
      tests,
      encounters,
      successConsequence: isFinal ? 'Prawda wychodzi na jaw; drużyna zyskuje wdzięczność mieszkańców.' : 'Drużyna zdobywa kolejną wskazówkę i otwiera dostęp do następnego aktu.',
      failureConsequence: isFinal ? 'Winny zyskuje przewagę; w epilogu pojawiają się nowe kłopoty.' : 'Przeciwnik zyskuje czas. Akt zostaje przeniesiony, lecz kosztuje to zdrowie lub pieniądze.',
    };
  });

  const clues = [
    `Ślad przy ${rng.pick(region.places)} prowadzi do ${vars.zleceniodawca}.`,
    `Mieszkaniec ${vars.miasto} widział cień przy ${rng.pick(region.places)}.`,
    `Znak runiczny na ${rng.pick(['drzwiach', 'ścianie', 'kamieniu', 'bramie'])} wskazuje na ${vars.frakcja}.`,
    `${rng.pick(npcs).name} zostawia zaszyfrowaną wiadomość, którą można rozszyfrować testem Inteligencji.`,
  ];

  const moralCount = Math.min(MORAL_DILEMMAS.length, Math.max(2, actCount));
  const moralChoices = rng.sample(MORAL_DILEMMAS, moralCount).map((d) => ({
    question: fill(d.q, { npc: npcs[0]?.name || vars.npc, potwor: vars.potwor, frakcja: vars.frakcja }),
    optionA: d.a,
    optionB: d.b,
    consequences: d.consequences,
  }));

  const consequences = [
    'Każdy wybór wpływa na reakcję mieszkańców w ostatnim akcie.',
    'Zabicie lub uwolnienie potwora zmienia dostęp do nagród i pomocy.',
    'Zaufanie zleceniodawcy rośnie lub spada w zależności od tego, co ujawni drużyna.',
  ];

  const endings = ENDINGS.map((e, i) => ({
    name: e.name,
    text: e.text,
    condition: i === 0 ? 'Drużyna wygrała większość prób i podjęła więcej dobrych decyzji.' : i === 1 ? 'Połowa prób i wyborów zakończyła się sukcesem.' : 'Większość prób przegrana lub wybory, które zniszczyły zaufanie.',
  }));
  if (prefs.altEnding) {
    endings.push({ name: 'Ukryte zakończenie', text: `Drużyna odkrywa, że ${vars.zleceniodawca} sam był wplątany w zbrodnię, i zawiera z nim pakt. Nowa intryga już się zaczyna.`, condition: 'Drużyna zdobyła dwie wskazówki od NPC i nie zabiła zleceniodawcy.' });
  }

  const rewardBase = 120 * difficulty.rewardMul * (1 + players * 0.25) * (length.acts / 2 + 0.5);
  const rewards = {
    crowns: Math.round(rewardBase / 10) * 10,
    items: rng.sample(ARTIFACTS, 1).concat(rng.sample(['Mikstura Kota', 'Olej na potwory', 'Srebrny sztylet', 'Pieczęć gildii'], 2)),
    xp: 20 * actCount + 10 * players,
    note: 'Nagrody dzielone równo; bonus za wybory moralne i sekretne wskazówki.',
  };

  const sideQuests = rng.sample(SIDE_QUESTS, Math.min(3, SIDE_QUESTS.length));
  const gmNotes = [
    ...rng.sample(GM_NOTES, 3).map((n) => fill(n, { potwor: vars.potwor })),
    ...mood.notes,
    `Miejsce: ${region.name} (${region.climate}). Folklor: ${region.folklore}`,
  ];

  const summary = `${capitalize(narrative.hook)} ${capitalize(narrative.twist)} Drużyna ma ${length.name.toLowerCase()} na rozwiązanie sprawy w regionie ${region.name}.`;

  return {
    id: `scn-${seed.toString(36)}-${rng.int(1000, 9999)}`,
    seed,
    title,
    summary,
    params: { players, length: length.id, lengthName: length.name, type: typeId, typeName: type.name, difficulty: difficulty.id, difficultyName: difficulty.name, mood: mood.id, moodName: mood.name, region: region.id, regionName: region.name, customRegion: opts.customRegion || '' },
    hookIndex: hookIdx,
    twistIndex: twistIdx,
    history: `${region.folklore} ${capitalize(vars.frakcja)} od lat rywalizuje o wpływy, a ${vars.ofiara} był pionkiem w tej grze. Mieszkańcy ${vars.miasto} pamiętają podobną sprawę sprzed kilku lat i wolą o niej milczeć.`,
    setting: `${region.name}: ${region.climate}. Akcja toczy się w ${vars.miasto} i okolicach, głównie wśród: ${region.places.slice(0, 3).join(', ')}. ${mood.openings[0]}`,
    mainConflict: `${capitalize(narrative.hook)} Za tym stoi ${vars.frakcja}, a stawką jest ${vars.przedmiot} oraz reputacja całego regionu.`,
    heroMotivation: `Drużyna może działać ze względu na zapłatę, przysługę wobec ${vars.zleceniodawca} lub osobisty interes – warto zapytać każdego gracza, co nim kieruje.`,
    npcs,
    locations: region.places.slice(0, 4).map((p, i) => ({ name: capitalize(p), description: `${capitalize(p)} w ${vars.miasto} – ${i === 0 ? 'punkt wyjścia do śledztwa' : 'miejsce kluczowe dla kolejnych aktów'}.` })),
    enemies,
    monsters,
    clues,
    twists: [narrative.twist],
    moralChoices,
    consequences,
    endings,
    rewards,
    sideQuests,
    gmNotes,
    acts,
    mapHint: { type: length.acts >= 4 ? 'region' : 'miasto', locationNames: region.cities.slice(0, 5) },
    ratings: null,
    createdAt: new Date().toISOString(),
  };
}

/** Opcje do wygenerowania mapy powiązanej z tym scenariuszem. */
export function mapOptionsForScenario(scenario) {
  const typeMap = { region: 'region', miasto: 'miasto' };
  return {
    type: typeMap[scenario.mapHint?.type] || 'region',
    scenarioId: scenario.id,
    scenarioNames: scenario.mapHint?.locationNames || [],
    title: `Mapa: ${scenario.title}`,
    seed: (scenario.seed ^ 0x5bd1e995) >>> 0,
  };
}

// ---------- Oceny i preferencje ----------

/** Zwraca średnią oceny w kategorii (lub null). */
export function categoryAverage(scenarios, categoryId) {
  const vals = scenarios.map((s) => s.ratings?.categories?.[categoryId]).filter((v) => typeof v === 'number');
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

/**
 * Buduje profil preferencji z ocenionych scenariuszy.
 * Zwraca najczęściej dobrze oceniane klimaty, typy, regiony i poziomy trudności.
 */
export function buildPreferenceProfile(scenarios) {
  const rated = scenarios.filter((s) => s.ratings?.stars);
  const score = (key) => {
    const acc = {};
    for (const s of rated) {
      const v = s.params[key];
      acc[v] = (acc[v] || 0) + (s.ratings.stars - 3);
    }
    return Object.entries(acc).sort((a, b) => b[1] - a[1]).map(([id, value]) => ({ id, score: value }));
  };
  return {
    ratedCount: rated.length,
    moods: score('mood'),
    types: score('type'),
    regions: score('region'),
    difficulties: score('difficulty'),
  };
}

/** Zamienia komentarz i oceny kategorii na zmiany w nowym scenariuszu. */
export function preferencesFromRating(rating) {
  const notes = [];
  const prefs = {};
  const cat = rating?.categories || {};
  if (cat.npc >= 4) { prefs.npcCount = 5; notes.push('Wysoka ocena NPC – scenariusz ma więcej bohaterów niezależnych.'); }
  if (cat.zakonczenie >= 4) { prefs.altEnding = true; notes.push('Zakończenia były dobrze oceniane – dodano ukryte zakończenie.'); }
  if (cat.fabula >= 4) notes.push('Fabuła była dobrze oceniana – zachowano podobną strukturę aktów.');
  if (cat.klimat >= 4) notes.push('Klimat był dobrze oceniany – zachowano nastrój.');
  if (cat.oryginalnosc && cat.oryginalnosc <= 2) notes.push('Oryginalność była niska – wybrano inne zwroty akcji.');
  const comment = (rating?.comment || '').toLowerCase();
  if (/walk|bitw|potw/.test(comment) && !/za dużo/.test(comment)) { prefs.encounterDelta = 1; notes.push('Komentarz prosi o więcej walki.'); }
  if (/za dużo walki|za duż.* walk/.test(comment)) { prefs.encounterDelta = -1; notes.push('Komentarz wskazuje na zbyt dużo walki.'); }
  if (/rozmow|intryg|polity|dialog/.test(comment)) { prefs.npcCount = Math.max(prefs.npcCount || 3, 4); notes.push('Komentarz prosi o więcej rozmów i polityki.'); }
  return { prefs, notes };
}

function difficultyStep(current, delta) {
  const idx = DIFFICULTIES.findIndex((d) => d.id === current);
  const next = Math.min(DIFFICULTIES.length - 1, Math.max(0, idx + delta));
  return DIFFICULTIES[next].id;
}

/**
 * „GENERUJ PODOBNY SCENARIUSZ”: zachowuje klimat, region, długość i liczbę graczy,
 * uwzględnia oceny (także trudność: ocena <3 obniża, >3 podnosi poziom), tworzy nową fabułę.
 */
export function generateSimilarScenario(base, seedOverride) {
  const rating = base.ratings;
  const { prefs, notes } = preferencesFromRating(rating);
  const trudnosc = rating?.categories?.trudnosc;
  let difficulty = base.params.difficulty;
  if (trudnosc && trudnosc < 3) difficulty = difficultyStep(difficulty, -1);
  if (trudnosc && trudnosc > 3) difficulty = difficultyStep(difficulty, 1);
  if (trudnosc && trudnosc !== 3) notes.push(`Trudność zmieniona z oceny: ${trudnosc < 3 ? 'łagodniej' : 'ostrzej'}.`);
  const next = generateScenario({
    seed: seedOverride ?? newSeed(),
    players: base.params.players,
    length: base.params.length,
    type: base.params.type,
    difficulty,
    mood: base.params.mood,
    region: base.params.region,
    customRegion: base.params.customRegion,
    avoidHook: base.hookIndex,
    avoidTwist: base.twistIndex,
    preferences: prefs,
  });
  return { ...next, similarTo: base.id, preferenceNotes: [`Zachowano klimat: ${base.params.moodName}, poziom: ${base.params.difficultyName}.`, ...notes] };
}

/** „GENERUJ ZUPEŁNIE INNY SCENARIUSZ”: inny typ, nastrój i region, bez wpływu ocen. */
export function generateDifferentScenario(base, seedOverride) {
  const types = ADVENTURE_TYPES.filter((t) => t.id !== base.params.type && t.id !== 'mieszana');
  const moods = MOODS.filter((m) => m.id !== base.params.mood);
  const regions = REGIONS.filter((r) => r.id !== base.params.region && r.id !== 'inna');
  const rng = createRng(seedOverride ?? newSeed());
  const next = generateScenario({
    seed: rng.seed,
    players: rng.pick(PLAYER_COUNTS),
    length: rng.pick(LENGTHS).id,
    type: rng.pick(types).id,
    difficulty: rng.pick(DIFFICULTIES).id,
    mood: rng.pick(moods).id,
    region: rng.pick(regions).id,
  });
  return { ...next, differentFrom: base.id, preferenceNotes: ['Scenariusz wygenerowany bez uwzględniania ocen.'] };
}

/** Sprawdza parametry formularza scenariusza. Zwraca listę błędów. */
export function validateScenarioOptions(opts) {
  const errors = [];
  const players = Number(opts.players);
  if (!Number.isInteger(players) || players < 1 || players > 10) errors.push('Liczba graczy musi być od 1 do 10.');
  if (!byId(LENGTHS, opts.length)) errors.push('Wybierz długość przygody.');
  if (!byId(ADVENTURE_TYPES, opts.type)) errors.push('Wybierz rodzaj przygody.');
  if (!byId(DIFFICULTIES, opts.difficulty)) errors.push('Wybierz poziom trudności.');
  if (!byId(MOODS, opts.mood)) errors.push('Wybierz klimat.');
  if (opts.region === 'inna' && !(opts.customRegion || '').trim()) errors.push('Dla lokalizacji „Inna” wpisz jej nazwę.');
  return errors;
}
