import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMap, renderMapSVG, addMarker, removeMarker, MAP_TYPES, MAP_STYLES, MAP_SIZES } from '../src/lib/maps.js';

test('wszystkie 12 typów map generują mapę i SVG', () => {
  assert.equal(MAP_TYPES.length, 12);
  for (const t of MAP_TYPES) {
    const m = generateMap({ seed: 11, type: t.id, size: 'srednia', detail: 2, style: 'pergamin' });
    const svg = renderMapSVG(m);
    assert.ok(svg.startsWith('<svg'), t.id);
    assert.equal(m.type, t.id);
  }
});

test('mapy terenu zawierają drogi, osady i formy terenu', () => {
  const m = generateMap({ seed: 21, type: 'region', size: 'duza', detail: 3 });
  assert.ok(m.locations.length >= 4);
  assert.ok(m.roads.length >= m.locations.length - 1);
  assert.ok(m.mountains.length + m.forests.length + m.rivers.length >= 1);
  const svg = renderMapSVG(m);
  assert.ok(svg.includes('stroke-dasharray'), 'drogi na mapie');
});

test('mapy zabudowy mają pomieszczenia lub budynki', () => {
  const dungeon = generateMap({ seed: 4, type: 'loch', detail: 2 });
  assert.ok(dungeon.rooms.length >= 5);
  const city = generateMap({ seed: 4, type: 'miasto', detail: 2 });
  assert.ok(city.buildings.length > 5);
  const castle = generateMap({ seed: 4, type: 'zamek', detail: 2 });
  assert.ok(castle.rooms.length >= 2);
});

test('ten sam seed daje tę samą mapę', () => {
  const a = renderMapSVG(generateMap({ seed: 99, type: 'swiat', size: 'mala' }));
  const b = renderMapSVG(generateMap({ seed: 99, type: 'swiat', size: 'mala' }));
  assert.equal(a, b);
});

test('wielkość mapy wpływa na rozmiar', () => {
  const small = generateMap({ seed: 1, type: 'swiat', size: 'mala' });
  const big = generateMap({ seed: 1, type: 'swiat', size: 'duza' });
  assert.ok(big.width > small.width);
  assert.equal(MAP_SIZES.length, 3);
  assert.equal(MAP_STYLES.length, 5);
});

test('liczba lokacji jest respektowana', () => {
  const m = generateMap({ seed: 2, type: 'region', locationCount: 3 });
  assert.ok(m.locations.length <= 3);
});

test('znaczniki można dodać i usunąć', () => {
  let m = generateMap({ seed: 3, type: 'region' });
  m = addMarker(m, { x: 10, y: 20, label: 'Ślady', icon: 'skull' });
  assert.equal(m.markers.length, 1);
  assert.ok(renderMapSVG(m).includes('Ślady'));
  m = removeMarker(m, m.markers[0].id);
  assert.equal(m.markers.length, 0);
});

test('nazwy miejsc są escapowane w SVG', () => {
  const m = generateMap({ seed: 5, type: 'region', scenarioNames: ['<b>x</b>'] });
  const svg = renderMapSVG(m);
  assert.ok(!svg.includes('<b>x</b>'));
});
