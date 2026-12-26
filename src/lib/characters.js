import { createRng, fill, newSeed } from './rng.js';
import {
  RACES, PROFESSIONS, EXPERIENCE_LEVELS, ALIGNMENTS, STAT_KEYS, STAT_NAMES, NAMES,
  ORIGINS, CITIES, APPEARANCE, PERSONALITY, MOTIVATIONS, SECRETS, WEAKNESSES,
  BACKSTORY_OPENERS, BACKSTORY_MIDDLES, BACKSTORY_ENDINGS,
} from '../data/characters.js';
import { ITEM_POTIONS } from '../data/items.js';

export const findRace = (id) => RACES.find((r) => r.id === id);
export const findProfession = (id) => PROFESSIONS.find((p) => p.id === id);
export const findExperience = (id) => EXPERIENCE_LEVELS.find((e) => e.id === id) || EXPERIENCE_LEVELS[0];
export const findAlignment = (id) => ALIGNMENTS.find((a) => a.id === id);

function makeName(rng, race, gender) {
  const pool = NAMES[race.id] || NAMES.czlowiek;
  const first = rng.pick(gender === 'k' ? pool.female : pool.male);
  const last = rng.pick(pool.surnames);
  return { first, last, full: `${first} ${last}` };
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/**
 * Tworzy jedną postać. Ten sam seed i te same opcje dają identyczną postać.
 * @param {{seed?:number|string, race?:string, profession?:string, experience?:string, alignment?:string}} opts
 */
export function generateCharacter(opts = {}) {
  const seed = opts.seed ?? newSeed();
  const rng = createRng(seed);
  const race = opts.race && opts.race !== 'losowa' ? findRace(opts.race) : rng.pick(RACES);
  const profession = opts.profession && opts.profession !== 'losowa' ? findProfession(opts.profession) : rng.pick(PROFESSIONS);
  const experience = findExperience(opts.experience);
  const alignmentId = opts.alignment && opts.alignment !== 'losowy' ? opts.alignment : rng.pick(ALIGNMENTS.slice(1)).id;
  const alignment = findAlignment(alignmentId);
  const gender = rng.chance(0.5) ? 'm' : 'k';
  const name = makeName(rng, race, gender);

  const ageMin = race.lifeSpan[0];
  const ageMax = ageMin + Math.round((race.lifeSpan[1] - race.lifeSpan[0]) * 0.4);
  const age = rng.int(ageMin, Math.min(ageMax, ageMin + 90));

  // Statystyki: baza + bonus profesji + rasa + poziom doświadczenia.
  const stats = {};
  for (const key of STAT_KEYS) {
    let v = rng.int(3, 6);
    if (profession.primary.includes(key)) v += 2;
    v += race.statMods[key] || 0;
    v += experience.statBonus;
    stats[key] = clamp(v, 1, 12);
  }

  const hpMax = 12 + stats.wytrzymalosc * 4 + experience.hpBonus
    + (race.id === 'krasnolud' ? 5 : race.id === 'polork' ? 4 : 0);

  // Umiejętności: 3–4 z listy profesji, poziomy zależne od doświadczenia.
  const skillCount = rng.int(3, Math.min(4, profession.skills.length));
  const skills = rng.sample(profession.skills, skillCount).map((s) => ({
    name: s,
    level: clamp(rng.int(1, 3) + experience.skillBonus, 1, 8),
  }));

  const specials = rng.sample(profession.specials, Math.min(2, profession.specials.length));
  const weapons = [rng.pick(profession.weapons)];
  if (race.id === 'krasnolud') weapons.push('Krasnoludzki topór');
  if (race.id === 'elf') weapons.push('Elfi łuk');
  if (profession.id === 'wiedzmin') weapons.push(rng.pick(['Srebrny miecz', 'Zapasowy stalowy miecz']));
  const potions = rng.sample(ITEM_POTIONS, 2).map((p) => p.name);
  const money = Math.round(rng.int(profession.money[0], profession.money[1]) * experience.moneyMul);

  const origin = rng.pick(ORIGINS);
  const city = rng.pick(CITIES);
  const appearance = {
    height: rng.pick(APPEARANCE.height),
    build: rng.pick(APPEARANCE.build),
    hair: rng.pick(APPEARANCE.hair),
    eyes: rng.pick(APPEARANCE.eyes),
    mark: rng.pick(APPEARANCE.marks),
    clothing: rng.pick(APPEARANCE.clothing),
    skin: rng.pick(race.skin),
  };
  const personality = rng.sample(PERSONALITY[alignment.id] || PERSONALITY.niejednoznaczny, 2);

  const vars = {
    imie: name.first,
    miasto: city,
    wiek: age,
    zawod: profession.name.toLowerCase(),
    potwor: rng.pick(['strzygi', 'utopca', 'upiora', 'bruxy', 'nekkera']),
    npc: rng.pick(['starego łowcy', 'tajemniczego barda', 'mściwego kapłana', 'wiedźmina z północy']),
    profesja_slowo: profession.name.toLowerCase(),
  };
  const backstory = [
    fill(rng.pick(BACKSTORY_OPENERS), vars),
    fill(origin.text, vars),
    fill(rng.pick(BACKSTORY_MIDDLES), vars),
    rng.pick(BACKSTORY_ENDINGS),
  ].join(' ');

  return {
    id: `char-${seed.toString(36)}-${rng.int(1000, 9999)}`,
    seed,
    portraitSeed: rng.int(1, 2 ** 31 - 1),
    gender,
    name,
    race: { id: race.id, name: race.name, note: race.note, ears: race.ears, height: race.height },
    age,
    profession: { id: profession.id, name: profession.name },
    experience: { id: experience.id, name: experience.name, level: experience.level },
    alignment: { id: alignment.id, name: alignment.name },
    origin: { id: origin.id, name: origin.name, city },
    appearance,
    personality,
    backstory,
    motivation: rng.pick(MOTIVATIONS),
    secret: rng.pick(SECRETS),
    weakness: rng.pick(WEAKNESSES),
    stats,
    statNames: STAT_NAMES,
    hp: { max: hpMax, current: hpMax },
    skills,
    specials,
    equipment: {
      weapons,
      armor: profession.armor,
      items: rng.sample(profession.items, 2),
      potions,
      money,
    },
    portraitStyle: 'szkic',
    portraitCustom: null,
    notes: '',
    createdAt: new Date().toISOString(),
  };
}

/** Sprawdza poprawność parametrów generatora postaci. Zwraca listę błędów (pusta, gdy wszystko OK). */
export function validateCharacterOptions(opts) {
  const errors = [];
  const count = Number(opts.count);
  if (!Number.isInteger(count) || count < 1 || count > 12) errors.push('Liczba postaci musi być całkowita, od 1 do 12.');
  if (opts.race && opts.race !== 'losowa' && !findRace(opts.race)) errors.push('Nieznana rasa.');
  if (opts.profession && opts.profession !== 'losowa' && !findProfession(opts.profession)) errors.push('Nieznana profesja.');
  if (opts.experience && !EXPERIENCE_LEVELS.some((e) => e.id === opts.experience)) errors.push('Nieznany poziom doświadczenia.');
  if (opts.alignment && opts.alignment !== 'losowy' && !findAlignment(opts.alignment)) errors.push('Nieznany charakter.');
  return errors;
}
