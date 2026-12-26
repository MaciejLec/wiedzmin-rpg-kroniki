# Wiedźmin RPG – Kroniki Kontynentu

Aplikacja dla Mistrza Gry: automatyczne przygotowanie przygody RPG w uniwersum Wiedźmina.
Działa w przeglądarce, bez instalacji, bez kont i bez płatnych API.

**Strona:** https://maciejlec.github.io/wiedzmin-rpg-kroniki/
**Repozytorium:** https://github.com/MaciejLec/wiedzmin-rpg-kroniki

## Funkcje

| Zakładka | Co robi |
|---|---|
| Panel główny | Liczniki projektu, skrót do generatorów, pobranie kompletnej przygody |
| Generator postaci | 1–12 postaci; rasa, profesja, doświadczenie, charakter; statystyki, historia, ekwipunek; portret SVG; 9 stylów + styl własny; nowa ilustracja bez zmiany postaci; własny portret (wgranie pliku); PNG; karta PDF (jedna strona / rozbudowana / wszystkie w jednym PDF) |
| Generator map | 12 typów (świat … pole bitwy), wielkość, szczegółowość 1–3, 5 stylów, siatka RPG, nazwy, punkty zainteresowania; edycja nazw; znaczniki dodawane kliknięciem i usuwane; PDF i PNG; mapa powiązana ze scenariuszem |
| Generator scenariuszy | 1–10 graczy, 5 długości, 9 rodzajów, 4 poziomy trudności, 6 klimatów, 7 lokalizacji (+ „Inna”); 18 wymaganych sekcji; akty z opisem, dialogiem NPC, działaniami, testami, konsekwencjami sukcesu i porażki; oceny (gwiazdki, 6 kategorii, komentarz); GENERUJ PODOBNY / GENERUJ ZUPEŁNIE INNY; PDF |
| Generator pomysłów (w „Generator scenariuszy”) | Zwroty akcji, haczyki, miejsca i legendy, wydarzenia, NPC z osobowością (zapis do NPC projektu), zestawy do sesji (otwarcie, konflikt, zakończenie); lista pomysłów w projekcie ze statusami Nowy/Użyty/Odrzucony, rozwijanie przez AI i kopiowanie |
| Bestiariusz | Generator potworów z katalogu (16 gatunków, modyfikatory), własne potwory, ilustracja SVG każdego potwora |
| Ekwipunek | Miecze, topory, kusze, pancerze, mikstury, artefakty, przedmioty magiczne; 5 poziomów rzadkości; ikona SVG |
| Moje przygody | Wiele projektów: tworzenie, kopiowanie, zmiana nazwy, usuwanie, eksport i import JSON, notatki |
| Ustawienia | Domyślny styl portretów, styl własny, wydruk kolorowy / czarno-biały, ograniczenie animacji, usuwanie danych |

**Kompletna przygoda (PDF, A4):** okładka, spis treści z numerami stron, scenariusz, mapy, karty postaci, karty NPC, bestiariusz, ekwipunek, notatki MG oraz numeracja stron w stopce.

## Asystent AI (Google Gemini) – opcjonalny

Funkcje AI łączą się z Google Gemini przez własny pośrednik na Cloudflare Workers (`worker/`). Klucz API leży w sekrecie Workera, więc nie jest w kodzie, w repozytorium ani w przeglądarce. Użytkownik nie musi nic konfigurować.

Przyciski AI:
- **Postacie:** „Rozwiń historię (AI)” – zastępuje historię postaci.
- **Scenariusze:** „Wzbogać scenariusz (AI)” – wstęp, zwroty akcji i głosy NPC trafiają do notatek projektu.
- **Bestiariusz:** „Opisz potwora (AI)” – dla potworów z projektu.
- **Mapy:** „Wymyśl nazwy lokacji (AI)” – nazwy wstawiane do lokacji.
- **Bestiariusz:** „Wygeneruj bestię (AI)” – nowy potwór w formacie JSON (opcjonalna podpowiedź), zapisywany w projekcie; „Ilustracja AI” przy potworze z projektu.

Zasady:
- Zapytanie wysyłane jest dopiero po kliknięciu. Wysyłany jest tylko fragment potrzebny do danej funkcji, nie cały projekt.
- Wynik zawsze pokazujemy w oknie: można go zastosować, skopiować albo zamknąć.
- Pośrednik przyjmuje zapytania tylko z dozwolonych stron (`ALLOWED_ORIGINS` w `worker/wrangler.toml`), ogranicza rozmiar żądania i długość odpowiedzi. Akceptuje tylko modele `gemini-*`.
- Ilustracje (portrety, mapy) mają dwóch dostawców do wyboru w Ustawieniach: **Cloudflare Workers AI** (FLUX.1 schnell, darmowy dzienny limit, domyślny) albo **Gemini** (wymaga płatnego planu w Google AI Studio).
- Domyślny model tekstowy: `gemini-3.5-flash-lite`. Model można zmienić w Ustawieniach; „Sprawdź dostępne modele” pokazuje listę z serwera.
- Limity i koszty zależą od konta Google (darmowy limit w AI Studio). Błędy (limit 429, awaria, brak połączenia) są pokazywane po polsku.

### Wdrożenie pośrednika

```bash
cd worker
npx wrangler login                      # raz, w przeglądarce
npx wrangler secret put GEMINI_API_KEY  # klucz wpisujesz w terminalu, nie zapisuje się w pliku
# Workers AI (obrazy Cloudflare) jest powiązane w wrangler.toml – nie wymaga klucza
npx wrangler deploy
```

Adres pośrednika jest stałą `AI_PROXY_URL` w `src/lib/gemini.js`. Po zmianie nazwy Workera zaktualizuj ją i przebuduj stronę.

**Ograniczenie:** strona nie uwierzytelnia użytkownika. Ktoś, kto poza przeglądarką wyśle żądanie z podrobionym nagłówkiem `Origin`, może zużyć limit Gemini. Dla pełnej ochrony trzeba dodać limit zapytań na IP (np. Rate Limiting Cloudflare) albo logowanie.

## Uruchomienie lokalnie

```bash
npm install
npm run dev        # podgląd na http://localhost:5173
npm test           # testy jednostkowe (node:test)
npm run build      # build do katalogu dist/
npm run test:e2e   # testy w przeglądarce (Playwright + Chromium; najpierw npx playwright install chromium)
```

## Publikacja

Publikacja jest zautomatyzowana:

1. Zmiany w kodzie wprowadza Claude Code lub programista.
2. `npm run publish -- "Opis zmiany"` uruchamia testy i build. **Jeśli coś nie przejdzie, nic nie jest commitowane ani wysyłane.**
3. Commit i push do `main`.
4. GitHub Actions (`.github/workflows/deploy.yml`) uruchamia testy jednostkowe i przeglądarkowe, buduje aplikację i wdraża ją na GitHub Pages. Po wdrożeniu workflow sprawdza, czy strona odpowiada poprawnie.

Wdrożenie rusza tylko po przejściu wszystkich testów. W repozytorium nie ma żadnych tokenów ani kluczy – autoryzacja do GitHuba odbywa się przez zalogowane `gh`/`git` na maszynie dewelopera oraz przez wbudowany `GITHUB_TOKEN` w Actions.

## Decyzje projektowe

- **Vanilla JavaScript + Vite, bez React.** Aplikacja ma kilka widoków i prosty stan; framework dodałby zależności bez wartości. Jedyne zależności produkcyjne: brak. Narzędzia: Vite (build), Playwright (testy przeglądarkowe).
- **Hash-router (`#/...`).** Działa na GitHub Pages bez konfiguracji serwera i bez przekierowań 404.
- **Ścieżki względne (`base: './'`).** Ta sama kompilacja działa lokalnie i pod `/wiedzmin-rpg-kroniki/`.
- **Deterministyczne generatory (mulberry32).** Ten sam seed daje tę samą postać, mapę, scenariusz. Pozwala to ponownie odtworzyć wynik i testować go.
- **Ilustracje algorytmiczne w SVG, bez API.** Portret składa się z parametrów postaci (rasa, profesja, kolor oczu, włosy, blizny, akcent kolorystyczny) i filtrów stylu. Każda postać ma inny seed portretu. Nie ma obrazów zastępczych ani wspólnej grafiki.
- **„Styl własny” działa na słowach kluczowych**, nie na modelu AI: opis jest analizowany pod kątem stylu bazowego (np. „akwarela”, „mroczny”) i koloru (np. „zielony”). To świadome ograniczenie – generowanie obrazu z opisu wymagałoby płatnego API.
- **Generator scenariuszy z tabel i szablonów.** Haczyk, konflikt, zwrot akcji, wydarzenia, NPC i dylematy są składane z tabel; losowanie jest deterministyczne. Wariant „podobny” zachowuje klimat, region, długość i poziom trudności, a zmiany wynikające z ocen (gwiazdki, kategorie, komentarz) są podane w „Uwzględnionych ocenach”. Wariant „zupełnie inny” ignoruje oceny i zmienia typ, nastrój i region. Haczyk i zwrot są wybierane tak, by nie powtórzyć poprzedniego.
- **Klucz AI tylko po stronie serwera.** Strona na GitHub Pages nie ma backendu, więc zapytania AI przechodzą przez pośrednika Cloudflare Worker; klucz jest jego sekretem, a przeglądarka go nie widzi.
- **Zapis w localStorage** (klucz `wiedzmin-rpg-kroniki:v1`). Każda zmiana zapisuje się od razu. Błąd zapisu (brak miejsca) jest pokazywany użytkownikowi, a nie ukrywany. Uszkodzone dane nie blokują startu aplikacji.
- **PDF przez okno druku przeglądarki** (ukryty `iframe` + `print()`), a nie przez bibliotekę PDF. Dzięki temu polskie znaki są poprawne, nie trzeba ładować fontów, a wydruk działa na każdej drukarce. Użytkownik wybiera „Zapisz jako PDF”.
- **Spis treści z numerami stron** jest liczony w przeglądarce ze znanej wysokości rozdziałów (każdy rozdział zaczyna się od nowej strony). Sprawdzono go na faktycznym PDF: wszystkie pozycje zgadzają się z numerami stron.
- **Długie generowanie z paskiem postępu i anulowaniem.** Generatory oddają sterowanie między krokami (`requestAnimationFrame`/`setTimeout`), a przycisk „Anuluj” przerywa całą partię (AbortController).
- **Publiczne repozytorium.** GitHub Pages na darmowym koncie wymaga publicznego repozytorium.

## Ograniczenia

- **Numery stron w stopce** („Strona N”) działają w przeglądarkach opartych na Chromium (Chrome, Edge). Safari i Firefox mogą je pominąć; spis treści wtedy nadal pokazuje numery.
- **Ilustracje są stylizowanymi rysunkami wektorowymi**, a nie fotorealistycznymi obrazami. Wgrany własny portret zastępuje wygenerowany.
- **Dane są lokalne dla przeglądarki i urządzenia.** Przed wyczyszczeniem danych przeglądarki wyeksportuj projekty do JSON.
- **Tabele treści są po polsku, z motywami z uniwersum**, ale nie są oficjalnym materiałem CD Projekt RED. Aplikacja jest fanowskim narzędziem.
