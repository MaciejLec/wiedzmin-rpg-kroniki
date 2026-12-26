import { generatePortraitSVG, CUSTOM_STYLE_ID } from '../lib/portrait.js';
import { generateMonsterSVG } from '../lib/monsters.js';
import { generateItemSVG } from '../lib/items.js';
import { renderMapSVG } from '../lib/maps.js';
import { svgToPngBlob, downloadBlob, safeFilename } from '../lib/browser-print.js';
import { el, toast } from '../ui/ui.js';

/** Markup portretu postaci: własny obraz (jeśli wgrany) albo wygenerowany SVG. */
export function portraitSVG(character, styleOverride) {
  return generatePortraitSVG(character, {
    style: styleOverride || character.portraitStyle || 'szkic',
    customText: character.portraitCustomText || '',
  }).svg;
}

export function portraitMarkup(character, styleOverride) {
  if (character.portraitCustom) return `<img src="${character.portraitCustom}" alt="Portret: ${(character.name?.full || '').replace(/"/g, '')}">`;
  return portraitSVG(character, styleOverride);
}

export function portraitNode(character, className = 'portrait') {
  const node = el('div', { className, role: 'img', 'aria-label': `Portret: ${character.name?.full || ''}` });
  node.innerHTML = portraitMarkup(character);
  return node;
}

export function svgNode(svgText, className = '') {
  const node = el('div', { className });
  node.innerHTML = svgText;
  return node;
}

/** Pobiera SVG jako PNG. */
export async function downloadSVG(svgText, name, scale = 3, background = '#f3e7c9') {
  try {
    const blob = await svgToPngBlob(svgText, { scale, background });
    downloadBlob(blob, safeFilename(name, 'png'));
    toast('PNG pobrany.', 'success');
  } catch (err) {
    toast(err.message, 'error');
  }
}

/** Zbiera wszystkie wizualizacje projektu potrzebne do pełnej przygody. */
export function buildMedia(project, color = true) {
  const d = project.data;
  const mapSvg = {};
  for (const m of d.maps) mapSvg[m.id] = renderMapSVG(m);
  const portraits = {};
  for (const c of d.characters) portraits[c.id] = c.portraitCustom ? `<img src="${c.portraitCustom}" alt="">` : portraitSVG(c);
  const monsterSvg = {};
  for (const m of d.monsters) monsterSvg[m.id] = generateMonsterSVG(m);
  const itemSvg = {};
  for (const it of d.items) itemSvg[it.id] = generateItemSVG(it);
  return { mapSvg, portraits, monsterSvg, itemSvg, color };
}

export function isCustomStyle(id) {
  return id === CUSTOM_STYLE_ID;
}

export function sectionHead(title, lead = '') {
  return el('header', { className: 'page-head' }, el('h2', { id: 'view-title', className: 'page-title', tabIndex: -1 }, title), lead ? el('p', { className: 'lead' }, lead) : null);
}

export function card(...children) {
  return el('article', { className: 'card' }, ...children);
}
