// Generator ekwipunku: miecze, topory, kusze, pancerze, mikstury, artefakty i przedmioty magiczne.
import { createRng, newSeed } from './rng.js';
import {
  RARITIES, ITEM_CATEGORIES, ITEM_PREFIXES, ITEM_SUFFIXES, ITEM_PROPERTIES, ITEM_DESCRIPTIONS, ITEM_POTIONS,
} from '../data/items.js';

const RARITY_COLORS = {
  pospolity: '#9a9a9a', niezwykly: '#5fb36a', rzadki: '#4a84c9', legendarny: '#c98a2a', unikat: '#b03a7a',
};

export const findCategory = (id) => ITEM_CATEGORIES.find((c) => c.id === id);
export const findRarity = (id) => RARITIES.find((r) => r.id === id);

/**
 * Tworzy przedmiot. Kategoria „mikstura” zwraca gotowy wpis z listy mikstur (z efektem).
 * @param {{seed?:number, category?:string, rarity?:string}} opts
 */
export function generateItem(opts = {}) {
  const seed = opts.seed ?? newSeed();
  const rng = createRng(seed);
  const category = findCategory(opts.category) || rng.pick(ITEM_CATEGORIES);
  const rarity = findRarity(opts.rarity) || rng.pickWeighted(RARITIES, RARITIES.map((r) => r.weight));
  const base = rng.pick(category.bases);
  const useAffix = rarity.id !== 'pospolity' || rng.chance(0.3);
  let name = base;
  if (useAffix && category.id !== 'mikstura') {
    name = rng.chance(0.5) ? `${base} ${rng.pick(ITEM_SUFFIXES)}` : `${rng.pick(ITEM_PREFIXES)} ${base.toLowerCase()}`;
  }
  if (rarity.id === 'unikat') name = `„${name.replace(/^(\S+)/, (w) => w.toUpperCase())}”`;

  const properties = rng.sample(ITEM_PROPERTIES, Math.min(ITEM_PROPERTIES.length, rarity.id === 'pospolity' ? 1 : 1 + RARITIES.findIndex((r) => r.id === rarity.id))).slice(0, 4);
  const damage = category.damage ? rng.pick(category.damage) : null;
  const value = Math.round((category.baseValue * rarity.valueMul * rng.float(0.8, 1.25)) / 5) * 5;

  let potion = null;
  if (category.id === 'mikstura') {
    potion = rng.pick(ITEM_POTIONS);
    name = potion.name;
  }

  return {
    id: `item-${seed.toString(36)}-${rng.int(1000, 9999)}`,
    seed,
    name,
    category: category.id,
    categoryName: category.name,
    rarity: rarity.id,
    rarityName: rarity.name,
    rarityColor: RARITY_COLORS[rarity.id],
    description: potion ? potion.effect : rng.pick(ITEM_DESCRIPTIONS),
    properties: potion ? [] : properties,
    damage,
    skill: category.stat,
    value,
    createdAt: new Date().toISOString(),
  };
}

/** Generuje partię przedmiotów o podanej kategorii (lub losowych). */
export function generateItems(count, opts = {}) {
  const rng = createRng(opts.seed ?? newSeed());
  return Array.from({ length: count }, () => generateItem({ ...opts, seed: rng.int(1, 2 ** 31 - 1), category: opts.category }));
}

/** Ikona przedmiotu w SVG. Kształt zależy od kategorii, kolor od rzadkości. */
export function generateItemSVG(item) {
  const c = item.rarityColor || '#9a9a9a';
  const steel = '#c9ced6';
  const shapes = {
    miecz: `<path d="M150 40 L162 190 L150 200 L138 190 Z" fill="${steel}" stroke="#222" stroke-width="3"/><rect x="108" y="190" width="84" height="12" rx="4" fill="#8a5a2a" stroke="#222" stroke-width="2"/><rect x="142" y="202" width="16" height="50" fill="#5a3a20" stroke="#222" stroke-width="2"/><circle cx="150" cy="260" r="9" fill="#d7b25a" stroke="#222" stroke-width="2"/>`,
    topor: `<rect x="144" y="60" width="12" height="200" fill="#6b4a2a" stroke="#222" stroke-width="2"/><path d="M156 70 Q230 60 228 130 Q220 170 156 160 Z" fill="${steel}" stroke="#222" stroke-width="3"/><path d="M144 110 Q80 90 84 150 Q92 180 144 150 Z" fill="${steel}" stroke="#222" stroke-width="3"/>`,
    kusza: `<path d="M60 150 Q150 60 240 150" stroke="#5a3a20" stroke-width="10" fill="none"/><path d="M60 150 L240 150" stroke="#222" stroke-width="2"/><rect x="134" y="120" width="32" height="150" rx="6" fill="#6b4a2a" stroke="#222" stroke-width="2"/><rect x="144" y="110" width="12" height="18" fill="${steel}"/>`,
    pancerz: `<path d="M90 70 Q150 50 210 70 L224 130 Q220 220 150 250 Q80 220 76 130 Z" fill="${steel}" stroke="#222" stroke-width="3"/><path d="M110 110 Q150 130 190 110 M104 150 Q150 170 196 150 M120 190 Q150 205 180 190" stroke="#555" stroke-width="3" fill="none"/>`,
    mikstura: `<path d="M130 80 L130 120 Q90 150 96 210 Q104 250 150 250 Q196 250 204 210 Q210 150 170 120 L170 80 Z" fill="#e8f0f2" stroke="#222" stroke-width="3" opacity="0.9"/><path d="M104 170 Q150 150 196 170 L200 210 Q196 246 150 246 Q104 246 100 210 Z" fill="${c}" opacity="0.9"/><rect x="124" y="60" width="52" height="24" fill="#6b4a2a" stroke="#222" stroke-width="2"/>`,
    artefakt: `<path d="M150 50 L210 130 L150 250 L90 130 Z" fill="${c}" stroke="#222" stroke-width="3" opacity="0.9"/><path d="M150 50 L150 250 M90 130 L210 130" stroke="#fff" stroke-width="2" opacity="0.5"/><path d="M150 40 L150 20 M226 130 L248 124 M74 130 L52 124" stroke="${c}" stroke-width="4"/>`,
    magiczny: `<circle cx="150" cy="150" r="82" fill="#1d1a2b" stroke="#222" stroke-width="3"/><circle cx="150" cy="150" r="54" fill="${c}" opacity="0.6"/><path d="M150 60 L160 140 L150 240 L140 140 Z" fill="#fff" opacity="0.4"/><path d="M60 150 Q150 100 240 150 Q150 200 60 150 Z" fill="none" stroke="#fff" stroke-width="2" opacity="0.5"/>`,
  };
  const body = shapes[item.category] || shapes.artefakt;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="Ikona: ${String(item.name).replace(/"/g, '')}">
<defs><radialGradient id="ig-${(item.seed >>> 0) % 100000}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${c}" stop-opacity="0.45"/><stop offset="1" stop-color="#14110f"/></radialGradient></defs>
<rect width="300" height="300" fill="url(#ig-${(item.seed >>> 0) % 100000})"/>
<rect x="6" y="6" width="288" height="288" fill="none" stroke="${c}" stroke-width="4" rx="10"/>
${body}
</svg>`;
}
