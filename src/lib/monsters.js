// Bestiariusz: generator potworów, własne potwory i ilustracje SVG.
import { createRng, newSeed } from './rng.js';
import { MONSTERS_BASE, MONSTER_MODS } from '../data/items.js';

// Forma sylwetki używana przez rysownik potworów.
export const FORMS = {
  utopiec: 'aquatic', topielec: 'undead', rusalka: 'humanoid', strzyga: 'humanoid', bruxa: 'humanoid',
  upior: 'undead', nekker: 'quadruped', wilkolak: 'quadruped', leszy: 'humanoid', kikimora: 'humanoid',
  endriaga: 'humanoid', ghul: 'humanoid', wiwerna: 'serpent', bazyliszek: 'flying', gryf: 'flying', smok: 'flying',
};

const HABITAT_COLORS = {
  bagno: ['#3f5a3a', '#4f6b3d', '#2f4a40'], cmentarz: ['#5a5a66', '#6e6a78', '#4a4a55'], las: ['#5b4628', '#6a5230', '#3d3a22'],
  gory: ['#6a6a70', '#7a7068', '#505560'], jaskinia: ['#4a3a4a', '#5a4a52', '#3a2e38'], pustkowie: ['#7a6446', '#8a6e4a', '#5e4c33'],
  woda: ['#2f5a7a', '#3a6a8a', '#24485e'],
};

export function habitatPalette(habitat = '') {
  const h = habitat.toLowerCase();
  let key = 'pustkowie';
  if (/bagn|staw|jezior|rzek|wod|topiel/.test(h)) key = 'woda';
  else if (/cmentarz|grob|zamk|zgliszcz|krypt/.test(h)) key = 'cmentarz';
  else if (/las|puszc|drzew/.test(h)) key = 'las';
  else if (/góry|szczyt|skał|pogórz/.test(h)) key = 'gory';
  else if (/jaskin|kopaln|groty/.test(h)) key = 'jaskinia';
  else if (/bagno/.test(h)) key = 'bagno';
  return HABITAT_COLORS[key] || HABITAT_COLORS.pustkowie;
}

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Rysuje sylwetkę potwora w SVG. Kształt, kolory i kolce zależą od formy, siedliska i zagrożenia.
 */
export function generateMonsterSVG(monster) {
  const rng = createRng(monster.seed || monster.name || 1);
  const [c1, c2, c3] = habitatPalette(monster.habitat);
  const eye = monster.eyeColor || (monster.form === 'undead' ? '#9fe3ff' : '#f0c040');
  const spikes = Math.min(10, Math.max(0, Math.round(monster.danger || 1)));
  const uid = `mo${(monster.seed || 1) % 100000}`;
  let body = '';
  const spikeEls = [...Array(spikes)].map((_, i) => {
    const x = 90 + (i * 220) / Math.max(spikes, 1);
    return `<path d="M${x} 180 l6 -26 l6 26 Z" fill="${c3}" stroke="#111" stroke-width="1"/>`;
  }).join('');
  switch (monster.form) {
    case 'quadruped':
      body = `<path d="M70 190 Q60 120 120 130 L220 130 Q270 130 260 185 Z" fill="${c1}" stroke="#111" stroke-width="3"/>`
        + `<ellipse cx="240" cy="120" rx="34" ry="28" fill="${c2}" stroke="#111" stroke-width="3"/>`
        + `<path d="M90 185 L84 250 M125 185 L122 250 M205 185 L210 250 M245 180 L252 250" stroke="#111" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="M70 170 Q30 150 40 110" stroke="${c3}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      break;
    case 'flying':
      body = `<path d="M150 150 Q40 40 20 110 Q90 110 130 170 Z M150 150 Q260 40 280 110 Q210 110 170 170 Z" fill="${c2}" stroke="#111" stroke-width="3"/>`
        + `<ellipse cx="150" cy="170" rx="50" ry="40" fill="${c1}" stroke="#111" stroke-width="3"/>`
        + `<path d="M120 135 Q150 110 180 135 L200 120 L190 150 Z" fill="${c3}" stroke="#111" stroke-width="2"/>`
        + `<path d="M150 210 L150 260 M130 240 L170 240" stroke="#111" stroke-width="6"/>`;
      break;
    case 'serpent':
      body = `<path d="M60 240 Q90 170 140 200 T230 170 Q270 150 250 110" stroke="${c1}" stroke-width="34" fill="none" stroke-linecap="round"/>`
        + `<path d="M60 240 Q90 170 140 200 T230 170 Q270 150 250 110" stroke="#111" stroke-width="2" fill="none" stroke-dasharray="6 10" opacity="0.5"/>`
        + `<ellipse cx="250" cy="100" rx="30" ry="24" fill="${c2}" stroke="#111" stroke-width="3"/>`;
      break;
    case 'aquatic':
      body = `<path d="M150 80 Q230 120 210 200 Q190 260 150 270 Q110 260 90 200 Q70 120 150 80 Z" fill="${c1}" stroke="#111" stroke-width="3"/>`
        + `<path d="M90 200 Q40 220 50 260 M210 200 Q260 220 250 260 M120 255 q-10 20 -20 30 M180 255 q10 20 20 30" stroke="${c2}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      break;
    case 'undead':
      body = `<path d="M110 120 Q150 60 190 120 L220 260 Q150 290 80 260 Z" fill="${c1}" stroke="#111" stroke-width="3" opacity="0.95"/>`
        + `<path d="M130 120 Q150 90 170 120" stroke="${c3}" stroke-width="6" fill="none"/>`
        + `<path d="M80 260 Q100 240 120 260 T160 260 T200 260 T220 260" stroke="${c2}" stroke-width="8" fill="none" opacity="0.6"/>`;
      break;
    default:
      body = `<ellipse cx="150" cy="150" rx="46" ry="62" fill="${c1}" stroke="#111" stroke-width="3"/>`
        + `<path d="M110 200 L92 260 M190 200 L208 260 M120 120 L70 90 M180 120 L230 90" stroke="#111" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="M120 150 Q150 170 180 150" fill="none" stroke="${c3}" stroke-width="6"/>`;
  }
  const headY = monster.form === 'quadruped' ? 120 : monster.form === 'serpent' ? 100 : 80;
  const head = monster.form === 'quadruped' || monster.form === 'serpent' || monster.form === 'flying'
    ? ''
    : `<circle cx="150" cy="${headY}" r="30" fill="${c2}" stroke="#111" stroke-width="3"/>`
      + `<circle cx="138" cy="${headY - 4}" r="5" fill="${eye}" class="eye"/><circle cx="162" cy="${headY - 4}" r="5" fill="${eye}" class="eye"/>`;
  const eyesFor = monster.form === 'quadruped' || monster.form === 'serpent' || monster.form === 'flying'
    ? `<circle cx="${monster.form === 'serpent' ? 262 : 236}" cy="${monster.form === 'serpent' ? 96 : 112}" r="4.5" fill="${eye}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="Ilustracja: ${esc(monster.name)}">
<defs><radialGradient id="g-${uid}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${c2}" stop-opacity="0.55"/><stop offset="1" stop-color="#0d0b0e"/></radialGradient></defs>
<rect width="300" height="300" fill="url(#g-${uid})"/>
<ellipse cx="150" cy="268" rx="110" ry="14" fill="#000" opacity="0.5"/>
${spikeEls}
${body}
${head}
${eyesFor}
</svg>`;
}

function rollStats(rng, danger, mod) {
  const hp = Math.round((10 + danger * 9) * mod.hpMul);
  return {
    punktyZycia: hp,
    obrona: 10 + Math.round(danger * 0.8),
    atak: 3 + danger,
    percepcja: 4 + Math.round(danger / 2),
    odpornosci: rng.int(0, 2) === 0 ? 'brak' : 'częściowa',
  };
}

/** Generuje potwora z bazy bestiariusza. Ten sam seed daje ten sam wynik. */
export function generateMonster(opts = {}) {
  const seed = opts.seed ?? newSeed();
  const rng = createRng(seed);
  const base = opts.baseId ? MONSTERS_BASE.find((m) => m.id === opts.baseId) : rng.pick(MONSTERS_BASE);
  if (!base) throw new Error('Nieznany potwór bazowy.');
  const mod = opts.mod ? MONSTER_MODS.find((m) => m.id === opts.mod) || rng.pick(MONSTER_MODS) : rng.pick(MONSTER_MODS);
  const danger = Math.max(1, Math.min(10, base.danger + mod.dangerAdd));
  const stats = rollStats(rng, danger, mod);
  const monster = {
    id: `mon-${seed.toString(36)}-${rng.int(1000, 9999)}`,
    seed,
    name: mod.name === 'Zwykły' ? base.name : `${base.name} (${mod.name.toLowerCase()})`,
    baseId: base.id,
    custom: false,
    description: `${base.behaviour} ${mod.note.charAt(0).toUpperCase() + mod.note.slice(1)}.`,
    habitat: base.habitat,
    behaviour: base.behaviour,
    danger,
    stats,
    attacks: base.attacks,
    weaknesses: base.weakness,
    resistances: base.resist,
    tactic: base.tactic,
    rewards: {
      korony: danger * 45 + rng.int(0, 60),
      skladniki: [`${rng.pick(['Krew', 'Żółć', 'Serce', 'Ząb', 'Oko'])} ${base.name.toLowerCase()}a`, rng.pick(['Kawałek pancerza', 'Mikstura lecznicza', 'Relikt z kości'])],
      doswiadczenie: danger * 25,
    },
    form: FORMS[base.id] || 'quadruped',
    notes: '',
    createdAt: new Date().toISOString(),
  };
  return monster;
}

/** Walidacja potwora tworzonego ręcznie. Zwraca listę błędów. */
export function validateCustomMonster(data) {
  const errors = [];
  if (!data.name || data.name.trim().length < 2) errors.push('Nazwa potwora jest wymagana (min. 2 znaki).');
  const danger = Number(data.danger);
  if (!Number.isInteger(danger) || danger < 1 || danger > 10) errors.push('Zagrożenie musi być liczbą od 1 do 10.');
  if (!data.habitat?.trim()) errors.push('Podaj siedlisko.');
  if (!data.tactic?.trim()) errors.push('Podaj taktykę walki.');
  return errors;
}

export function createCustomMonster(data) {
  const errors = validateCustomMonster(data);
  if (errors.length) throw new Error(errors.join(' '));
  const seed = newSeed();
  const danger = Number(data.danger);
  const mod = MONSTER_MODS.find((m) => m.id === 'zwykly') || MONSTER_MODS[MONSTER_MODS.length - 1];
  const rng = createRng(seed);
  return {
    id: `mon-own-${seed.toString(36)}`,
    seed,
    name: data.name.trim(),
    baseId: null,
    custom: true,
    description: (data.description || '').trim() || 'Potwór stworzony przez Mistrza Gry.',
    habitat: data.habitat.trim(),
    behaviour: (data.behaviour || '').trim(),
    danger,
    stats: rollStats(rng, danger, mod),
    attacks: (data.attacks || '').split(/\n|;/).map((s) => s.trim()).filter(Boolean),
    weaknesses: (data.weaknesses || '').trim() || 'nieznane',
    resistances: (data.resistances || '').trim() || 'brak',
    tactic: data.tactic.trim(),
    rewards: {
      korony: danger * 45,
      skladniki: (data.rewards || '').split(/\n|;/).map((s) => s.trim()).filter(Boolean),
      doswiadczenie: danger * 25,
    },
    form: data.form || 'quadruped',
    notes: '',
    createdAt: new Date().toISOString(),
  };
}

export const MONSTER_FORMS = [
  { id: 'quadruped', name: 'Czworonóg' }, { id: 'humanoid', name: 'Humanoid' }, { id: 'flying', name: 'Skrzydlaty' },
  { id: 'serpent', name: 'Wąż / gad' }, { id: 'aquatic', name: 'Wodny' }, { id: 'undead', name: 'Nieumarły' },
];
