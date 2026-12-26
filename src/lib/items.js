// Generator ekwipunku: miecze, topory, kusze, pancerze, mikstury, artefakty i przedmioty magiczne.
import { createRng, newSeed, hashString } from './rng.js';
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

/**
 * Waliduje dane własnego przedmiotu z formularza. Zwraca { ok, errors, data }.
 */
export function validateCustomItem(data = {}) {
  const errors = [];
  const name = String(data.name ?? '').trim();
  if (!name) errors.push('Podaj nazwę przedmiotu.');
  if (name.length > 80) errors.push('Nazwa może mieć najwyżej 80 znaków.');
  const category = findCategory(data.category);
  if (!category) errors.push('Wybierz kategorię.');
  const rarity = findRarity(data.rarity);
  if (!rarity) errors.push('Wybierz rzadkość.');
  const value = Number(data.value);
  if (data.value === '' || data.value == null || !Number.isFinite(value) || value < 0 || value > 1000000) errors.push('Wartość: liczba od 0 do 1 000 000 koron.');
  const damage = String(data.damage ?? '').trim();
  if (damage.length > 40) errors.push('Pole obrażeń może mieć najwyżej 40 znaków.');
  return { ok: errors.length === 0, errors, data: { name, category, rarity, value: Math.round(value || 0), damage } };
}

/** Tworzy własny przedmiot. Ikona powstaje z jego seeda, jak w generatorze. */
export function createCustomItem(data = {}) {
  const check = validateCustomItem(data);
  if (!check.ok) throw new Error(check.errors.join(' '));
  const { name, category, rarity, value, damage } = check.data;
  const seed = newSeed();
  const description = String(data.description ?? '').trim().slice(0, 400) || 'Przedmiot stworzony przez Mistrza Gry.';
  const properties = String(data.properties ?? '').split(/\n|;/).map((p) => p.trim()).filter(Boolean).slice(0, 8);
  return {
    id: `item-own-${seed.toString(36)}`,
    seed,
    name,
    category: category.id,
    categoryName: category.name,
    rarity: rarity.id,
    rarityName: rarity.name,
    rarityColor: RARITY_COLORS[rarity.id],
    description,
    properties,
    damage: damage || null,
    skill: category.stat,
    value,
    custom: true,
    createdAt: new Date().toISOString(),
  };
}

/** Generuje partię przedmiotów o podanej kategorii (lub losowych). */
export function generateItems(count, opts = {}) {
  const rng = createRng(opts.seed ?? newSeed());
  return Array.from({ length: count }, () => generateItem({ ...opts, seed: rng.int(1, 2 ** 31 - 1), category: opts.category }));
}

/** Ikona przedmiotu w SVG. Kształt, materiały, tło i nachylenie zależą od `seed`, więc każdy przedmiot ma własną ikonę. */
const METALS = ['#c9ced6', '#b9a68a', '#8f96a0', '#d6c08a', '#a7b4c2', '#7d6e5a'];
const WOODS = ['#6b4a2a', '#4a3322', '#7a4f2e', '#5a4a3a'];
const GEMS = ['#7fd1ff', '#ff7b6b', '#9be38a', '#e8c25a', '#c08af5', '#f5f0e6'];

const SHAPES = {
  miecz: (v, { steel, wood, gem }) => {
    const blade = [
      'M150 40 L162 190 L150 200 L138 190 Z',
      'M150 28 L174 182 L150 200 L126 182 Z',
      'M140 40 Q182 120 166 190 L150 200 L134 190 Q126 110 140 40 Z',
    ][v];
    const guard = [
      `<rect x="108" y="190" width="84" height="12" rx="4" fill="${wood}" stroke="#222" stroke-width="2"/>`,
      `<rect x="96" y="186" width="108" height="14" rx="3" fill="${wood}" stroke="#222" stroke-width="2"/><circle cx="96" cy="193" r="7" fill="${steel}" stroke="#222" stroke-width="2"/><circle cx="204" cy="193" r="7" fill="${steel}" stroke="#222" stroke-width="2"/>`,
      `<path d="M104 196 Q128 178 150 192 Q172 178 196 196 L192 202 Q172 190 150 200 Q128 190 108 202 Z" fill="${wood}" stroke="#222" stroke-width="2"/>`,
    ][v];
    const pommel = [
      `<circle cx="150" cy="260" r="9" fill="${gem}" stroke="#222" stroke-width="2"/>`,
      `<path d="M150 250 L160 262 L150 274 L140 262 Z" fill="${gem}" stroke="#222" stroke-width="2"/>`,
      `<circle cx="150" cy="260" r="11" fill="${steel}" stroke="#222" stroke-width="2"/><circle cx="150" cy="260" r="5" fill="${gem}"/>`,
    ][v];
    return `<path d="${blade}" fill="${steel}" stroke="#222" stroke-width="3"/><path d="M150 50 L150 180" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/>${guard}<rect x="142" y="202" width="16" height="50" fill="${wood}" stroke="#222" stroke-width="2"/>${pommel}`;
  },
  topor: (v, { steel, wood }) => {
    const heads = [
      `<path d="M156 70 Q230 60 228 130 Q220 170 156 160 Z" fill="${steel}" stroke="#222" stroke-width="3"/><path d="M144 110 Q80 90 84 150 Q92 180 144 150 Z" fill="${steel}" stroke="#222" stroke-width="3"/>`,
      `<path d="M156 70 Q236 60 232 130 Q224 170 156 160 Z" fill="${steel}" stroke="#222" stroke-width="3"/><path d="M144 70 Q64 60 68 130 Q76 170 144 160 Z" fill="${steel}" stroke="#222" stroke-width="3"/>`,
      `<path d="M156 80 Q212 90 206 130 Q200 160 156 150 Z" fill="${steel}" stroke="#222" stroke-width="3"/><path d="M144 80 Q88 90 94 130 Q100 160 144 150 Z" fill="${steel}" stroke="#222" stroke-width="3"/>`,
    ][v];
    return `<rect x="144" y="60" width="12" height="200" fill="${wood}" stroke="#222" stroke-width="2"/>${heads}`;
  },
  kusza: (v, { steel, wood, gem }) => {
    const y = [60, 40, 84][v];
    return `<path d="M60 150 Q150 ${y} 240 150" stroke="${wood}" stroke-width="10" fill="none"/><path d="M60 150 L150 116 L240 150" stroke="#222" stroke-width="2" fill="none"/>`
      + (v === 1 ? `<rect x="136" y="122" width="28" height="140" rx="6" fill="${wood}" stroke="#222" stroke-width="2"/>` : `<rect x="134" y="120" width="32" height="150" rx="6" fill="${wood}" stroke="#222" stroke-width="2"/>`)
      + `<rect x="146" y="106" width="8" height="70" fill="${steel}"/><circle cx="150" cy="104" r="6" fill="${gem}" stroke="#222" stroke-width="1.5"/>`;
  },
  pancerz: (v, { steel, gem }) => {
    const body = [
      `<path d="M90 70 Q150 50 210 70 L224 130 Q220 220 150 250 Q80 220 76 130 Z" fill="${steel}" stroke="#222" stroke-width="3"/>`,
      `<circle cx="150" cy="150" r="90" fill="${steel}" stroke="#222" stroke-width="3"/><circle cx="150" cy="150" r="22" fill="#d7b25a" stroke="#222" stroke-width="2"/>`,
      `<path d="M90 70 L210 70 L210 150 Q210 220 150 250 Q90 220 90 150 Z" fill="${steel}" stroke="#222" stroke-width="3"/>`,
    ][v];
    const rivets = [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 + 0.3; return `<circle cx="${(150 + Math.cos(a) * 62).toFixed(1)}" cy="${(150 + Math.sin(a) * 62).toFixed(1)}" r="4" fill="${gem}" stroke="#222" stroke-width="1"/>`; }).join('');
    return body + `<path d="M110 110 Q150 130 190 110" stroke="#555" stroke-width="3" fill="none"/>` + (v === 1 ? rivets : '');
  },
  mikstura: (v, { wood, gem, rarity }) => {
    const liquid = gem || rarity;
    if (v === 1) return `<path d="M136 70 L136 110 L120 140 L120 230 Q120 250 150 250 Q180 250 180 230 L180 140 L164 110 L164 70 Z" fill="#e8f0f2" stroke="#222" stroke-width="3" opacity="0.9"/><path d="M120 180 L180 180 L180 230 Q180 250 150 250 Q120 250 120 230 Z" fill="${liquid}" opacity="0.9"/><rect x="132" y="56" width="36" height="20" fill="${wood}" stroke="#222" stroke-width="2"/>`;
    if (v === 2) return `<rect x="108" y="100" width="84" height="150" rx="10" fill="#e8f0f2" stroke="#222" stroke-width="3" opacity="0.9"/><rect x="112" y="170" width="76" height="76" rx="6" fill="${liquid}" opacity="0.9"/><rect x="124" y="62" width="52" height="30" fill="${wood}" stroke="#222" stroke-width="2"/>`;
    return `<path d="M130 80 L130 120 Q90 150 96 210 Q104 250 150 250 Q196 250 204 210 Q210 150 170 120 L170 80 Z" fill="#e8f0f2" stroke="#222" stroke-width="3" opacity="0.9"/><path d="M104 170 Q150 150 196 170 L200 210 Q196 246 150 246 Q104 246 100 210 Z" fill="${liquid}" opacity="0.9"/><rect x="124" y="60" width="52" height="24" fill="${wood}" stroke="#222" stroke-width="2"/>`;
  },
  artefakt: (v, { gem }) => {
    const shape = [
      `<path d="M150 50 L210 130 L150 250 L90 130 Z" fill="${gem}" stroke="#222" stroke-width="3" opacity="0.9"/><path d="M150 50 L150 250 M90 130 L210 130" stroke="#fff" stroke-width="2" opacity="0.5"/>`,
      `<circle cx="150" cy="150" r="66" fill="${gem}" stroke="#222" stroke-width="3" opacity="0.9"/><ellipse cx="150" cy="150" rx="96" ry="24" fill="none" stroke="${gem}" stroke-width="4"/><circle cx="132" cy="128" r="12" fill="#fff" opacity="0.5"/>`,
      `<path d="M150 56 L226 220 L74 220 Z" fill="${gem}" stroke="#222" stroke-width="3" opacity="0.9"/><path d="M150 96 L184 186 L116 186 Z" fill="#fff" opacity="0.25"/>`,
    ][v];
    return shape + `<path d="M150 40 L150 20 M226 130 L248 124 M74 130 L52 124" stroke="${gem}" stroke-width="4"/>`;
  },
  magiczny: (v, { gem, rarity }) => {
    const c = gem || rarity;
    const inner = [
      `<path d="M150 60 L160 140 L150 240 L140 140 Z" fill="#fff" opacity="0.4"/><path d="M60 150 Q150 100 240 150 Q150 200 60 150 Z" fill="none" stroke="#fff" stroke-width="2" opacity="0.5"/>`,
      `<polygon points="150,62 170,224 66,114 234,114 130,224" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.6"/>`,
      `<circle cx="150" cy="150" r="30" fill="none" stroke="#fff" stroke-width="2" opacity="0.6"/><path d="M150 84 L150 216 M84 150 L216 150" stroke="#fff" stroke-width="2" opacity="0.4"/>`,
    ][v];
    return `<circle cx="150" cy="150" r="82" fill="#1d1a2b" stroke="#222" stroke-width="3"/><circle cx="150" cy="150" r="54" fill="${c}" opacity="0.6"/>${inner}`;
  },
};

function background(rng, color) {
  const kind = rng.pick(['rays', 'dots', 'hatch', 'plain']);
  if (kind === 'rays') return Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<line x1="150" y1="150" x2="${(150 + Math.cos(a) * 220).toFixed(1)}" y2="${(150 + Math.sin(a) * 220).toFixed(1)}" stroke="${color}" stroke-opacity="0.18" stroke-width="6"/>`; }).join('');
  if (kind === 'dots') return Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<circle cx="${30 + c * 48}" cy="${30 + r * 48}" r="2.5" fill="${color}" opacity="0.25"/>`).join('')).join('');
  if (kind === 'hatch') return Array.from({ length: 12 }, (_, i) => `<line x1="${i * 30 - 60}" y1="300" x2="${i * 30 + 60}" y2="0" stroke="${color}" stroke-opacity="0.12" stroke-width="4"/>`).join('');
  return '';
}

export function generateItemSVG(item) {
  const seed = (Number.isFinite(item.seed) ? item.seed : hashString(String(item.id ?? item.name ?? ''))) >>> 0;
  const rng = createRng(seed || 1);
  const rarity = item.rarityColor || '#9a9a9a';
  const palette = { steel: rng.pick(METALS), wood: rng.pick(WOODS), gem: rng.chance(0.5) ? rarity : rng.pick(GEMS), rarity };
  const variant = rng.int(0, 2);
  const draw = SHAPES[item.category] || SHAPES.artefakt;
  const tilt = rng.int(-9, 9);
  const scale = rng.float(0.86, 1.06).toFixed(3);
  const marks = Array.from({ length: rng.int(0, 3) }, () => {
    const x = rng.int(30, 270); const y = rng.int(30, 270);
    return `<path d="M${x} ${y} l8 -12 l8 12 M${x + 4} ${y - 4} l4 0" stroke="${rarity}" stroke-width="2" fill="none" opacity="0.7"/>`;
  }).join('');
  const bg = background(rng, rarity);
  const gid = `ig-${seed % 1000000}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="Ikona: ${String(item.name).replace(/"/g, '')}">
<defs><radialGradient id="${gid}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${rarity}" stop-opacity="0.45"/><stop offset="1" stop-color="#14110f"/></radialGradient></defs>
<rect width="300" height="300" fill="url(#${gid})"/>${bg}
<rect x="6" y="6" width="288" height="288" fill="none" stroke="${rarity}" stroke-width="4" rx="10"/>
<g transform="translate(150 150) rotate(${tilt}) scale(${scale}) translate(-150 -150)">${draw(variant, palette)}</g>${marks}
</svg>`;
}
