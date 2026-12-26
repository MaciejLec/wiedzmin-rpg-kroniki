// Generator portretów postaci w SVG – bez API i bez obrazów zastępczych.
// Każdy portret powstaje z seeda postaci, cech wyglądu i profesji, więc każda postać ma własną twarz.
import { createRng } from './rng.js';

export const PORTRAIT_STYLES = [
  { id: 'szkic', name: 'Szkic ołówkiem', paper: '#efe9d8', ink: '#3b3b3b', grey: true, vignette: 0.18, roughen: 2.5 },
  { id: 'tusz', name: 'Rysunek tuszem', paper: '#f6f1e3', ink: '#121212', grey: true, contrast: true, vignette: 0.05, roughen: 1 },
  { id: 'realistyczny', name: 'Realistyczny portret', paper: '#2b2624', ink: '#1a1412', vignette: 0.45, soft: 0.8 },
  { id: 'olej', name: 'Malarstwo olejne', paper: '#5b4a32', ink: '#241a10', vignette: 0.35, texture: true, saturate: 1.35 },
  { id: 'mroczne', name: 'Mroczne fantasy', paper: '#0c0a0d', ink: '#050405', vignette: 0.7, redRim: true, darken: 0.75 },
  { id: 'akwarela', name: 'Akwarela', paper: '#f2ecdf', ink: '#4a4a55', vignette: 0.08, wash: true, roughen: 4 },
  { id: 'komiks', name: 'Komiks', paper: '#f7e9c2', ink: '#0b0b0b', vignette: 0, posterize: true, outline: 4 },
  { id: 'sredniowieczna', name: 'Średniowieczna ilustracja', paper: '#d8c49a', ink: '#3a2412', vignette: 0.3, sepia: true, border: true },
  { id: 'czarnobialy', name: 'Czarno-biały', paper: '#e8e8e8', ink: '#111111', grey: true, vignette: 0.2 },
];

export const CUSTOM_STYLE_ID = 'wlasny';

const HAIR_COLORS = {
  kruczoczarne: '#161416', kasztanowe: '#5a3620', płowe: '#c9a25a', siwe: '#d8d8d8',
  rude: '#a4482a', jasnoblond: '#e6cf8a',
};
const EYE_COLORS = {
  szare: '#7d8891', zielone: '#4f7a4a', błękitne: '#4c7fb0', piwne: '#7a4a22',
  'bursztynowe (kocie)': '#c48a2a', zielononiebieskie: '#3f8a86', czarne: '#151515',
};
const TINTS = [
  [/zielon/i, '#3d6b3a'], [/niebiesk|morsk|granat/i, '#2d5a7a'], [/czerwon|krwist|karmin/i, '#7a1f1f'],
  [/złot|zlot|mosiąd/i, '#b38a2e'], [/fiolet|purpur/i, '#5a3a7a'], [/szar|srebr/i, '#6a6f78'],
];
const STYLE_KEYWORDS = [
  [/mroczn|ciemn|gotyck/i, 'mroczne'], [/akwarel/i, 'akwarela'], [/komiks|comic/i, 'komiks'],
  [/olej|farb/i, 'olej'], [/szkic|ołówk|olowk/i, 'szkic'], [/tusz/i, 'tusz'],
  [/średniow|sredniow|pergamin/i, 'sredniowieczna'], [/czarno|monochrom/i, 'czarnobialy'], [/realist|fotograf/i, 'realistyczny'],
];

/**
 * Dla stylu „własnego” wyciąga z opisu bazowy styl i akcent kolorystyczny (prosta analiza słów kluczowych).
 */
export function interpretCustomStyle(text = '') {
  const base = STYLE_KEYWORDS.find(([re]) => re.test(text))?.[1] || 'olej';
  const accent = TINTS.find(([re]) => re.test(text))?.[1] || null;
  return { base, accent };
}

function resolveStyle(styleId, customText) {
  if (styleId === CUSTOM_STYLE_ID) {
    const { base, accent } = interpretCustomStyle(customText);
    return { ...PORTRAIT_STYLES.find((s) => s.id === base), id: CUSTOM_STYLE_ID, accent };
  }
  return PORTRAIT_STYLES.find((s) => s.id === styleId) || PORTRAIT_STYLES[0];
}

function filterDefs(style, uid, seed) {
  const parts = [];
  const turb = `<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed % 500}" result="noise"/>`;
  let chain = 'SourceGraphic';
  if (style.roughen) {
    parts.push(`${turb}<feDisplacementMap in="${chain}" in2="noise" scale="${style.roughen * 2}" result="rough"/>`);
    chain = 'rough';
  }
  if (style.soft) {
    parts.push(`<feGaussianBlur in="${chain}" stdDeviation="${style.soft}" result="soft"/>`);
    chain = 'soft';
  }
  if (style.wash) {
    parts.push(`${turb}<feDisplacementMap in="${chain}" in2="noise" scale="7" result="wash0"/><feGaussianBlur in="wash0" stdDeviation="0.9" result="wash"/>`);
    chain = 'wash';
  }
  if (style.grey) {
    parts.push(`<feColorMatrix in="${chain}" type="saturate" values="0" result="grey"/>`);
    chain = 'grey';
  }
  if (style.contrast) {
    parts.push(`<feComponentTransfer in="${chain}" result="contrast"><feFuncR type="discrete" tableValues="0 0 0 0.5 1 1"/><feFuncG type="discrete" tableValues="0 0 0 0.5 1 1"/><feFuncB type="discrete" tableValues="0 0 0 0.5 1 1"/></feComponentTransfer>`);
    chain = 'contrast';
  }
  if (style.posterize) {
    parts.push(`<feComponentTransfer in="${chain}" result="poster"><feFuncR type="discrete" tableValues="0 0.33 0.66 1"/><feFuncG type="discrete" tableValues="0 0.33 0.66 1"/><feFuncB type="discrete" tableValues="0 0.33 0.66 1"/></feComponentTransfer>`);
    chain = 'poster';
  }
  if (style.sepia) {
    parts.push(`<feColorMatrix in="${chain}" type="matrix" values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0" result="sepia"/>`);
    chain = 'sepia';
  }
  if (style.darken) {
    parts.push(`<feComponentTransfer in="${chain}" result="dark"><feFuncR type="linear" slope="${style.darken}"/><feFuncG type="linear" slope="${style.darken}"/><feFuncB type="linear" slope="${style.darken}"/></feComponentTransfer>`);
    chain = 'dark';
  }
  if (style.redRim) {
    parts.push(`<feColorMatrix in="${chain}" type="matrix" values="1.2 0 0 0 0.05  0 0.85 0 0 0  0 0 0.85 0 0  0 0 0 1 0" result="red"/>`);
    chain = 'red';
  }
  if (style.texture) {
    parts.push(`<feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves="3" seed="${seed % 300}" result="canvas"/><feColorMatrix in="canvas" type="saturate" values="0" result="canvasGrey"/><feBlend in="${chain}" in2="canvasGrey" mode="multiply" result="tex"/>`);
    chain = 'tex';
  }
  if (style.saturate) {
    parts.push(`<feColorMatrix in="${chain}" type="saturate" values="${style.saturate}" result="sat"/>`);
    chain = 'sat';
  }
  return `<filter id="fx-${uid}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">${parts.join('')}<feMerge><feMergeNode in="${chain}"/></feMerge></filter>`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function faceShape(race, rng) {
  // [szerokość, wysokość, szerokość żuchwy (0.6 szpic – 1.15 szeroka)]
  switch (race.id) {
    case 'krasnolud': return [rng.float(98, 112), rng.float(118, 128), 1.15];
    case 'niziolek': return [rng.float(108, 120), rng.float(108, 118), 1.05];
    case 'elf': return [rng.float(82, 92), rng.float(124, 134), 0.62];
    case 'polelf': return [rng.float(86, 96), rng.float(120, 130), 0.78];
    case 'polork': return [rng.float(100, 110), rng.float(122, 130), 1.1];
    default: return [rng.float(88, 100), rng.float(120, 130), 0.85];
  }
}

function hairCap(cx, top, w, h, color, style) {
  if (style === 'lysy') return `<path d="M${cx - w / 2 + 6} ${top + 40} Q${cx} ${top + 12} ${cx + w / 2 - 6} ${top + 40} Z" fill="${color}" opacity="0.5"/>`;
  return `<path d="M${cx - w / 2 - 4} ${top + h * 0.45} Q${cx - w / 2 - 6} ${top - 8} ${cx} ${top - 10} Q${cx + w / 2 + 6} ${top - 8} ${cx + w / 2 + 4} ${top + h * 0.45} Q${cx + w / 2 - 14} ${top + 18} ${cx} ${top + 14} Q${cx - w / 2 + 14} ${top + 18} ${cx - w / 2 - 4} ${top + h * 0.45} Z" fill="${color}"/>`;
}

function professionAccessories(prof, cx, accent, rng) {
  const ink = '#2a1d12';
  switch (prof.id) {
    case 'mag':
      return `<path d="M${cx - 70} 150 Q${cx - 20} 110 ${cx + 2} 10 Q${cx + 30} 110 ${cx + 70} 150 Z" fill="${accent}" stroke="${ink}" stroke-width="2"/><circle cx="${cx + 2}" cy="10" r="6" fill="#9fd3ff"/>`;
    case 'lowca':
    case 'zlodziej':
      return `<path d="M${cx - 100} 180 Q${cx - 90} 20 ${cx} 10 Q${cx + 90} 20 ${cx + 100} 180 Q${cx + 80} 120 ${cx} 110 Q${cx - 80} 120 ${cx - 100} 180 Z" fill="${accent}" opacity="0.92"/>`;
    case 'bard':
      return `<path d="M${cx - 55} 140 Q${cx} 60 ${cx + 60} 130 Z" fill="${accent}"/><path d="M${cx + 35} 120 Q${cx + 80} 40 ${cx + 62} -5" stroke="#d8c7a0" stroke-width="5" fill="none"/>`;
    case 'kaplan':
      return `<path d="M${cx - 22} 360 L${cx - 10} 480 L${cx - 2} 480 L${cx - 14} 360 Z M${cx + 22} 360 L${cx + 10} 480 L${cx + 2} 480 L${cx + 14} 360 Z" fill="#b38a2e"/><path d="M${cx - 6} 60 L${cx + 6} 60 M${cx} 54 L${cx} 80" stroke="#c9a25a" stroke-width="3"/>`;
    case 'kupiec':
      return `<path d="M${cx - 30} 360 Q${cx} 395 ${cx + 30} 360" stroke="#b38a2e" stroke-width="4" fill="none"/><circle cx="${cx}" cy="395" r="6" fill="#b38a2e"/>`;
    case 'alchemik':
      return `<circle cx="${cx - 26}" cy="176" r="10" fill="#8fb8c9" opacity="0.7" stroke="#333" stroke-width="3"/><circle cx="${cx + 26}" cy="176" r="10" fill="#8fb8c9" opacity="0.7" stroke="#333" stroke-width="3"/>`;
    case 'wiedzmin':
      return `<circle cx="${cx}" cy="380" r="13" fill="#c9cdd2" stroke="#4a4f57" stroke-width="2"/><path d="M${cx} 367 L${cx} 393 M${cx - 13} 380 L${cx + 13} 380" stroke="#4a4f57" stroke-width="2"/>`;
    case 'wojownik':
      return `<path d="M${cx - 110} 340 Q${cx - 100} 300 ${cx - 70} 320 L${cx - 70} 370 Q${cx - 100} 380 ${cx - 110} 340 Z M${cx + 110} 340 Q${cx + 100} 300 ${cx + 70} 320 L${cx + 70} 370 Q${cx + 100} 380 ${cx + 110} 340 Z" fill="#7d7f85" stroke="#2c2c2c" stroke-width="2"/>`;
    default:
      return '';
  }
}

/**
 * Buduje SVG portretu.
 * @param {object} character – postać z generateCharacter()
 * @param {{style?:string, customText?:string}} opts
 * @returns {{svg:string, style:object}}
 */
export function generatePortraitSVG(character, opts = {}) {
  const rng = createRng(character.portraitSeed || character.seed || 1);
  const style = resolveStyle(opts.style || character.portraitStyle || 'szkic', opts.customText || character.portraitCustomText || '');
  const uid = (character.portraitSeed >>> 0) % 1000000 + 1;
  const race = character.race;
  const prof = character.profession;
  const ap = character.appearance || {};
  const cx = 200;
  const headTop = 170;

  const [fw, fh, jaw] = faceShape(race, rng);
  const cy = headTop + fh / 2;
  const isWoman = character.gender === 'k';
  const skin = ap.skin || '#e2b48f';
  const hairColor = Object.entries(HAIR_COLORS).find(([k]) => (ap.hair || '').includes(k))?.[1] || '#4a3a2a';
  const eyeColor = EYE_COLORS[ap.eyes] || '#5a4a3a';
  const isBald = (ap.hair || '').includes('łyse');
  const isCat = (ap.eyes || '').includes('kocie');
  const hasBeard = !isWoman && (race.id === 'krasnolud' ? rng.chance(0.9) : rng.chance(0.35));
  const hairStyle = isBald ? 'lysy' : rng.pick(['krotkie', 'dlugie', 'warkocz', 'krotkie']);
  const clothPalette = ['#4a3526', '#2e3b2c', '#3a2f44', '#5b2a24', '#2f3e4f', '#6b5a3c', '#3c3c3c'];
  const cloth = style.accent || rng.pick(clothPalette);
  const alignmentTone = { dobry: '#d7b25a', zly: '#7a1f1f', neutralny: '#4a5a6a', niejednoznaczny: '#4d3b5c' }[character.alignment?.id] || '#3a3a3a';
  const bgAccent = style.accent || alignmentTone;
  const mouth = { dobry: 'M168 300 Q200 318 232 300', zly: 'M170 302 Q200 292 232 304', neutralny: 'M172 302 L228 302', niejednoznaczny: 'M170 303 Q200 306 230 296' }[character.alignment?.id] || 'M172 302 L228 302';
  const eyeRx = race.id === 'elf' ? 11 : 9;
  const eyeRy = race.id === 'elf' ? 4.5 : 5.5;
  const eyeY = cy - fh * 0.08;
  const eyeDx = fw * 0.27;
  const ears = race.ears === 'pointed' || race.ears === 'slightly-pointed'
    ? `<path d="M${cx - fw / 2 + 2} ${cy - 8} L${cx - fw / 2 - 26} ${cy - 30} L${cx - fw / 2 + 4} ${cy + 16} Z M${cx + fw / 2 - 2} ${cy - 8} L${cx + fw / 2 + 26} ${cy - 30} L${cx + fw / 2 - 4} ${cy + 16} Z" fill="${skin}" stroke="#3a2a1c" stroke-width="1.5"/>`
    : `<ellipse cx="${cx - fw / 2}" cy="${cy}" rx="10" ry="16" fill="${skin}" stroke="#3a2a1c" stroke-width="1.5"/><ellipse cx="${cx + fw / 2}" cy="${cy}" rx="10" ry="16" fill="${skin}" stroke="#3a2a1c" stroke-width="1.5"/>`;
  const tusks = race.ears === 'round-tusked' ? `<path d="M${cx - 18} ${cy + fh * 0.36} L${cx - 22} ${cy + fh * 0.28} L${cx - 12} ${cy + fh * 0.36} Z M${cx + 18} ${cy + fh * 0.36} L${cx + 22} ${cy + fh * 0.28} L${cx + 12} ${cy + fh * 0.36} Z" fill="#f1ead0"/>` : '';

  const faceTop = cy - fh / 2;
  const faceBottom = cy + fh / 2;
  const faceShadowD = `M${cx} ${faceTop} C${cx + fw / 2} ${faceTop} ${cx + fw / 2} ${cy + fh * 0.1} ${cx + fw * jaw * 0.3} ${faceBottom} L${cx} ${faceBottom} Z`;
  const neckShadow = `M${cx - 30} ${faceBottom - 6} L${cx + 30} ${faceBottom - 6} L${cx + 34} ${faceBottom + 26} L${cx - 34} ${faceBottom + 26} Z`;
  const lipColor = race.id === 'polork' ? '#7d4a3a' : '#a05a4c';
  const lipsD = `M${cx - 14} 302 Q${cx - 7} 296 ${cx} 298 Q${cx + 7} 296 ${cx + 14} 302 Q${cx} 308 ${cx - 14} 302 Z`;
  const faceD = `M${cx} ${faceTop} C${cx + fw / 2} ${faceTop} ${cx + fw / 2} ${cy + fh * 0.1} ${cx + fw * jaw * 0.3} ${faceBottom} L${cx - fw * jaw * 0.3} ${faceBottom} C${cx - fw / 2} ${cy + fh * 0.1} ${cx - fw / 2} ${faceTop} ${cx} ${faceTop} Z`;

  const marks = [];
  const mark = ap.mark || '';
  if (mark.includes('blizna przez')) marks.push(`<path d="M${cx + fw * 0.22} ${eyeY - 14} L${cx + fw * 0.18} ${cy + 22}" stroke="#7a3b2a" stroke-width="2.5" stroke-linecap="round"/>`);
  if (mark.includes('blizna po')) marks.push(`<path d="M${cx - fw * 0.3} ${cy + 10} l10 -4 l-2 8 l8 -2" stroke="#7a3b2a" stroke-width="2" fill="none"/>`);
  if (mark.includes('pieprzyk')) marks.push(`<circle cx="${cx + 14}" cy="${cy + 40}" r="2.4" fill="#2a1a10"/>`);
  if (mark.includes('piegi')) marks.push([...Array(9)].map(() => `<circle cx="${cx + rng.float(-fw * 0.3, fw * 0.3)}" cy="${cy + rng.float(0, 22)}" r="1.4" fill="#8a5a3a" opacity="0.7"/>`).join(''));
  if (mark.includes('oparzenie')) marks.push(`<ellipse cx="${cx - fw * 0.25}" cy="${cy + 18}" rx="12" ry="8" fill="#9a4a2a" opacity="0.35"/>`);
  if (mark.includes('tatuaż')) marks.push(`<path d="M${cx - 30} 360 l8 -6 l8 6 l-8 6 Z M${cx + 14} 368 l8 -6 l8 6 l-8 6 Z" fill="none" stroke="#2a3a6a" stroke-width="2"/>`);
  if (mark.includes('kolczyk')) marks.push(`<circle cx="${cx + fw / 2 + 6}" cy="${cy + 14}" r="3" fill="none" stroke="#d7b25a" stroke-width="2"/>`);
  if (mark.includes('brak zęba')) marks.push(`<rect x="${cx + 8}" y="296" width="8" height="6" fill="${skin}"/>`);
  if (mark.includes('złamany nos')) marks.push(`<path d="M${cx + 4} ${cy - 2} L${cx - 2} ${cy + 6}" stroke="#5a3a2a" stroke-width="2"/>`);

  const age = character.age || 30;
  const wrinkles = age > 50 ? `<path d="M${cx - fw * 0.38} ${eyeY - 14} l-6 -3 M${cx + fw * 0.38} ${eyeY - 14} l6 -3 M${cx - 22} ${eyeY - 22} q22 -4 44 0" stroke="#5a3a2a" stroke-width="1.2" fill="none" opacity="0.6"/>` : '';

  const beard = hasBeard
    ? `<path d="M${cx - fw * 0.5} ${cy + 6} Q${cx - fw * 0.42} ${faceBottom + (race.id === 'krasnolud' ? 48 : 22)} ${cx} ${faceBottom + (race.id === 'krasnolud' ? 54 : 26)} Q${cx + fw * 0.42} ${faceBottom + (race.id === 'krasnolud' ? 48 : 22)} ${cx + fw * 0.5} ${cy + 6} Q${cx + fw * 0.35} ${cy + 18} ${cx} ${cy + 22} Q${cx - fw * 0.35} ${cy + 18} ${cx - fw * 0.5} ${cy + 6} Z" fill="${hairColor}" opacity="0.92"/>`
    : '';

  const hairBack = isBald ? '' : hairStyle === 'dlugie'
    ? `<path d="M${cx - fw / 2 - 6} ${cy - 30} Q${cx - fw / 2 - 16} ${cy + 80} ${cx - fw / 2 + 4} ${cy + 130} L${cx + fw / 2 - 4} ${cy + 130} Q${cx + fw / 2 + 16} ${cy + 80} ${cx + fw / 2 + 6} ${cy - 30} Z" fill="${hairColor}"/>`
    : hairStyle === 'warkocz'
      ? `<path d="M${cx + 4} ${cy - 10} Q${cx + 16} ${cy + 60} ${cx + 4} ${cy + 130}" stroke="${hairColor}" stroke-width="14" fill="none" stroke-linecap="round"/>`
      : '';
  const strands = isBald ? '' : [...Array(4)].map((_, i) => {
    const x = cx - fw / 2 + 10 + i * (fw / 4.5);
    return `<path d="M${x.toFixed(1)} ${faceTop + 6} Q${(x + rng.float(-6, 6)).toFixed(1)} ${faceTop + 22} ${(x + rng.float(-4, 4)).toFixed(1)} ${faceTop + 34}" stroke="${hairColor}" stroke-width="1.6" fill="none" opacity="0.55"/>`;
  }).join('');
  const hairTop = isBald ? '' : hairCap(cx, faceTop, fw, fh, hairColor, 'krotkie') + strands;

  const eyeOne = (x) => {
    const iris = isCat
      ? `<ellipse cx="${x}" cy="${eyeY}" rx="3.6" ry="4.6" fill="${eyeColor}"/><ellipse cx="${x}" cy="${eyeY}" rx="1.2" ry="4" fill="#0a0a0a"/>`
      : `<circle cx="${x}" cy="${eyeY}" r="4" fill="${eyeColor}"/><circle cx="${x}" cy="${eyeY}" r="1.8" fill="#0a0a0a"/>`;
    return `<ellipse cx="${x}" cy="${eyeY}" rx="${eyeRx}" ry="${eyeRy}" fill="#f7efe2" stroke="#3a2a1c" stroke-width="1.2"/>${iris}<path d="M${x - eyeRx} ${eyeY - 1} Q${x} ${eyeY - eyeRy - 3} ${x + eyeRx} ${eyeY - 1}" stroke="#2a1d12" stroke-width="2" fill="none"/>`;
  };
  const brow = (x, dir) => `<path d="M${x - 12} ${eyeY - 12} Q${x} ${eyeY - 18 - dir * 2} ${x + 12} ${eyeY - 12}" stroke="${hairColor}" stroke-width="${isWoman ? 2.5 : 4.2}" fill="none" stroke-linecap="round"/>`;

  const bodyWidth = race.id === 'krasnolud' ? 160 : race.id === 'niziolek' ? 120 : 140;
  const body = `<path d="M${cx - bodyWidth} 520 Q${cx - bodyWidth + 4} 380 ${cx - 50} 352 L${cx} 340 L${cx + 50} 352 Q${cx + bodyWidth - 4} 380 ${cx + bodyWidth} 520 Z" fill="${cloth}" stroke="#1d1410" stroke-width="2.5"/>`
    + `<path d="M${cx - 30} 352 L${cx} 410 L${cx + 30} 352" fill="none" stroke="#1d1410" stroke-width="2" opacity="0.6"/>`;
  const neck = `<path d="M${cx - 26} 300 L${cx - 30} 360 L${cx + 30} 360 L${cx + 26} 300 Z" fill="${skin}" stroke="#3a2a1c" stroke-width="1.5"/>`;
  const sword = prof.id === 'wiedzmin' || prof.id === 'wojownik'
    ? `<path d="M${cx + 90} 500 L${cx + 150} 250" stroke="#2a2a2a" stroke-width="7" stroke-linecap="round"/><path d="M${cx + 140} 270 L${cx + 160} 236" stroke="#8a8f96" stroke-width="5"/><path d="M${cx + 133} 280 L${cx + 170} 270" stroke="#4a4f57" stroke-width="6" stroke-linecap="round"/>`
    : '';

  const bg = `<radialGradient id="bg-${uid}" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="${bgAccent}" stop-opacity="0.55"/><stop offset="1" stop-color="${style.paper}"/></radialGradient>`;
  const vignette = style.vignette ? `<radialGradient id="vg-${uid}" cx="50%" cy="50%" r="70%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${style.vignette}"/></radialGradient>` : '';
  const border = style.border ? `<rect x="10" y="10" width="380" height="500" fill="none" stroke="${style.ink}" stroke-width="3"/><rect x="18" y="18" width="364" height="484" fill="none" stroke="${style.ink}" stroke-width="1"/>` : '';
  const hatch = style.grey || style.id === 'szkic'
    ? `<pattern id="ht-${uid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="6" stroke="${style.ink}" stroke-width="0.6" opacity="0.25"/></pattern>`
    : '';
  const hatchRect = hatch ? `<rect width="400" height="520" fill="url(#ht-${uid})"/>` : '';
  const bgDeco = prof.id === 'mag' || prof.id === 'kaplan' ? `<circle cx="200" cy="140" r="150" fill="none" stroke="${style.ink}" stroke-width="1" opacity="0.2"/><circle cx="200" cy="140" r="130" fill="none" stroke="${style.ink}" stroke-width="0.7" stroke-dasharray="4 6" opacity="0.2"/>` : '';

  const outline = style.outline ? `stroke-width="${style.outline}"` : '';
  const nameTag = `<rect x="70" y="486" width="260" height="28" rx="4" fill="${style.paper}" opacity="0.9" stroke="${style.ink}" stroke-width="1"/><text x="200" y="506" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="14" fill="${style.ink}">${esc(character.name?.full || '')}</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" width="400" height="520" role="img" aria-label="Portret: ${esc(character.name?.full || 'postać')}">
<defs>${bg}${vignette}${hatch}${filterDefs(style, uid, character.portraitSeed || 1)}</defs>
<rect width="400" height="520" fill="${style.paper}"/>
<rect width="400" height="520" fill="url(#bg-${uid})"/>
${hatchRect}
<g filter="url(#fx-${uid})" ${outline ? `stroke="${style.ink}" ${outline} stroke-linejoin="round"` : `stroke="${style.ink}" stroke-linejoin="round"`}>
${bgDeco}
${sword}
${body}
${professionAccessories(prof, cx, style.accent || bgAccent, rng)}
${hairBack}
${neck}
${ears}
<path d="${neckShadow}" fill="#2a1a10" opacity="0.22"/>
<path d="${faceD}" fill="${skin}"/>
<path d="${faceShadowD}" fill="#2a1a10" opacity="0.14"/>
<ellipse cx="${cx - eyeDx}" cy="${eyeY - 9}" rx="${eyeRx + 3}" ry="3" fill="#2a1a10" opacity="0.10"/>
<ellipse cx="${cx + eyeDx}" cy="${eyeY - 9}" rx="${eyeRx + 3}" ry="3" fill="#2a1a10" opacity="0.10"/>
${tusks}
${beard}
${hairTop}
${brow(cx - eyeDx, 1)}${brow(cx + eyeDx, -1)}
${eyeOne(cx - eyeDx)}${eyeOne(cx + eyeDx)}
<path d="M${cx} ${eyeY + 6} L${cx - 4} ${cy + 22} Q${cx} ${cy + 26} ${cx + 4} ${cy + 22}" fill="none" stroke="#3a2a1c" stroke-width="1.6"/>
<path d="${lipsD}" fill="${lipColor}" opacity="0.85"/>
<path d="${mouth}" fill="none" stroke="#4a1f18" stroke-width="1.8" stroke-linecap="round"/>
${wrinkles}
${marks.join('')}
</g>
${vignette ? `<rect width="400" height="520" fill="url(#vg-${uid})"/>` : ''}
${border}
${nameTag}
</svg>`;
  return { svg, style };
}
