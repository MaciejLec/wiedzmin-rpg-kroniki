// Budowanie dokumentów HTML przeznaczonych do wydruku (A4). Czyste funkcje – bez DOM – więc są testowalne.
// Druk / zapis PDF odbywa się w przeglądarce (patrz browser-print.js).

export const h = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STAT_LABELS = { sila: 'Siła', zrecznosc: 'Zręczność', inteligencja: 'Inteligencja', percepcja: 'Percepcja', wytrzymalosc: 'Wytrzymałość', charyzma: 'Charyzma' };

export const PRINT_CSS = `
@page { size: A4; margin: 15mm 15mm 18mm 15mm; @bottom-center { content: "Strona " counter(page); font-family: Georgia, serif; font-size: 9pt; color: #6b4f2a; } }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; color: #1c1410; font-family: Georgia, "Times New Roman", serif; font-size: 10.5pt; line-height: 1.4; }
.paper { background: #f3e7c9; }
.bw .paper, .bw { background: #fff !important; }
.bw * { color: #000 !important; border-color: #000 !important; }
h1 { font-size: 22pt; margin: 0 0 4mm; color: #7a1b14; letter-spacing: .5pt; }
h2 { font-size: 15pt; margin: 6mm 0 3mm; color: #7a1b14; border-bottom: 1pt solid #b38a2e; padding-bottom: 1mm; break-after: avoid; }
h3 { break-after: avoid; }
h3 { font-size: 11.5pt; margin: 4mm 0 1.5mm; color: #3a2412; }
p { margin: 0 0 2mm; text-align: justify; }
.muted { color: #6b4f2a; font-style: italic; }
.chapter { break-before: page; page-break-before: always; width: 180mm; margin: 0 auto; }
.chapter:first-child { break-before: auto; page-break-before: auto; }
.cover { text-align: center; padding-top: 55mm; height: 260mm; border: 2pt solid #7a1b14; outline: 1pt solid #b38a2e; outline-offset: 4mm; }
.cover h1 { font-size: 30pt; }
.cover .sub { font-size: 14pt; color: #3a2412; margin-top: 6mm; }
.cover .emblem { font-size: 60pt; color: #7a1b14; margin: 10mm 0; }
.toc ol { list-style: none; padding: 0; margin: 0; }
.toc li { display: flex; justify-content: space-between; border-bottom: 0.5pt dotted #6b4f2a; padding: 1.5mm 0; }
.toc li .pg { font-weight: bold; }
.card { border: 1.5pt solid #7a1b14; padding: 5mm; border-radius: 3mm; margin-bottom: 6mm; }
.card-head { display: flex; gap: 5mm; align-items: flex-start; }
.portrait { width: 52mm; height: 68mm; border: 1pt solid #7a1b14; flex: 0 0 auto; overflow: hidden; background: #e8dcc0; }
.portrait svg { width: 100%; height: 100%; display: block; }
.portrait img { width: 100%; height: 100%; object-fit: cover; display: block; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; margin: 2mm 0; }
.stat { border: 1pt solid #7a1b14; text-align: center; padding: 1.5mm; background: rgba(255,255,255,.35); }
.stat b { display: block; font-size: 15pt; color: #7a1b14; }
.stat span { font-size: 8pt; text-transform: uppercase; letter-spacing: .3pt; }
table { width: 100%; border-collapse: collapse; margin: 1.5mm 0; }
td, th { border-bottom: 0.5pt solid #b38a2e; padding: 1mm 1.5mm; text-align: left; vertical-align: top; font-size: 9.5pt; }
th { color: #7a1b14; font-weight: bold; }
ul { margin: 1mm 0 2mm 5mm; padding: 0; }
.notes-lines { border-top: 0.5pt solid #6b4f2a; height: 7mm; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
.tag { display: inline-block; border: 0.6pt solid #7a1b14; border-radius: 2mm; padding: 0 2mm; margin: 0 1mm 1mm 0; font-size: 9pt; }
.mapbox { border: 1.5pt solid #3a2412; padding: 3mm; background: #fff; }
.mapbox svg { width: 100%; height: auto; display: block; }
.thumb { width: 36mm; height: 36mm; border: 1pt solid #7a1b14; overflow: hidden; flex: 0 0 auto; }
.thumb svg { width: 100%; height: 100%; display: block; }
.act { border-left: 2pt solid #b38a2e; padding-left: 4mm; margin: 4mm 0; }
.test { font-size: 9.5pt; background: rgba(179,138,46,.12); padding: 1.5mm 2mm; margin: 1mm 0; break-inside: avoid; }
.box { border: 1pt solid #b38a2e; padding: 3mm; margin: 3mm 0; background: rgba(255,255,255,.3); }
.grid-items { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.item { display: flex; gap: 3mm; border: 1pt solid #b38a2e; padding: 2mm; }
.item .icon { width: 22mm; height: 22mm; flex: 0 0 auto; }
.item .icon svg { width: 100%; height: 100%; }
.badge { font-size: 8.5pt; text-transform: uppercase; letter-spacing: .5pt; }
`;

function statsBlock(stats) {
  return `<div class="stats">${Object.entries(STAT_LABELS).map(([k, label]) => `<div class="stat"><b>${h(stats?.[k] ?? '–')}</b><span>${h(label)}</span></div>`).join('')}</div>`;
}

function portraitBox(svg, cls = 'portrait') {
  return `<div class="${cls}">${svg || ''}</div>`;
}

function skillsList(skills = []) {
  if (!skills.length) return '<p class="muted">Brak umiejętności.</p>';
  return `<table>${skills.map((s) => `<tr><td>${h(s.name)}</td><td style="text-align:right"><b>${h(s.level)}</b></td></tr>`).join('')}</table>`;
}

function equipmentList(eq = {}) {
  return `<table>
    <tr><th>Broń</th><td>${(eq.weapons || []).map(h).join(', ') || '–'}</td></tr>
    <tr><th>Pancerz</th><td>${h(eq.armor || '–')}</td></tr>
    <tr><th>Przedmioty</th><td>${(eq.items || []).map(h).join(', ') || '–'}</td></tr>
    <tr><th>Mikstury</th><td>${(eq.potions || []).map(h).join(', ') || '–'}</td></tr>
    <tr><th>Pieniądze</th><td>${h(eq.money ?? 0)} koron</td></tr>
  </table>`;
}

/** Strona główna karty (jedna postać na stronę – część podstawowa). */
function characterMainPage(c, svg) {
  const ap = c.appearance || {};
  return `<section class="card paper">
    <div class="card-head">
      ${portraitBox(svg)}
      <div style="flex:1">
        <h1 style="font-size:19pt">${h(c.name?.full)}</h1>
        <p><span class="tag">${h(c.race?.name)}</span><span class="tag">${h(c.profession?.name)}</span><span class="tag">${h(c.experience?.name)}</span><span class="tag">${h(c.alignment?.name)}</span></p>
        <p><b>Wiek:</b> ${h(c.age)} lat · <b>Wzrost:</b> ${h(ap.height)} · <b>Budowa:</b> ${h(ap.build)}</p>
        <p><b>Włosy:</b> ${h(ap.hair)} · <b>Oczy:</b> ${h(ap.eyes)}</p>
        <p><b>Wygląd:</b> ${h(ap.clothing)}; znak szczególny: ${h(ap.mark)}.</p>
        <p><b>Pochodzenie:</b> ${h(c.origin?.name)} (${h(c.origin?.city)})</p>
        <p><b>Punkty życia:</b> ${h(c.hp?.current ?? c.hp?.max)} / ${h(c.hp?.max)}</p>
      </div>
    </div>
    ${statsBlock(c.stats)}
    <div class="two">
      <div><h3>Umiejętności</h3>${skillsList(c.skills)}</div>
      <div><h3>Zdolności specjalne</h3><ul>${(c.specials || []).map((s) => `<li>${h(s)}</li>`).join('')}</ul>
        <h3>Ekwipunek</h3>${equipmentList(c.equipment)}</div>
    </div>
    <h3>Notatki</h3>
    ${[1, 2, 3].map(() => '<div class="notes-lines"></div>').join('')}
  </section>`;
}

/**
 * Dokument z kartami postaci.
 * @param {object[]} characters
 * @param {Object<string,string>} portraits  id postaci -> markup SVG lub <img>
 * @param {{mode:'jedna'|'rozbudowana', color:boolean}} opts
 */
export function characterCardsDocument(characters, portraits, opts = {}) {
  const mode = opts.mode || 'jedna';
  const body = characters.map((c) => {
    const svg = portraits[c.id] || '';
    if (mode === 'jedna') return `<div class="chapter">${characterMainPage(c, svg)}</div>`;
    const ap = c.appearance || {};
    return `<div class="chapter">
      ${characterMainPage(c, svg)}
      <h2>${h(c.name?.full)} – rozbudowana karta</h2>
      <h3>Historia postaci</h3><p>${h(c.backstory)}</p>
      <div class="two">
        <div><h3>Motywacja</h3><p>${h(c.motivation)}</p>
          <h3>Sekret</h3><p>${h(c.secret)}</p></div>
        <div><h3>Słabość</h3><p>${h(c.weakness)}</p>
          <h3>Charakter</h3><p>${h(c.alignment?.name)}: ${(c.personality || []).map(h).join(', ')}</p></div>
      </div>
      <h3>Wygląd</h3><p>${h(ap.height)}, ${h(ap.build)}; ${h(ap.hair)}; ${h(ap.eyes)}; ${h(ap.clothing)}; ${h(ap.mark)}.</p>
      <h3>Notatki Mistrza Gry</h3>${[1, 2, 3, 4, 5].map(() => '<div class="notes-lines"></div>').join('')}
    </div>`;
  }).join('');
  const title = characters.length === 1 ? `Karta postaci – ${characters[0].name?.full || 'postać'}` : `Karty postaci (${characters.length})`;
  return wrapDocument({ title, color: opts.color !== false, body });
}

function wrapDocument({ title, color, body, script = '' }) {
  return `<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><title>${h(title)}</title>
<style>${PRINT_CSS}</style></head>
<body class="${color ? 'color' : 'bw'}"><div class="${color ? 'paper' : ''}">${body}</div>${script}</body></html>`;
}

/** Dokument z pojedynczą mapą (PDF). */
export function mapDocument(map, svg, opts = {}) {
  const body = `<div class="chapter">
    <h1>${h(map.title)}</h1>
    <p class="muted">${h(map.typeName)} · ${h(map.sizeName)} · styl: ${h(map.styleName)}</p>
    <div class="mapbox">${svg}</div>
    <h2>Legenda i miejsca</h2>
    <table>${(map.locations || []).map((l) => `<tr><td>${h(l.name)}</td><td>${h(l.kind)}</td></tr>`).join('')}</table>
    ${(map.markers || []).length ? `<h3>Znaczniki gracza</h3><ol>${map.markers.map((m) => `<li>${h(m.label)}</li>`).join('')}</ol>` : ''}
  </div>${map.aiImage ? `<div class="chapter"><h1>Ilustracja – ${h(map.title)}</h1><img src="${map.aiImage}" alt="" style="width:100%;height:auto"><p class="muted">Ilustracja wygenerowana przez AI (Gemini).</p></div>` : ''}`;
  return wrapDocument({ title: map.title, color: opts.color !== false, body });
}

/**
 * Kompletna przygoda: okładka, spis treści (z numerami stron liczonymi w przeglądarce), scenariusze,
 * mapy, karty postaci, NPC, bestiariusz, ekwipunek i notatki MG.
 * @param {object} project
 * @param {{mapSvg:Object<string,string>, portraits:Object<string,string>, monsterSvg:Object<string,string>, itemSvg:Object<string,string>, color?:boolean}} media
 */
export function adventureDocument(project, media = {}) {
  const d = project.data || {};
  const scenarios = d.scenarios || [];
  const maps = d.maps || [];
  const characters = d.characters || [];
  const npcs = d.npcs || [];
  const monsters = d.monsters || [];
  const items = d.items || [];
  const sections = [];

  const scenarioHTML = scenarios.length ? scenarios.map((s) => scenarioSection(s)).join('') : '<p class="muted">Brak scenariuszy w projekcie.</p>';
  sections.push({ id: 'scenariusze', title: '1. Scenariusz', html: `<h2>Scenariusze</h2>${scenarioHTML}` });
  sections.push({ id: 'mapy', title: '2. Mapy', html: `<h2>Mapy</h2>${maps.length ? maps.map((m) => `<h3>${h(m.title)}</h3><div class="mapbox">${media.mapSvg?.[m.id] || ''}</div><p class="muted">${h(m.typeName)} · ${h(m.sizeName)}</p>`).join('') : '<p class="muted">Brak map w projekcie.</p>'}` });
  sections.push({ id: 'postacie', title: '3. Karty postaci', html: `<h2>Karty postaci</h2>${characters.length ? characters.map((c) => `<div class="card paper">${characterMainPage(c, media.portraits?.[c.id] || '').replace(/^<section class="card paper">/, '').replace(/<\/section>$/, '')}</div>`).join('') : '<p class="muted">Brak postaci.</p>'}` });
  sections.push({ id: 'npc', title: '4. Karty NPC', html: `<h2>Karty NPC</h2>${npcs.length ? npcs.map((n) => `<div class="box"><h3>${h(n.name)} – ${h(n.role)}</h3><p>${h(n.description)}</p><p><b>Nastawienie:</b> ${h(n.attitude)}</p><p><b>Kwestia:</b> „${h(n.dialogue)}”</p><p><b>Sekret:</b> ${h(n.secret)}</p></div>`).join('') : '<p class="muted">Brak zapisanych NPC.</p>'}` });
  sections.push({ id: 'bestiariusz', title: '5. Bestiariusz', html: `<h2>Bestiariusz</h2>${monsters.length ? monsters.map((m) => monsterBlock(m, media.monsterSvg?.[m.id])).join('') : '<p class="muted">Brak potworów w projekcie.</p>'}` });
  sections.push({ id: 'ekwipunek', title: '6. Ekwipunek', html: `<h2>Ekwipunek</h2>${items.length ? `<div class="grid-items">${items.map((it) => `<div class="item"><div class="icon">${media.itemSvg?.[it.id] || ''}</div><div><b>${h(it.name)}</b><div class="badge">${h(it.categoryName)} · ${h(it.rarityName)}</div><p>${h(it.description)}</p>${(it.properties || []).map((p) => `<p>• ${h(p)}</p>`).join('')}<p><b>Wartość:</b> ${h(it.value)} koron</p></div></div>`).join('')}</div>` : '<p class="muted">Brak przedmiotów.</p>'}` });
  sections.push({ id: 'notatki', title: '7. Notatki Mistrza Gry', html: `<h2>Notatki Mistrza Gry</h2><p>${h(project.notes || 'Miejsce na własne notatki.')}</p>${[1, 2, 3, 4, 5, 6, 7].map(() => '<div class="notes-lines"></div>').join('')}` });

  const cover = `<div class="chapter cover"><div class="emblem">⚔</div><h1>${h(scenarios[0]?.title || project.name)}</h1><div class="sub">Wiedźmin RPG – Kroniki Kontynentu</div><div class="sub">Podręcznik przygody</div><p class="muted" style="margin-top:20mm">Wygenerowano: ${h(new Date().toLocaleDateString('pl-PL'))}</p></div>`;
  const toc = `<div class="chapter toc"><h2>Spis treści</h2><ol id="toc">${sections.map((s) => `<li><span>${h(s.title)}</span><span class="pg" data-for="${h(s.id)}">–</span></li>`).join('')}</ol></div>`;
  const chapters = sections.map((s) => `<div class="chapter" id="${h(s.id)}">${s.html}</div>`).join('');

  const script = `<script>
(function(){
  var mm = 96 / 25.4, pageH = (297 - 15 - 18) * mm;
  var page = 1;
  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  chapters.forEach(function(ch){
    var pages = Math.max(1, Math.ceil(ch.offsetHeight / pageH));
    var id = ch.id;
    if (id) { var el = document.querySelector('[data-for="' + id + '"]'); if (el) el.textContent = String(page + 0); }
    page += pages;
  });
})();
</script>`;

  const body = `${cover}${toc}${chapters}`;
  return wrapDocument({ title: project.name, color: media.color !== false, body, script });
}

export function scenarioSection(s) {
  const p = s.params || {};
  const npcs = (s.npcs || []).map((n) => `<div class="box"><h3>${h(n.name)} – ${h(n.role)}</h3><p>${h(n.description)}</p><p><b>Nastawienie:</b> ${h(n.attitude)} · <b>Sekret:</b> ${h(n.secret)}</p><p>„${h(n.dialogue)}”</p></div>`).join('');
  const acts = (s.acts || []).map((a) => `<div class="act"><h3>Akt ${h(a.number)}: ${h(a.title)}</h3><p>${h(a.description)}</p>
    ${a.npcDialogue ? `<p><b>${h(a.npcDialogue.npc)}:</b> „${h(a.npcDialogue.line)}”</p>` : ''}
    <p><b>Możliwe działania graczy:</b></p><ul>${(a.playerActions || []).map((x) => `<li>${h(x)}</li>`).join('')}</ul>
    ${(a.tests || []).map((t) => `<div class="test"><b>Test: ${h(t.skill)}</b> (ST ${h(t.dc)}) – ${h(t.description)}</div>`).join('')}
    <p><b>Sukces:</b> ${h(a.successConsequence)}</p><p><b>Porażka:</b> ${h(a.failureConsequence)}</p>
    <p><b>Walki w akcie:</b> ${h(a.encounters)}</p></div>`).join('');
  return `<div class="box">
    <h2>${h(s.title)}</h2>
    <p><span class="tag">${h(p.lengthName)}</span><span class="tag">${h(p.typeName)}</span><span class="tag">${h(p.difficultyName)}</span><span class="tag">${h(p.moodName)}</span><span class="tag">${h(p.regionName)}</span><span class="tag">Graczy: ${h(p.players)}</span></p>
    <h3>1. Tytuł i 2. Streszczenie</h3><p>${h(s.summary)}</p>
    <h3>3. Tło historyczne</h3><p>${h(s.history)}</p>
    <h3>4. Miejsce akcji</h3><p>${h(s.setting)}</p>
    <h3>5. Główny konflikt</h3><p>${h(s.mainConflict)}</p>
    <h3>6. Motywacja bohaterów</h3><p>${h(s.heroMotivation)}</p>
    <h3>7. Najważniejsze NPC</h3>${npcs}
    <h3>8. Główne lokacje</h3><ul>${(s.locations || []).map((l) => `<li><b>${h(l.name)}</b> – ${h(l.description)}</li>`).join('')}</ul>
    <h3>9. Przeciwnicy</h3><ul>${(s.enemies || []).map((e) => `<li><b>${h(e.name)}</b>: ${h(e.tactic)}</li>`).join('')}</ul>
    <h3>10. Potwory</h3><ul>${(s.monsters || []).map((m) => `<li><b>${h(m.name)}</b> (zagrożenie ${h(m.danger)}): ${h(m.tactic)} Słabość: ${h(m.weakness)}.</li>`).join('')}</ul>
    <h3>11. Wskazówki i tropy</h3><ul>${(s.clues || []).map((c) => `<li>${h(c)}</li>`).join('')}</ul>
    <h3>12. Zwroty akcji</h3><ul>${(s.twists || []).map((t) => `<li>${h(t)}</li>`).join('')}</ul>
    <h3>13. Wybory moralne</h3>${(s.moralChoices || []).map((m) => `<div class="box"><p><b>${h(m.question)}</b></p><p>A: ${h(m.optionA)}<br>B: ${h(m.optionB)}</p></div>`).join('')}
    <h3>14. Konsekwencje decyzji</h3><ul>${(s.consequences || []).map((c) => `<li>${h(c)}</li>`).join('')}</ul>
    <h3>15. Możliwe zakończenia</h3>${(s.endings || []).map((e) => `<p><b>${h(e.name)}</b> (${h(e.condition)}) – ${h(e.text)}</p>`).join('')}
    <h3>16. Nagrody</h3><p>${h(s.rewards?.crowns)} koron, ${h(s.rewards?.xp)} PD. Przedmioty: ${(s.rewards?.items || []).map(h).join(', ')}. ${h(s.rewards?.note)}</p>
    <h3>17. Dodatkowe zadania</h3><ul>${(s.sideQuests || []).map((q) => `<li>${h(q)}</li>`).join('')}</ul>
    <h3>Akty</h3>${acts}
    <h3>18. Notatki dla Mistrza Gry</h3><ul>${(s.gmNotes || []).map((n) => `<li>${h(n)}</li>`).join('')}</ul>
  </div>`;
}

export function monsterBlock(m, svg) {
  const st = m.stats || {};
  return `<div class="box"><div style="display:flex;gap:4mm"><div class="thumb">${svg || ''}</div><div style="flex:1">
    <h3>${h(m.name)} <span class="badge">zagrożenie ${h(m.danger)}</span></h3>
    <p>${h(m.description)}</p>
    <p><b>Siedlisko:</b> ${h(m.habitat)} · <b>Zachowanie:</b> ${h(m.behaviour)}</p>
    <p><b>PŻ:</b> ${h(st.punktyZycia)} · <b>Obrona:</b> ${h(st.obrona)} · <b>Atak:</b> ${h(st.atak)} · <b>Percepcja:</b> ${h(st.percepcja)}</p>
    <p><b>Ataki:</b> ${(m.attacks || []).map(h).join('; ')}</p>
    <p><b>Słabości:</b> ${h(m.weaknesses)} · <b>Odporności:</b> ${h(m.resistances)}</p>
    <p><b>Taktyka:</b> ${h(m.tactic)}</p>
    <p><b>Nagrody:</b> ${h(m.rewards?.korony)} koron, ${h(m.rewards?.doswiadczenie)} PD; ${(m.rewards?.skladniki || []).map(h).join(', ')}</p>
  </div></div></div>`;
}
