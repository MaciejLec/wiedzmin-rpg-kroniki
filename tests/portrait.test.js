import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePortraitSVG, PORTRAIT_STYLES, interpretCustomStyle, CUSTOM_STYLE_ID } from '../src/lib/portrait.js';
import { generateCharacter } from '../src/lib/characters.js';

test('każdy z 9 stylów generuje poprawny SVG z filtrem', () => {
  const c = generateCharacter({ seed: 5 });
  assert.equal(PORTRAIT_STYLES.length, 9);
  for (const style of PORTRAIT_STYLES) {
    const { svg } = generatePortraitSVG(c, { style: style.id });
    assert.ok(svg.startsWith('<svg'), style.id);
    assert.ok(svg.includes('</svg>'), style.id);
    assert.ok(svg.includes('<filter'), `filtr w stylu ${style.id}`);
  }
});

test('zmiana stylu zmienia wynik, a zmiana seeda portretu – też', () => {
  const c = generateCharacter({ seed: 5 });
  const a = generatePortraitSVG(c, { style: 'szkic' }).svg;
  const b = generatePortraitSVG(c, { style: 'komiks' }).svg;
  assert.notEqual(a, b);
  const other = { ...c, portraitSeed: c.portraitSeed + 1 };
  assert.notEqual(a, generatePortraitSVG(other, { style: 'szkic' }).svg);
});

test('portrety różnych postaci są różne', () => {
  const svgs = [1, 2, 3, 4].map((s) => generatePortraitSVG(generateCharacter({ seed: s * 31 }), { style: 'olej' }).svg);
  assert.equal(new Set(svgs).size, 4);
});

test('styl własny rozpoznaje słowa kluczowe i kolor', () => {
  assert.deepEqual(interpretCustomStyle('mroczny, zielone tony'), { base: 'mroczne', accent: '#3d6b3a' });
  assert.equal(interpretCustomStyle('akwarela na papierze').base, 'akwarela');
  assert.equal(interpretCustomStyle('zupełnie nieznany opis').base, 'olej');
  const c = generateCharacter({ seed: 3 });
  const { style } = generatePortraitSVG(c, { style: CUSTOM_STYLE_ID, customText: 'komiks, czerwony' });
  assert.equal(style.id, CUSTOM_STYLE_ID);
});

test('imię w SVG jest escapowane', () => {
  const c = generateCharacter({ seed: 8 });
  c.name = { first: 'A', last: 'B', full: '<script>x</script>' };
  const { svg } = generatePortraitSVG(c);
  assert.ok(!svg.includes('<script>'));
});
