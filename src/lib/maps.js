// Generator map fantasy w SVG. Dwa tryby: teren otwarty (świat, region, las, góry, pole bitwy)
// oraz plan zabudowy (miasto, wioska, zamek, ruiny, loch, jaskinia).
import { createRng, newSeed } from './rng.js';

export const MAP_TYPES = [
  { id: 'swiat', name: 'Świat', mode: 'outdoor', weights: { miasto: 3, zamek: 2, ruiny: 2, wioska: 3, punkt: 2, jaskinia: 1 } },
  { id: 'region', name: 'Region', mode: 'outdoor', weights: { miasto: 2, wioska: 4, zamek: 1, ruiny: 2, punkt: 2, jaskinia: 1 } },
  { id: 'krolestwo', name: 'Królestwo', mode: 'outdoor', weights: { miasto: 3, zamek: 3, wioska: 3, ruiny: 1, punkt: 1 } },
  { id: 'miasto', name: 'Miasto', mode: 'city', weights: {} },
  { id: 'wioska', name: 'Wioska', mode: 'village', weights: {} },
  { id: 'las', name: 'Las', mode: 'outdoor', weights: { wioska: 2, punkt: 3, ruiny: 2, jaskinia: 1 } },
  { id: 'gory', name: 'Góry', mode: 'outdoor', weights: { jaskinia: 3, zamek: 2, punkt: 2, ruiny: 1 } },
  { id: 'jaskinia', name: 'Jaskinia', mode: 'cave', weights: {} },
  { id: 'zamek', name: 'Zamek', mode: 'castle', weights: {} },
  { id: 'ruiny', name: 'Ruiny', mode: 'dungeon', weights: {} },
  { id: 'loch', name: 'Loch', mode: 'dungeon', weights: {} },
  { id: 'pole-bitwy', name: 'Pole bitwy', mode: 'outdoor', weights: { ruiny: 2, punkt: 4, wioska: 1 } },
];

export const MAP_SIZES = [
  { id: 'mala', name: 'Mała', scale: 0.8, locations: 4 },
  { id: 'srednia', name: 'Średnia', scale: 1, locations: 6 },
  { id: 'duza', name: 'Duża', scale: 1.4, locations: 9 },
];

export const MAP_STYLES = [
  { id: 'pergamin', name: 'Stary pergamin', paper: '#e8d3a1', ink: '#3b2a18', water: '#8fb3b8', forest: '#5f7a4b', mountain: '#8b7a62', road: '#7a5a33', grid: '#6b4f2a' },
  { id: 'reczna', name: 'Ręcznie rysowana', paper: '#efe6cf', ink: '#2b2622', water: '#a9c4c4', forest: '#6e8a5a', mountain: '#7d6f5f', road: '#6b5a4a', grid: '#8a7a64', sketch: true },
  { id: 'kolorowa', name: 'Kolorowa fantasy', paper: '#dfe9c4', ink: '#2a2415', water: '#4a9ed6', forest: '#2f8a3f', mountain: '#9a7a52', road: '#c9824a', grid: '#7aa05a' },
  { id: 'czarnobiala', name: 'Czarno-biała', paper: '#ffffff', ink: '#000000', water: '#ffffff', forest: '#000000', mountain: '#000000', road: '#000000', grid: '#777777', mono: true },
  { id: 'taktyczna', name: 'Taktyczna', paper: '#2a3326', ink: '#c8d7b8', water: '#3b5b6a', forest: '#3f5a33', mountain: '#5a5f55', road: '#9aa98a', grid: '#4b5a44', grid2: true },
];

export const LOCATION_KINDS = {
  miasto: { label: 'Miasto', icon: 'city' },
  wioska: { label: 'Wioska', icon: 'village' },
  zamek: { label: 'Zamek', icon: 'castle' },
  ruiny: { label: 'Ruiny', icon: 'ruin' },
  jaskinia: { label: 'Jaskinia', icon: 'cave' },
  punkt: { label: 'Miejsce kultu / obóz', icon: 'shrine' },
};

export const POI_TYPES = ['Skrzynia z łupem', 'Tropy potwora', 'Pułapka', 'Ołtarz', 'Ciało przy drodze', 'Stary grobowiec', 'Zrujnowany most', 'Pieczara', 'Kamień runiczny', 'Obóz bandytów'];
const PREFIX = ['Wy', 'Kro', 'Bel', 'Tre', 'Ard', 'Lan', 'Kae', 'Vel', 'Sko', 'Dun', 'Ost', 'Mor', 'Brok', 'Cin', 'Ash', 'Gwin'];
const MIDDLE = ['zim', 'ten', 'ar', 'bro', 'mir', 'vel', 'lan', 'kel', 'dor', 'sew', 'nok', 'wal'];
const SUFFIX = ['a', 'ow', 'ica', 'grad', 'dor', 'burg', 'sk', 'ia', 'wyk', 'mar'];
const ROOM_KINDS_DUNGEON = ['Wejście', 'Arsenał', 'Kaplica', 'Więzienie', 'Laboratorium', 'Skarbiec', 'Sala tronowa', 'Kanały', 'Magazyn', 'Kwatera straży', 'Krypta', 'Ołtarz'];
const BUILDING_KINDS_CITY = ['Karczma', 'Kuźnia', 'Świątynia', 'Targ', 'Dom', 'Dom', 'Dom', 'Posterunek', 'Warsztat alchemika', 'Przytułek', 'Magazyn'];
const ROOM_KINDS_CASTLE = ['Koszary', 'Kaplica', 'Zbrojownia', 'Kuchnia', 'Piwnice', 'Sala rycerska', 'Wieża strażnicza', 'Stajnie', 'Skarbiec'];

export function generatePlaceName(rng) {
  return rng.pick(PREFIX) + rng.pick(MIDDLE) + rng.pick(SUFFIX);
}

const typeById = (id) => MAP_TYPES.find((t) => t.id === id) || MAP_TYPES[0];
const styleById = (id) => MAP_STYLES.find((s) => s.id === id) || MAP_STYLES[0];
const sizeById = (id) => MAP_SIZES.find((s) => s.id === id) || MAP_SIZES[1];

// ---------- Teren otwarty ----------

function heightAt(x, y, bumps) {
  let h = 0.3;
  for (const b of bumps) {
    const dx = x - b.x;
    const dy = y - b.y;
    h += b.a * Math.exp(-(dx * dx + dy * dy) / (2 * b.s * b.s));
  }
  return h;
}

function buildOutdoor(rng, type, size, detail, W, H, locationCount, scenarioNames) {
  const bumps = Array.from({ length: rng.int(7, 12) }, () => ({
    x: rng.float(0, W), y: rng.float(0, H), a: rng.float(0.35, 0.8), s: rng.float(W * 0.06, W * 0.16),
  }));
  const cell = 25;
  const cells = [];
  for (let y = 0; y <= H; y += cell) {
    for (let x = 0; x <= W; x += cell) {
      const h = heightAt(x, y, bumps);
      cells.push({ x, y, h });
    }
  }
  const mountainThreshold = type.id === 'gory' ? 0.6 : 0.78;
  const mountains = cells
    .filter((c) => c.h > mountainThreshold && c.x > 20 && c.x < W - 20 && c.y > 20 && c.y < H - 20)
    .sort((a, b) => b.h - a.h)
    .slice(0, Math.round(120 * size.scale * (detail === 3 ? 1.4 : detail === 1 ? 0.6 : 1)))
    .map((c) => ({ x: c.x + rng.float(-8, 8), y: c.y + rng.float(-8, 8), s: rng.float(9, 16) }));

  const forestChance = type.id === 'las' ? 0.85 : 0.2 * detail / 2;
  const forests = [];
  for (const c of cells) {
    if (c.h > 0.4 && c.h < 0.72 && rng.chance(forestChance * 0.45)) {
      forests.push({ x: c.x + rng.float(-6, 6), y: c.y + rng.float(-6, 6), r: rng.float(4, 7) });
    }
  }

  const lakes = Array.from({ length: rng.int(1, 3) }, () => {
    const cx = rng.float(W * 0.15, W * 0.85);
    const cy = rng.float(H * 0.15, H * 0.85);
    const rx = rng.float(30, 60) * size.scale;
    const ry = rx * rng.float(0.5, 0.8);
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const r = rng.float(0.82, 1.12);
      return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
    });
    return { cx, cy, pts };
  });

  // Rzeki: od wysokiego punktu w dół po najniższych sąsiadach.
  const rivers = [];
  const sources = cells.filter((c) => c.h > 0.7).sort(() => rng.next() - 0.5).slice(0, detail + 1);
  for (const src of sources) {
    const pts = [[src.x, src.y]];
    let cur = src;
    for (let step = 0; step < 140; step++) {
      const neigh = cells.filter((c) => Math.abs(c.x - cur.x) <= cell && Math.abs(c.y - cur.y) <= cell && (c.x !== cur.x || c.y !== cur.y));
      if (!neigh.length) break;
      neigh.sort((a, b) => (a.h + rng.next() * 0.05) - (b.h + rng.next() * 0.05));
      cur = neigh[0];
      pts.push([cur.x, cur.y]);
      if (cur.x <= 0 || cur.y <= 0 || cur.x >= W || cur.y >= H || cur.h < 0.25) break;
    }
    if (pts.length > 4) rivers.push(pts);
  }

  // Lokacje z minimalnym odstępem.
  const minDist = (Math.min(W, H) / Math.sqrt(locationCount)) * 0.75;
  const locations = [];
  let guard = 0;
  while (locations.length < locationCount && guard++ < 2000) {
    const x = rng.float(60, W - 60);
    const y = rng.float(60, H - 60);
    if (locations.some((l) => Math.hypot(l.x - x, l.y - y) < minDist)) continue;
    if (lakes.some((l) => Math.hypot(l.cx - x, l.cy - y) < 40)) continue;
    const kind = rng.pickWeighted(Object.keys(type.weights), Object.values(type.weights));
    locations.push({ x, y, kind, name: '', desc: '' });
  }
  locations.forEach((loc, i) => {
    const base = generatePlaceName(rng);
    const nameFromScenario = scenarioNames?.[i];
    if (nameFromScenario) loc.name = nameFromScenario;
    else if (loc.kind === 'ruiny') loc.name = `Ruiny ${base}`;
    else if (loc.kind === 'zamek') loc.name = `Zamek ${base}`;
    else if (loc.kind === 'jaskinia') loc.name = `Jaskinia ${base}`;
    else if (loc.kind === 'punkt') loc.name = `Kapliczka ${base}`;
    else loc.name = base;
    loc.id = `loc-${i + 1}`;
  });

  // Drogi: minimalne drzewo rozpinające + jedna pętla.
  const roads = mstEdges(locations);
  if (locations.length > 4) {
    const a = rng.int(0, locations.length - 1);
    const b = rng.int(0, locations.length - 1);
    if (a !== b && !roads.some(([i, j]) => (i === a && j === b) || (i === b && j === a))) roads.push([a, b]);
  }

  return { bumps, mountains, forests, lakes, rivers, locations, roads, extra: { wiosna: false } };
}

function mstEdges(points) {
  if (points.length < 2) return [];
  const inTree = new Set([0]);
  const edges = [];
  while (inTree.size < points.length) {
    let best = null;
    for (const i of inTree) {
      for (let j = 0; j < points.length; j++) {
        if (inTree.has(j)) continue;
        const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
        if (!best || d < best.d) best = { i, j, d };
      }
    }
    inTree.add(best.j);
    edges.push([best.i, best.j]);
  }
  return edges;
}

// ---------- Plany zabudowy ----------

function rectsOverlap(a, b, pad = 0) {
  return !(a.x + a.w + pad <= b.x || b.x + b.w + pad <= a.x || a.y + a.h + pad <= b.y || b.y + b.h + pad <= a.y);
}

function buildCity(rng, W, H, detail, village) {
  const margin = 60;
  const cols = village ? rng.int(2, 3) : rng.int(3, 5);
  const rows = village ? rng.int(2, 3) : rng.int(3, 4);
  const xs = Array.from({ length: cols + 1 }, (_, i) => margin + ((W - 2 * margin) * i) / cols);
  const ys = Array.from({ length: rows + 1 }, (_, i) => margin + ((H - 2 * margin) * i) / rows);
  const streets = [];
  xs.forEach((x) => streets.push({ x1: x, y1: margin, x2: x, y2: H - margin }));
  ys.forEach((y) => streets.push({ x1: margin, y1: y, x2: W - margin, y2: y }));
  const buildings = [];
  const squareCol = Math.floor(cols / 2);
  const squareRow = Math.floor(rows / 2);
  const plaza = { x: xs[squareCol] + 6, y: ys[squareRow] + 6, w: xs[squareCol + 1] - xs[squareCol] - 12, h: ys[squareRow + 1] - ys[squareRow] - 12, kind: 'Plac', label: 'Plac targowy', shape: 'plaza' };
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const bx = xs[c] + 6;
      const by = ys[r] + 6;
      const bw = xs[c + 1] - xs[c] - 12;
      const bh = ys[r + 1] - ys[r] - 12;
      if (c === squareCol && r === squareRow) continue;
      const splits = rng.chance(0.5) ? 2 : 1;
      for (let s = 0; s < splits; s++) {
        const w = splits === 2 ? (bw - 4) / 2 : bw;
        const x = bx + (splits === 2 ? s * (w + 4) : 0);
        const h = bh;
        buildings.push({ x, y: by, w, h, kind: 'budynek', label: '', shape: 'rect' });
      }
    }
  }
  const named = rng.shuffle(buildings).slice(0, Math.min(buildings.length, 4 + detail * 2));
  const used = BUILDING_KINDS_CITY;
  named.forEach((b, i) => {
    b.label = village && i === 0 ? 'Karczma' : rng.pick(used);
    b.kind = b.label.toLowerCase();
  });
  if (!village) {
    buildings.push({ ...plaza, shape: 'plaza' });
  } else {
    buildings.push({ ...plaza, label: 'Studnia', shape: 'well' });
  }
  // Mury i bramy.
  const wall = { x: margin - 22, y: margin - 22, w: W - 2 * margin + 44, h: H - 2 * margin + 44 };
  const gates = [
    { x: W / 2, y: wall.y }, { x: W / 2, y: wall.y + wall.h }, { x: wall.x, y: H / 2 }, { x: wall.x + wall.w, y: H / 2 },
  ];
  return { streets, buildings, wall: village ? null : wall, gates, rooms: [] };
}

function buildCastle(rng, W, H, detail) {
  const wall = { x: 90, y: 80, w: W - 180, h: H - 160 };
  const towers = [
    { x: wall.x, y: wall.y }, { x: wall.x + wall.w, y: wall.y },
    { x: wall.x, y: wall.y + wall.h }, { x: wall.x + wall.w, y: wall.y + wall.h },
  ];
  const keep = { x: W / 2 - 120, y: H / 2 - 110, w: 240, h: 220, kind: 'Donżon', label: 'Donżon', shape: 'rect' };
  const rooms = [];
  const kinds = rng.shuffle(ROOM_KINDS_CASTLE).slice(0, 4 + detail);
  kinds.forEach((label, i) => {
    const w = rng.float(110, 170);
    const h = rng.float(70, 110);
    let placed = null;
    for (let t = 0; t < 80 && !placed; t++) {
      const cand = { x: rng.float(wall.x + 30, wall.x + wall.w - w - 30), y: rng.float(wall.y + 30, wall.y + wall.h - h - 30), w, h };
      if (!rectsOverlap(cand, keep, 14) && !rooms.some((r) => rectsOverlap(cand, r, 14))) placed = cand;
    }
    if (placed) rooms.push({ ...placed, kind: label.toLowerCase(), label, shape: 'rect' });
  });
  return { wall, towers, keep, rooms, streets: [], buildings: [], gates: [{ x: W / 2, y: wall.y + wall.h }], corridors: [] };
}

function buildDungeon(rng, W, H, detail, cave) {
  const count = 7 + detail * 2 + rng.int(0, 2);
  const rooms = [];
  let guard = 0;
  while (rooms.length < count && guard++ < 1500) {
    const w = cave ? rng.float(70, 150) : rng.float(80, 170);
    const h = cave ? rng.float(60, 120) : rng.float(60, 120);
    const cand = { x: rng.float(40, W - w - 40), y: rng.float(40, H - h - 40), w, h };
    if (rooms.some((r) => rectsOverlap(cand, r, 24))) continue;
    rooms.push({ ...cand, shape: cave ? 'ellipse' : 'rect', kind: '', label: '' });
  }
  const labels = rng.shuffle(cave ? ['Pieczara', 'Jezioro w podziemiach', 'Gniazdo', 'Ścieżka', 'Komora', 'Szczelina', 'Kopiec'] : ROOM_KINDS_DUNGEON);
  rooms.forEach((r, i) => {
    r.label = i === 0 ? (cave ? 'Wejście do jaskini' : 'Wejście') : labels[i % labels.length];
    r.kind = r.label.toLowerCase();
  });
  // Korytarze: MST po środkach pokojów, prowadzone w kształcie litery L.
  const centers = rooms.map((r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 }));
  const corridors = mstEdges(centers).map(([i, j]) => {
    const a = centers[i];
    const b = centers[j];
    return [{ x1: a.x, y1: a.y, x2: b.x, y2: a.y }, { x1: b.x, y1: a.y, x2: b.x, y2: b.y }];
  }).flat();
  return { rooms, corridors, streets: [], buildings: [], gates: [], wall: null, towers: [] };
}

// ---------- Publiczne API ----------

/**
 * Tworzy mapę jako dane (bez renderowania). Ten sam seed i parametry = ta sama mapa.
 */
export function generateMap(opts = {}) {
  const seed = opts.seed ?? newSeed();
  const rng = createRng(seed);
  const type = typeById(opts.type);
  const size = sizeById(opts.size);
  const detail = Math.min(3, Math.max(1, Number(opts.detail) || 2));
  const style = styleById(opts.style);
  const W = Math.round(1000 * size.scale);
  const H = Math.round(700 * size.scale);
  const locationCount = Number.isInteger(opts.locationCount) ? opts.locationCount : size.locations;
  const common = {
    id: `map-${seed.toString(36)}-${rng.int(1000, 9999)}`,
    seed,
    type: type.id,
    typeName: type.name,
    mode: type.mode,
    size: size.id,
    sizeName: size.name,
    detail,
    style: style.id,
    styleName: style.name,
    grid: opts.grid !== false,
    showNames: opts.names !== false,
    showPois: opts.pois !== false,
    title: opts.title || `${type.name} ${rng.int(100, 999)}`,
    width: W,
    height: H,
    markers: [],
    pois: [],
    scenarioId: opts.scenarioId || null,
    createdAt: new Date().toISOString(),
  };
  let data;
  if (type.mode === 'outdoor') {
    data = buildOutdoor(rng, type, size, detail, W, H, locationCount, opts.scenarioNames);
  } else if (type.mode === 'city') {
    data = buildCity(rng, W, H, detail, false);
  } else if (type.mode === 'village') {
    data = buildCity(rng, W, H, detail, true);
  } else if (type.mode === 'castle') {
    data = buildCastle(rng, W, H, detail);
  } else if (type.mode === 'cave') {
    data = buildDungeon(rng, W, H, detail, true);
  } else {
    data = buildDungeon(rng, W, H, detail, false);
  }

  const map = { ...common, ...data };
  if (type.mode === 'outdoor' && opts.scenarioNames) {
    map.locations = map.locations.map((l, i) => ({ ...l, name: opts.scenarioNames[i] || l.name }));
  }
  if (common.showPois) {
    const count = detail + 1;
    map.pois = Array.from({ length: count }, (_, i) => {
      const p = type.mode === 'outdoor'
        ? { x: rng.float(60, W - 60), y: rng.float(60, H - 60) }
        : { x: rng.float(80, W - 80), y: rng.float(80, H - 80) };
      return { id: `poi-${i + 1}`, x: p.x, y: p.y, label: rng.pick(POI_TYPES), icon: 'poi' };
    });
  }
  return map;
}

/** Ustala nazwy miejsc z listy (np. z lokacji scenariusza) – nowa mapa z tymi samymi danymi. */
export function renameLocations(map, names) {
  return { ...map, locations: map.locations.map((l, i) => ({ ...l, name: names[i] ?? l.name })) };
}

/** Dodaje znacznik; zwraca nową mapę. */
export function addMarker(map, { x, y, label, icon = 'flag', color = '#8b1e1e' }) {
  const id = `mk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return { ...map, markers: [...map.markers, { id, x, y, label: label || 'Znacznik', icon, color }] };
}

export function removeMarker(map, id) {
  return { ...map, markers: map.markers.filter((m) => m.id !== id) };
}

export const MARKER_ICONS = ['flag', 'skull', 'star', 'sword', 'question', 'chest'];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function symbol(kind, x, y, st) {
  switch (kind) {
    case 'miasto':
      return `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" fill="${st.paper}" stroke="${st.ink}" stroke-width="2.4"/><rect x="${x - 15}" y="${y - 15}" width="7" height="7" fill="${st.ink}"/><rect x="${x + 8}" y="${y - 15}" width="7" height="7" fill="${st.ink}"/>`;
    case 'wioska':
      return `<path d="M${x - 10} ${y + 4} L${x - 4} ${y - 4} L${x + 2} ${y + 4} Z M${x - 2} ${y + 4} L${x + 4} ${y - 2} L${x + 10} ${y + 4} Z" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/>`;
    case 'zamek':
      return `<rect x="${x - 10}" y="${y - 6}" width="20" height="14" fill="${st.paper}" stroke="${st.ink}" stroke-width="2.2"/><rect x="${x - 14}" y="${y - 12}" width="6" height="8" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/><rect x="${x + 8}" y="${y - 12}" width="6" height="8" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/>`;
    case 'ruiny':
      return `<path d="M${x - 12} ${y + 6} L${x - 8} ${y - 2} L${x - 4} ${y + 4} L${x} ${y - 6} L${x + 5} ${y + 2} L${x + 12} ${y + 6} Z" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/>`;
    case 'jaskinia':
      return `<path d="M${x - 12} ${y + 6} Q${x} ${y - 14} ${x + 12} ${y + 6} Z" fill="${st.ink}"/>`;
    case 'punkt':
      return `<path d="M${x} ${y - 11} L${x} ${y + 10} M${x - 7} ${y - 3} L${x + 7} ${y - 3}" stroke="${st.ink}" stroke-width="3"/>`;
    default:
      return `<circle cx="${x}" cy="${y}" r="5" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/>`;
  }
}

function markerIcon(icon, x, y, color) {
  const shapes = {
    flag: `<path d="M${x} ${y} L${x} ${y - 22} L${x + 14} ${y - 17} L${x} ${y - 12}" fill="${color}" stroke="#222" stroke-width="1"/>`,
    skull: `<circle cx="${x}" cy="${y - 10}" r="7" fill="#f2efe6" stroke="#222"/><rect x="${x - 4}" y="${y - 4}" width="8" height="6" fill="#f2efe6" stroke="#222"/>`,
    star: `<path d="M${x} ${y - 16} L${x + 4} ${y - 6} L${x + 14} ${y - 6} L${x + 6} ${y + 1} L${x + 9} ${y + 11} L${x} ${y + 5} L${x - 9} ${y + 11} L${x - 6} ${y + 1} L${x - 14} ${y - 6} L${x - 4} ${y - 6} Z" fill="#d7b25a" stroke="#222"/>`,
    sword: `<path d="M${x} ${y - 16} L${x} ${y + 6} M${x - 7} ${y - 6} L${x + 7} ${y - 6} M${x - 3} ${y + 8} L${x + 3} ${y + 8}" stroke="${color}" stroke-width="3"/>`,
    question: `<circle cx="${x}" cy="${y - 8}" r="9" fill="#f2efe6" stroke="${color}" stroke-width="2"/><text x="${x}" y="${y - 3}" text-anchor="middle" font-size="13" font-family="Georgia,serif" fill="${color}">?</text>`,
    chest: `<rect x="${x - 9}" y="${y - 12}" width="18" height="12" fill="#8a5a2a" stroke="#222"/><path d="M${x - 9} ${y - 12} Q${x} ${y - 20} ${x + 9} ${y - 12}" fill="#8a5a2a" stroke="#222"/>`,
    poi: `<circle cx="${x}" cy="${y}" r="6" fill="#f2efe6" stroke="#444" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="#444"/>`,
  };
  return shapes[icon] || shapes.flag;
}

/** Rysuje mapę do SVG. Znaczniki i etykiety są elementami SVG, więc eksport PNG/PDF zawiera je wszystkie. */
export function renderMapSVG(map) {
  const st = styleById(map.style);
  const W = map.width;
  const H = map.height;
  const uid = `m${(map.seed >>> 0) % 100000}`;
  const parts = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${st.paper}"/>`);
  if (st.grid2) parts.push(`<rect width="${W}" height="${H}" fill="${st.grid}" opacity="0.2"/>`);
  if (st.sketch) parts.push(`<rect width="${W}" height="${H}" fill="url(#pap-${uid})" opacity="0.35"/>`);
  const filterParts = st.sketch ? `<filter id="sk-${uid}"><feTurbulence baseFrequency="0.04" numOctaves="2" seed="${map.seed % 300}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>` : '';
  const defs = `<defs>${filterParts}<pattern id="pap-${uid}" width="120" height="120" patternUnits="userSpaceOnUse"><circle cx="20" cy="30" r="1.5" fill="${st.ink}" opacity="0.3"/><circle cx="90" cy="70" r="1" fill="${st.ink}" opacity="0.25"/></pattern></defs>`;

  if (map.grid) {
    const gridStep = 50;
    let g = '';
    for (let x = gridStep; x < W; x += gridStep) g += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
    for (let y = gridStep; y < H; y += gridStep) g += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
    parts.push(`<g stroke="${st.grid}" stroke-width="0.8" opacity="0.45">${g}</g>`);
    if (st.grid2) parts.push(`<g stroke="${st.grid}" stroke-width="2" opacity="0.7">${g}</g>`);
  }

  const body = [];
  if (map.mode === 'outdoor') {
    for (const lake of map.lakes) {
      body.push(`<path d="${lake.pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} Z" fill="${st.water}" stroke="${st.ink}" stroke-width="1.6"/>`);
    }
    for (const r of map.rivers) {
      body.push(`<path d="${r.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')}" fill="none" stroke="${st.water}" stroke-width="${3}" stroke-linejoin="round" stroke-linecap="round"/>`);
    }
    for (const m of map.mountains) {
      body.push(`<path d="M${(m.x - m.s).toFixed(1)} ${(m.y + m.s * 0.6).toFixed(1)} L${m.x.toFixed(1)} ${(m.y - m.s).toFixed(1)} L${(m.x + m.s).toFixed(1)} ${(m.y + m.s * 0.6).toFixed(1)} Z" fill="${st.paper}" stroke="${st.mountain}" stroke-width="2"/>`);
    }
    for (const f of map.forests) {
      body.push(`<circle cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" r="${f.r.toFixed(1)}" fill="${st.forest}" opacity="0.85"/>`);
    }
    const roadD = map.roads.map(([i, j], k) => {
      const a = map.locations[i];
      const b = map.locations[j];
      if (!a || !b) return '';
      const mx = (a.x + b.x) / 2 + Math.sin(k * 1.7) * 40;
      const my = (a.y + b.y) / 2 + Math.cos(k * 1.3) * 40;
      return `M${a.x} ${a.y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}`;
    }).join(' ');
    body.push(`<path d="${roadD}" fill="none" stroke="${st.road}" stroke-width="2.4" stroke-dasharray="${st.sketch ? '2 0' : '10 6'}" stroke-linecap="round"/>`);
    for (const loc of map.locations) {
      body.push(symbol(loc.kind, loc.x, loc.y, st));
      if (map.showNames) body.push(`<text x="${loc.x}" y="${loc.y + 26}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="15" font-weight="bold" fill="${st.ink}" paint-order="stroke" stroke="${st.paper}" stroke-width="3">${esc(loc.name)}</text>`);
    }
  } else if (map.mode === 'city' || map.mode === 'village') {
    if (map.wall) body.push(`<rect x="${map.wall.x}" y="${map.wall.y}" width="${map.wall.w}" height="${map.wall.h}" fill="none" stroke="${st.ink}" stroke-width="5"/>`);
    for (const s of map.streets) body.push(`<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${st.road}" stroke-width="14" stroke-linecap="butt" opacity="0.35"/>`);
    for (const g of map.gates) body.push(`<rect x="${g.x - 12}" y="${g.y - 12}" width="24" height="24" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/>`);
    for (const b of map.buildings) {
      if (b.shape === 'plaza') body.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${st.water}" opacity="0.25" stroke="${st.ink}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      else if (b.shape === 'well') body.push(`<circle cx="${b.x + b.w / 2}" cy="${b.y + b.h / 2}" r="12" fill="${st.water}" stroke="${st.ink}" stroke-width="2.4"/>`);
      else body.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${st.paper}" stroke="${st.ink}" stroke-width="2"/>`);
      if (b.label && map.showNames && b.shape === 'rect' && b.label.length) {
        const fs = Math.max(8, Math.min(13, (b.w - 8) / (b.label.length * 0.55)));
        body.push(`<text x="${b.x + b.w / 2}" y="${b.y + b.h / 2 + 4}" text-anchor="middle" font-family="Georgia,serif" font-size="${fs.toFixed(1)}" fill="${st.ink}">${esc(b.label)}</text>`);
      }
    }
  } else if (map.mode === 'castle') {
    body.push(`<rect x="${map.wall.x}" y="${map.wall.y}" width="${map.wall.w}" height="${map.wall.h}" fill="${st.paper}" stroke="${st.ink}" stroke-width="10"/>`);
    for (const t of map.towers) body.push(`<circle cx="${t.x}" cy="${t.y}" r="22" fill="${st.paper}" stroke="${st.ink}" stroke-width="5"/>`);
    body.push(`<rect x="${map.keep.x}" y="${map.keep.y}" width="${map.keep.w}" height="${map.keep.h}" fill="${st.paper}" stroke="${st.ink}" stroke-width="6"/>`);
    for (const r of map.rooms) {
      body.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${st.paper}" stroke="${st.ink}" stroke-width="2.5"/>`);
      if (map.showNames) body.push(`<text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 5}" text-anchor="middle" font-family="Georgia,serif" font-size="${Math.max(9, Math.min(14, (r.w - 10) / (r.label.length * 0.55))).toFixed(1)}" fill="${st.ink}">${esc(r.label)}</text>`);
    }
    if (map.showNames) body.push(`<text x="${map.keep.x + map.keep.w / 2}" y="${map.keep.y + map.keep.h / 2 + 6}" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="bold" fill="${st.ink}">Donżon</text>`);
  } else {
    for (const c of map.corridors) body.push(`<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="${st.ink}" stroke-width="16" stroke-linecap="square" opacity="0.18"/>`);
    for (const c of map.corridors) body.push(`<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="${st.ink}" stroke-width="2"/>`);
    for (const r of map.rooms) {
      if (r.shape === 'ellipse') body.push(`<ellipse cx="${r.x + r.w / 2}" cy="${r.y + r.h / 2}" rx="${r.w / 2}" ry="${r.h / 2}" fill="${st.paper}" stroke="${st.ink}" stroke-width="3"/>`);
      else body.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${st.paper}" stroke="${st.ink}" stroke-width="4"/>`);
      if (map.showNames) body.push(`<text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 5}" text-anchor="middle" font-family="Georgia,serif" font-size="${Math.max(9, Math.min(14, (r.w - 10) / (r.label.length * 0.55))).toFixed(1)}" fill="${st.ink}">${esc(r.label)}</text>`);
    }
  }

  // Lokacje w trybie zabudowy: punkty z symbolami.
  if (map.mode !== 'outdoor') {
    // (rysowane powyżej)
  }
  const pois = (map.showPois ? map.pois : []).map((p) => `${markerIcon('poi', p.x, p.y)}<title>${esc(p.label)}</title>`);
  const markers = map.markers.map((m, i) => `<g data-marker="${esc(m.id)}">${markerIcon(m.icon, m.x, m.y, m.color)}<text x="${m.x + 12}" y="${m.y - 14}" font-family="Georgia,serif" font-size="13" fill="${st.ink}" paint-order="stroke" stroke="${st.paper}" stroke-width="3">${i + 1}. ${esc(m.label)}</text></g>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(map.title)}">
${defs}
${parts.join('\n')}
<g ${st.sketch ? `filter="url(#sk-${uid})"` : ''}>
${body.join('\n')}
</g>
${pois.join('\n')}
${markers.join('\n')}
</svg>`;
}
