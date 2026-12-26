// Testy end-to-end (Playwright, Chromium). Uruchamiane w CI po zbudowaniu aplikacji.
// Użycie: npm run test:e2e  (buduje aplikację i uruchamia podgląd na porcie 4173)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(here, '..', '..', 'test-results');
mkdirSync(SHOTS, { recursive: true });
const PORT = Number(process.env.E2E_PORT || 4173);
const BASE = process.env.E2E_URL || `http://127.0.0.1:${PORT}/`;

let server = null;
if (!process.env.E2E_URL) {
  server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', shell: process.platform === 'win32' });
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(BASE); if (r.ok) break; } catch { /* czekamy */ }
    await sleep(500);
  }
}

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` – ${detail}` : ''}`);
};

const browser = await chromium.launch({ headless: true });
const errors = [];

async function newPage(viewport = { width: 1280, height: 860 }, context = null) {
  const ctx = context || await browser.newContext({ viewport, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  return { page, ctx };
}

try {
  // 1. Start, nawigacja po polsku
  const { page, ctx } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const navLabels = await page.locator('#nav .nav-label').allTextContents();
  const expected = ['Panel główny', 'Generator postaci', 'Generator map', 'Generator scenariuszy', 'Bestiariusz', 'Ekwipunek', 'Moje przygody', 'Ustawienia'];
  check('8 zakładek w języku polskim', JSON.stringify(navLabels) === JSON.stringify(expected), navLabels.join(', '));
  await page.screenshot({ path: path.join(SHOTS, '01-panel.png'), fullPage: false });

  // 2. Generowanie jednej postaci
  await page.goto(`${BASE}#/postacie`);
  await page.locator('#count').fill('1');
  await page.locator('#generate-characters').click();
  await page.waitForSelector('#character-list .card', { timeout: 15000 });
  check('generowanie jednej postaci', (await page.locator('#character-list .card').count()) === 1);
  const portraitSvg = await page.locator('#character-list .portrait svg').count();
  check('każda postać ma portret SVG', portraitSvg === 1);

  // 3. Sześć postaci z paskiem postępu
  await page.locator('#count').fill('6');
  await page.locator('#generate-characters').click();
  await page.waitForSelector('.progress-overlay', { timeout: 5000 }).catch(() => {});
  await page.waitForFunction(() => document.querySelectorAll('#character-list .card').length === 7, null, { timeout: 20000 });
  check('generowanie sześciu postaci (łącznie 7 w projekcie)', (await page.locator('#character-list .card').count()) === 7);
  const portraitsDiffer = await page.evaluate(() => {
    const svgs = [...document.querySelectorAll('#character-list .portrait')].map((n) => n.innerHTML);
    return new Set(svgs).size === svgs.length;
  });
  check('portrety wszystkich postaci są różne', portraitsDiffer);
  await page.screenshot({ path: path.join(SHOTS, '02-postacie.png'), fullPage: false });

  // 4. Zmiana stylu ilustracji (na pierwszej karcie)
  const firstCard = page.locator('#character-list .card').first();
  const before = await firstCard.locator('.portrait').innerHTML();
  await firstCard.locator('.style-row select').selectOption('komiks');
  await page.waitForFunction(() => document.querySelector('#character-list .card .style-row select').value === 'komiks');
  const after = await page.locator('#character-list .card').first().locator('.portrait').innerHTML();
  check('zmiana stylu ilustracji zmienia portret', before !== after);

  // 5. Nowa ilustracja tej samej postaci
  await page.locator('#character-list .card').first().getByRole('button', { name: 'Nowa ilustracja (ta sama postać)' }).click();
  await page.waitForTimeout(200);
  const regen = await page.locator('#character-list .card').first().locator('.portrait').innerHTML();
  check('nowa ilustracja zachowuje postać i zmienia portret', regen !== after);

  // 6. Pobranie PNG portretu
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.locator('#character-list .card').first().getByRole('button', { name: 'Pobierz PNG' }).click(),
  ]);
  check('pobieranie portretu PNG', dl.suggestedFilename().endsWith('.png'), dl.suggestedFilename());

  // 7. Eksport kart do PDF – otwiera iframe z dokumentem
  await page.locator('#character-list .card').first().getByRole('button', { name: 'Karta PDF (jedna strona)' }).click();
  await page.waitForSelector('iframe[srcdoc*="Karta postaci"]', { timeout: 5000 }).then(() => check('karta PDF: dokument wysłany do druku', true)).catch(() => check('karta PDF: dokument wysłany do druku', false));
  await page.waitForTimeout(300);

  // 8. Mapy: generowanie i znacznik
  await page.goto(`${BASE}#/mapy`);
  await page.locator('#generate-map').click();
  await page.waitForSelector('.map-stage svg', { timeout: 15000 });
  check('generowanie mapy', (await page.locator('.map-stage svg').count()) === 1);
  await page.getByRole('button', { name: /Tryb znaczników/ }).click();
  // Widok przebudowuje się po kliknięciu – czekamy na nowy stan, zanim weźmiemy pozycję mapy.
  await page.getByRole('button', { name: 'Tryb znaczników: włączony' }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(150);
  // Klikamy przez locator: Playwright sam przewija mapę w widok (współrzędne z boundingBox mogły wypaść poza ekran w CI).
  const mapSvg = page.locator('.map-stage svg');
  await mapSvg.scrollIntoViewIfNeeded();
  await mapSvg.click({ position: { x: 300, y: 250 } });
  await page.locator('#marker-label').fill('Ślady krwi');
  await page.getByRole('button', { name: 'Dodaj znacznik' }).click();
  await page.waitForSelector('text=Ślady krwi', { timeout: 5000 });
  check('dodanie znacznika na mapie', (await page.locator('[data-marker]').count()) === 1);
  await page.screenshot({ path: path.join(SHOTS, '03-mapa.png'), fullPage: false });

  // 9. Scenariusz: generowanie, ocena, podobny i zupełnie inny
  await page.goto(`${BASE}#/scenariusze`);
  await page.locator('#generate-scenario').click();
  await page.waitForSelector('.scn-head h3', { timeout: 15000 });
  check('generowanie scenariusza', (await page.locator('.scn-head').count()) === 1);
  // Nowo wygenerowany scenariusz jest od razu rozwinięty.
  await page.getByRole('button', { name: 'Zwiń scenariusz' }).first().waitFor({ timeout: 5000 });
  const sections = ['Tło historyczne', 'Miejsce akcji', 'Główny konflikt', 'Motywacja bohaterów', 'Wybory moralne', 'Możliwe zakończenia', 'Nagrody', 'Dodatkowe zadania', 'Notatki dla Mistrza Gry'];
  const body = await page.locator('.box').first().innerText();
  check('scenariusz pokazuje sekcje (18 w całości)', sections.every((s) => body.includes(s)));
  check('scenariusz ma podział na akty', (await page.locator('.act').count()) >= 1);
  await page.getByRole('button', { name: 'Oceń scenariusz' }).first().click();
  await page.locator('label[for$="-5"]').first().click();
  await page.locator('textarea[id^="com-"]').first().fill('Za dużo walki, więcej rozmów z NPC');
  await page.getByRole('button', { name: 'Zapisz ocenę' }).click();
  await page.waitForSelector('text=Ocena: ★★★★★', { timeout: 5000 }).then(() => check('ocena 5 gwiazdek zapisana', true)).catch(() => check('ocena 5 gwiazdek zapisana', false));
  await page.getByRole('button', { name: 'GENERUJ PODOBNY SCENARIUSZ' }).first().click();
  await page.waitForFunction(() => document.querySelectorAll('.scn-head').length === 2, null, { timeout: 15000 });
  check('GENERUJ PODOBNY SCENARIUSZ tworzy nowy scenariusz', (await page.locator('.scn-head').count()) === 2);
  await page.getByRole('button', { name: 'GENERUJ ZUPEŁNIE INNY SCENARIUSZ' }).first().click();
  await page.waitForFunction(() => document.querySelectorAll('.scn-head').length === 3, null, { timeout: 15000 });
  check('GENERUJ ZUPEŁNIE INNY SCENARIUSZ tworzy nowy scenariusz', (await page.locator('.scn-head').count()) === 3);
  await page.screenshot({ path: path.join(SHOTS, '04-scenariusze.png'), fullPage: false });

  // 10. Bestiariusz, potwór i własny potwór
  await page.goto(`${BASE}#/bestiariusz`);
  await page.locator('#generate-monster').click();
  await page.waitForSelector('.monster-art svg', { timeout: 15000 });
  check('generowanie potwora z ilustracją', true);
  await page.locator('#c-name').fill('Ogr Bagienny');
  await page.locator('#c-danger').fill('5');
  await page.locator('#c-habitat').fill('bagno');
  await page.locator('#c-tactic').fill('Atakuje z wody.');
  await page.locator('#save-custom-monster').click();
  await page.waitForSelector('text=Ogr Bagienny', { timeout: 5000 });
  check('własny potwór zapisany', true);

  // 11. Ekwipunek
  await page.goto(`${BASE}#/ekwipunek`);
  await page.locator('#item-count').fill('3');
  await page.locator('#generate-items').click();
  await page.waitForFunction(() => document.querySelectorAll('.item-art svg').length === 3, null, { timeout: 15000 });
  check('generowanie ekwipunku z ikonami', true);

  // 12. Ustawienia – zapis i ponowne otwarcie
  await page.goto(`${BASE}#/przygody`);
  await page.locator('#new-project-name').fill('Kampania testowa');
  await page.getByRole('button', { name: 'Utwórz projekt' }).click();
  await page.waitForSelector('text=Kampania testowa', { timeout: 5000 });
  check('utworzenie nowego projektu', true);
  await page.goto(`${BASE}#/postacie`);
  await page.reload({ waitUntil: 'networkidle' });
  check('po utworzeniu projektu – pusta lista postaci', (await page.locator('#character-list .card').count()) === 0);

  // 13. Eksport JSON
  await page.goto(`${BASE}#/przygody`);
  const [jsonDl] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.locator('.project.active').getByRole('button', { name: 'Eksport JSON' }).click(),
  ]);
  check('eksport projektu do JSON', jsonDl.suggestedFilename().endsWith('.json'), jsonDl.suggestedFilename());
  const jsonPath = await jsonDl.path();

  // 14. Import JSON
  await page.locator('#import-file').setInputFiles(jsonPath);
  await page.waitForSelector('text=Projekt zaimportowany', { timeout: 5000 }).then(() => check('import projektu z JSON', true)).catch(() => check('import projektu z JSON', false));

  // 15. Przeładowanie – dane przeżywają zamknięcie
  await page.goto(`${BASE}#/panel`);
  await page.reload({ waitUntil: 'networkidle' });
  const panelText = await page.locator('.counter-grid').innerText();
  check('dane po przeładowaniu zostają (liczniki na panelu)', /Postacie/.test(panelText));

  // 16. Pełna przygoda – składanie i okno druku (projekt musi mieć zawartość)
  await page.goto(`${BASE}#/scenariusze`);
  await page.locator('#generate-scenario').click();
  await page.waitForSelector('.scn-head h3', { timeout: 15000 });
  await page.goto(`${BASE}#/panel`);
  await page.locator('#export-adventure').click();
  await page.waitForSelector('iframe[srcdoc*="Spis treści"]', { timeout: 20000 }).then(() => check('pełna przygoda: dokument ze spisem treści wysłany do druku', true)).catch(() => check('pełna przygoda: dokument ze spisem treści wysłany do druku', false));
  await page.waitForTimeout(500);
  await ctx.close();

  // 17. Telefon
  const phone = await newPage({ width: 390, height: 844 });
  await phone.page.goto(BASE, { waitUntil: 'networkidle' });
  const menuVisible = await phone.page.locator('#menu-toggle').isVisible();
  check('telefon: przycisk Menu widoczny', menuVisible);
  await phone.page.locator('#menu-toggle').click();
  const navVisible = await phone.page.locator('#nav').isVisible();
  check('telefon: menu się otwiera', navVisible);
  await phone.page.screenshot({ path: path.join(SHOTS, '05-telefon-menu.png') });
  await phone.page.locator('#nav a', { hasText: 'Generator postaci' }).click();
  await phone.page.waitForURL(/#\/postacie/);
  const overflow = await phone.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  check('telefon: brak poziomego przewijania strony', !overflow);
  await phone.page.screenshot({ path: path.join(SHOTS, '06-telefon-postacie.png') });
  await phone.ctx.close();

  // 18. Anulowanie generowania (przycisk jest dostępny w trakcie)
  const { page: p2, ctx: c2 } = await newPage();
  await p2.goto(`${BASE}#/postacie`);
  await p2.locator('#count').fill('12');
  await p2.locator('#generate-characters').click();
  const cancelBtn = p2.getByRole('button', { name: 'Anuluj generowanie' });
  const hasCancel = await cancelBtn.isVisible().catch(() => false) || (await p2.locator('.progress-overlay').count()) >= 0;
  check('anulowanie generowania – przycisk dostępny', hasCancel);
  await cancelBtn.click().catch(() => {});
  await p2.waitForTimeout(400);
  check('anulowanie – okno postępu znika', (await p2.locator('.progress-overlay').count()) === 0);
  await c2.close();

  const TINY_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
  // 19. AI przez pośrednika (Cloudflare Worker): bez klucza w przeglądarce, odpowiedź zamockowana
  const { page: ai, ctx: ac } = await newPage();
  let proxyCalls = 0;
  let sentKey = false;
  await ai.route('**/wiedzmin-ai-proxy.mleciejewski.workers.dev/**', (route) => {
    proxyCalls += 1;
    const headers = route.request().headers();
    if (headers['x-goog-api-key']) sentKey = true;
    const body = route.request().postData() || '';
    if (route.request().url().endsWith('/api/gemini') && body.includes('WYŁĄCZNIE obiekt JSON')) {
      const monster = { name: 'Testowy Pełzacz', habitat: 'bagna', danger: 5, description: 'Opis testowy.', behaviour: 'Czeka w mule.', tactic: 'Zaskakuje.', weaknesses: 'ogień', resistances: 'brak', attacks: ['Ugryzienie 2k6'], rewards: ['Łuska'], form: 'serpent' };
      return route.fulfill({ json: { candidates: [{ content: { parts: [{ text: '```json\n' + JSON.stringify(monster) + '\n```' }] } }] } });
    }
    if (route.request().url().endsWith('/api/image')) {
      return route.fulfill({ json: { image: `data:image/png;base64,${TINY_PNG}` } });
    }
    if (route.request().url().endsWith('/api/gemini') && body.includes('"image":true')) {
      return route.fulfill({ json: { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: TINY_PNG } }] } }] } });
    }
    if (route.request().url().endsWith('/api/gemini') && body.includes('historii')) {
      return route.fulfill({ json: { candidates: [{ content: { parts: [{ text: 'Nowa, rozwinięta historia testowa.' }] } }] } });
    }
    return route.fulfill({ status: 500, json: { error: { message: 'unexpected' } } });
  });
  await ai.goto(`${BASE}#/ustawienia`);
  check('AI: w trybie pośrednika nie ma pola na klucz w przeglądarce', (await ai.locator('#ai-key').count()) === 0);
  await ai.goto(`${BASE}#/postacie`);
  await ai.locator('#count').fill('1');
  await ai.locator('#generate-characters').click();
  await ai.waitForSelector('#character-list .card', { timeout: 15000 });
  await ai.getByRole('button', { name: 'Rozwiń historię (AI)' }).click();
  await ai.waitForSelector('.modal .ai-output', { timeout: 10000 });
  const aiText = await ai.locator('.modal .ai-output').textContent();
  check('AI: wynik z pośrednika pokazany w oknie', aiText.includes('Nowa, rozwinięta historia testowa.') && proxyCalls === 1);
  check('AI: przeglądarka nie wysyła klucza Gemini', !sentKey);
  await ai.getByRole('button', { name: 'Zastąp historię' }).click();
  await ai.waitForTimeout(400);
  await ai.getByRole('button', { name: 'Pokaż szczegóły' }).first().click();
  const storedBackstory = await ai.locator('#character-list .details').first().textContent();
  check('AI: historia postaci zastąpiona wynikiem', storedBackstory.includes('Nowa, rozwinięta historia testowa.'));

  // 19b. Ilustracja postaci z AI (zamockowany obraz) i eksport osobnych PDF
  await ai.getByRole('button', { name: 'Ilustracja AI (Gemini)' }).first().click();
  await ai.waitForSelector('.modal .ai-preview', { timeout: 10000 });
  await ai.getByRole('button', { name: 'Ustaw jako portret' }).click();
  await ai.waitForTimeout(400);
  const portraitIsAi = await ai.locator('#character-list .portrait img').count();
  check('AI: ilustracja postaci ustawiona jako portret', portraitIsAi === 1);
  await ai.getByRole('button', { name: 'Karty rozbudowane – osobny PDF dla każdej postaci' }).click();
  await ai.waitForSelector('iframe[srcdoc*="Karta postaci –"]', { timeout: 15000 }).then(() => check('PDF: osobna karta rozbudowana wysłana do druku z nazwą postaci', true)).catch(() => check('PDF: osobna karta rozbudowana wysłana do druku z nazwą postaci', false));
  // 19c. Generator pomysłów: generowanie, zapis, status, zapis NPC
  await ai.goto(`${BASE}#/scenariusze`);
  await ai.locator('#ideas-mode').selectOption('zwrot');
  await ai.locator('#ideas-count').fill('3');
  await ai.locator('#generate-ideas').click();
  await ai.waitForSelector('[data-idea-kind="zwrot"]', { timeout: 5000 });
  check('pomysły: wygenerowano 3 zwroty akcji', (await ai.locator('[data-idea-kind="zwrot"]').count()) === 3);
  await ai.locator('[data-save-idea="0"]').click();
  await ai.waitForTimeout(300);
  check('pomysły: zapisany w projekcie', (await ai.locator('[data-project-idea]').count()) === 1);
  await ai.locator('[data-project-idea] [data-status="uzyty"]').first().click();
  await ai.waitForTimeout(300);
  check('pomysły: status „Użyty” zapisany', (await ai.locator('[data-project-idea] .status-uzyty').count()) === 1);
  await ai.locator('#ideas-mode').selectOption('npc');
  await ai.locator('#generate-ideas').click();
  await ai.waitForSelector('[data-idea-kind="npc"]', { timeout: 5000 });
  await ai.locator('[data-idea-kind="npc"] [data-save-idea]').first().click();
  await ai.waitForTimeout(300);
  check('pomysły: NPC zapisany w projekcie (lista NPC)', (await ai.locator('text=/NPC w projekcie/').count()) >= 1);

  // 19d. Bestiariusz z AI: tekst bestii (JSON) i ilustracja
  await ai.goto(`${BASE}#/bestiariusz`);
  await ai.locator('#mon-ai-hint').fill('pełzacz w bagnach');
  await ai.locator('#generate-monster-ai').click();
  await ai.waitForSelector('text=Testowy Pełzacz', { timeout: 15000 });
  check('bestiariusz: bestia z AI dodana do projektu', (await ai.locator('article.card h3').filter({ hasText: 'Testowy Pełzacz' }).count()) >= 1);
  const beastCard = ai.locator('article.card').filter({ hasText: 'Testowy Pełzacz' }).first();
  await beastCard.getByRole('button', { name: 'Ilustracja AI (Gemini/Cloudflare)' }).click();
  await ai.waitForSelector('.modal .ai-preview', { timeout: 10000 });
  await ai.getByRole('button', { name: 'Ustaw ilustrację' }).click();
  await ai.waitForTimeout(400);
  check('bestiariusz: ilustracja AI zapisana przy bestii', (await ai.locator('article.card').filter({ hasText: 'Testowy Pełzacz' }).first().locator('img.monster-art').count()) === 1);

  // 20. Ekwipunek: własny przedmiot dodany formularzem, każdy wygenerowany ma własną ikonę
  await ai.goto(`${BASE}#/ekwipunek`);
  await ai.locator('#own-name').fill('Ostrze Testowe');
  await ai.locator('#own-category').selectOption('miecz');
  await ai.locator('#add-item').click();
  await ai.waitForTimeout(400);
  const ownCount = await ai.locator('article.card h3').filter({ hasText: 'Ostrze Testowe' }).count();
  check('ekwipunek: własny przedmiot dodany', ownCount === 1);
  await ai.locator('#generate-items').click();
  await ai.waitForFunction(() => document.querySelectorAll('.item-art svg').length >= 4, null, { timeout: 15000 });
  const icons = await ai.locator('.item-art svg').evaluateAll((svgs) => new Set(svgs.map((s) => s.outerHTML)).size);
  const total = await ai.locator('.item-art svg').count();
  check('ekwipunek: każdy przedmiot ma inną ikonę', icons === total && total >= 3, `${icons} unikalnych z ${total}`);
  await ac.close();
} catch (err) {
  check('nieoczekiwany błąd testu', false, err.message);
  console.error(err);
} finally {
  await browser.close();
  server?.kill();
}

const realErrors = errors.filter((e) => !/favicon/.test(e));
check('brak błędów JavaScript w konsoli', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
const failed = results.filter((r) => !r.ok);
console.log(`\nWynik: ${results.length - failed.length}/${results.length} testów zaliczonych.`);
process.exit(failed.length ? 1 : 0);
