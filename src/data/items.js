// Potwory, przedmioty i mikstury – wspólne dane dla generatorów.
export const ITEM_POTIONS = [
  { name: 'Mikstura Kota', effect: 'Widzenie w ciemności przez 6 godzin; +2 do Percepcji.' },
  { name: 'Eliksir Gwiazdy', effect: 'Przywraca 2k6 punktów życia i usuwa jeden efekt trucizny.' },
  { name: 'Olej na strzygi', effect: '+3 do ataku przeciw nieumarłym przez jedną walkę.' },
  { name: 'Wywar Niedźwiedzia', effect: '+2 do Siły przez 1 godzinę; po działaniu -1 do Zręczności.' },
  { name: 'Płyn Rozpaczy', effect: 'Usuwa strach; po 10 minutach wywołuje senność.' },
  { name: 'Antidotum Bolotne', effect: 'Neutralizuje trucizny pochodzenia zwierzęcego.' },
  { name: 'Mikstura Szybkości', effect: 'Dodatkowa akcja w każdej rundzie przez 3 rundy.' },
  { name: 'Wywar Smoczej Krwi', effect: 'Odporność na ogień przez 1 godzinę.' },
];

export const RARITIES = [
  { id: 'pospolity', name: 'Pospolity', weight: 50, valueMul: 1 },
  { id: 'niezwykly', name: 'Niezwykły', weight: 30, valueMul: 2.5 },
  { id: 'rzadki', name: 'Rzadki', weight: 14, valueMul: 6 },
  { id: 'legendarny', name: 'Legendarny', weight: 5, valueMul: 15 },
  { id: 'unikat', name: 'Unikat', weight: 1, valueMul: 40 },
];

export const ITEM_CATEGORIES = [
  { id: 'miecz', name: 'Miecz', bases: ['Miecz stalowy', 'Miecz srebrny', 'Miecz elfi', 'Miecz bojowy', 'Rapier'], damage: ['2k6', '2k8', '3k6', '3k8'], baseValue: 120, stat: 'Walka mieczem' },
  { id: 'topor', name: 'Topór', bases: ['Topór dwuręczny', 'Topór krasnoludzki', 'Topór bojowy', 'Berdysz'], damage: ['2k8', '3k6', '3k8', '4k6'], baseValue: 150, stat: 'Walka toporem' },
  { id: 'kusza', name: 'Kusza', bases: ['Kusza lekka', 'Kusza ciężka', 'Kusza powtarzalna', 'Kusza krasnoludzka'], damage: ['2k6', '3k6', '3k8'], baseValue: 140, stat: 'Strzelectwo' },
  { id: 'pancerz', name: 'Pancerz', bases: ['Pancerz skórzany', 'Kolczuga', 'Zbroja łuskowa', 'Pancerz płytowy', 'Kirys'], damage: null, baseValue: 180, stat: 'Ochrona' },
  { id: 'mikstura', name: 'Mikstura', bases: ['Mikstura', 'Eliksir', 'Olej', 'Wywar'], damage: null, baseValue: 40, stat: 'Alchemia' },
  { id: 'artefakt', name: 'Artefakt', bases: ['Amulet', 'Kamień mocy', 'Pierścień', 'Runa', 'Talizman'], damage: null, baseValue: 200, stat: 'Arkana' },
  { id: 'magiczny', name: 'Przedmiot magiczny', bases: ['Różdżka', 'Kula przywołania', 'Księga zaklęć', 'Lustro duszy', 'Zwój'], damage: null, baseValue: 260, stat: 'Arkana' },
];

export const ITEM_PREFIXES = ['Strzygowy', 'Bruxowy', 'Krwawy', 'Leśny', 'Srebrzysty', 'Kowalski', 'Mglisty', 'Gwiezdny', 'Wilczy', 'Zamarznięty', 'Czarny', 'Zdradziecki'];
export const ITEM_SUFFIXES = ['z Velen', 'z Mahakamu', 'z Brokilonu', 'z Novigradu', 'ze Skellige', 'Wiedźmiński', 'Krasnoludzki', 'Zapomniany', 'Pustkowia', 'Bagien', 'Upiora', 'Cesarzowej'];
export const ITEM_PROPERTIES = [
  'Zadaje dodatkowe obrażenia wobec nieumarłych.',
  'Odporność na jeden typ żywiołu (ogień, lód lub trucizna).',
  '+1 do Percepcji podczas nocnych wypraw.',
  'Regeneruje 1 punkt życia co rundę, dopóki nosi go właściciel.',
  'Raz dziennie można wywołać efekt pieczęci Aard.',
  'Przy trafieniu krytycznym przeciwnik traci turę.',
  'Ostrzega przed trucizną – kolor płynu zmienia się w pobliżu zagrożenia.',
  'Nie może zostać zniszczony przez ogień ani kwas.',
];
export const ITEM_DESCRIPTIONS = [
  'Kowal wykuł go z meteorytu, który spadł na bagna pod Velen.',
  'Ostrze zachowało ślady runicznego grawerunku, którego nikt nie potrafi odczytać.',
  'Przechodził z rąk do rąk przez trzy pokolenia łowców, każdy zostawił na nim znak.',
  'Według legendy przeklęty przez krasnoludzkiego mistrza, który nie chciał się rozstać z dziełem.',
  'Znaleziony w grobowcu elfickiego rycerza, zbudowany z lekkiego, lecz wytrzymałego stopu.',
  'Zrobiony na zamówienie kupca z Novigradu, który zginął, zanim odebrał przesyłkę.',
];

export const MONSTERS_BASE = [
  { id: 'utopiec', name: 'Utopiec', habitat: 'Bagna, jeziora, stawy', danger: 2, behaviour: 'Czatuje w mętnej wodzie i ciągnie ofiary w głąb.', weakness: 'Srebro, ogień na brzegu', resist: 'Lód, trucizna', attacks: ['Uchwyt wodny 1k8', 'Pazury 1k6'], tactic: 'Wciąga przeciwnika do wody, zanim wyjdzie na brzeg.' },
  { id: 'strzyga', name: 'Strzyga', habitat: 'Stare cmentarze, zgliszcza wsi', danger: 4, behaviour: 'Nocny łowca, który zabija przy urodzeniu lub przy zbyt długim głodzie.', weakness: 'Srebro, znaki Igni', resist: 'Trucizna', attacks: ['Szpony 2k8', 'Gryzienie 1k10 (krwotok)'], tactic: 'Atakuje nagle z dachu lub z mgły; powraca po każdym trafieniu.' },
  { id: 'bruxa', name: 'Bruxa', habitat: 'Wiejskie chaty, pobliskie lasy', danger: 3, behaviour: 'Wampirzyca, która rzuca urok i wysysa siłę ofiar.', weakness: 'Olej na nieumarłych, ogień', resist: 'Urok (częściowo)', attacks: ['Pazury 1k8', 'Wyssanie siły 1k6 (osłabienie)'], tactic: 'Najpierw uwodzi ofiarę, potem zbliża się w ciemności.' },
  { id: 'upior', name: 'Upiór', habitat: 'Zamki, grobowce, cmentarze', danger: 3, behaviour: 'Duch niespokojnego zmarłego, przywiązany do miejsca śmierci.', weakness: 'Ustalenie przyczyny śmierci, srebro', resist: 'Fizyczne obrażenia (50%)', attacks: ['Dotyk zimna 1k8', 'Krzyk przerażenia (test Woli)'], tactic: 'Atakuje z zaskoczenia, znika w ścianach.' },
  { id: 'nekker', name: 'Nekker', habitat: 'Jaskinie, opuszczone kopalnie', danger: 1, behaviour: 'Stadne, głupie, lecz zjadliwe bestie żyjące pod ziemią.', weakness: 'Ogień, dym', resist: 'Brak', attacks: ['Ugryzienie 1k6', 'Pazury 1k4'], tactic: 'Atakuje w grupach po 5–10 sztuk, zasypując przeciwnika.' },
  { id: 'wilkolak', name: 'Wilkołak', habitat: 'Lasy, pogórza', danger: 4, behaviour: 'Człowiek przeklęty pełnią, w nocy zamieniający się w bestię.', weakness: 'Srebro, znaki Quen', resist: 'Fizyczne (częściowo)', attacks: ['Szpony 2k6', 'Gryzienie 2k8 (zarażenie)'], tactic: 'Goni ofiarę, a po zranieniu wycofuje się do kryjówki.' },
  { id: 'leszy', name: 'Leszy', habitat: 'Puszcze i stare drzewa', danger: 3, behaviour: 'Duch lasu – strażnik zwierząt, wrogi wobec drwali i kłusowników.', weakness: 'Ofiara z miodu i chleba', resist: 'Wiatr, trucizny', attacks: ['Konary 2k6', 'Zwodzenie we mgle'], tactic: 'Miesza ślady, prowadzi w pułapkę, przyzywa zwierzęta.' },
  { id: 'rusalka', name: 'Rusałka', habitat: 'Jeziora i rzeki', danger: 2, behaviour: 'Piękna, zwodnicza, śpiewa, by zwabić wędrowców do wody.', weakness: 'Żelazo, sól', resist: 'Urok', attacks: ['Pazury wodne 1k6', 'Pieśń (test Woli)'], tactic: 'Pojawia się na brzegu i prosi o pomoc.' },
  { id: 'gryf', name: 'Gryf', habitat: 'Szczyty górskie i skały', danger: 5, behaviour: 'Drapieżny ptasiolew – terytorialny, ciągle głodny.', weakness: 'Srebro, stałe lądowanie na ziemi', resist: 'Wiatr', attacks: ['Dziób 2k8', 'Szpony 2k6', 'Przelot (obrażenia z góry)'], tactic: 'Atakuje z powietrza i odlatuje, by wrócić z zaskoczenia.' },
  { id: 'kikimora', name: 'Kikimora', habitat: 'Chaty, stodoły, młyny', danger: 2, behaviour: 'Domowy duch, który podrzuca problemy, a gdy go zlekceważysz – zabija.', weakness: 'Dary dla domu, miód', resist: 'Brak', attacks: ['Dotyk 1k6', 'Przekleństwo (słabość)'], tactic: 'Psuje przedmioty, zamyka drzwi, po czym atakuje we śnie.' },
  { id: 'endriaga', name: 'Endriaga', habitat: 'Pogórza, rzadziej nizina', danger: 4, behaviour: 'Mutant pochodzenia ludzkiego; ogromny, głupi, bolesny.', weakness: 'Ogień, miecz srebrny', resist: 'Fizyczne (25%)', attacks: ['Uderzenie 2k10', 'Zmiażdżenie 3k6'], tactic: 'Brnie w bezpośrednią walkę, ignorując ból.' },
  { id: 'ghul', name: 'Ghul', habitat: 'Cmentarze, pola bitew', danger: 2, behaviour: 'Zjadacz zwłok, często w grupach, płochliwy na światło.', weakness: 'Światło, ogień', resist: 'Trucizna', attacks: ['Pazury 1k6', 'Gryzienie 1k8 (trucizna)'], tactic: 'Atakuje z ciemności, wycofuje się przy świetle.' },
  { id: 'wiwerna', name: 'Wiwerna', habitat: 'Góry i skalne urwiska', danger: 4, behaviour: 'Mała, lecz zjadliwa smoczyca bez skrzydeł, polująca na owce i ludzi.', weakness: 'Odtrutki na jad, ogień', resist: 'Trucizna', attacks: ['Ugryzienie 2k6 (jad)', 'Ogon 1k10'], tactic: 'Pikuje z góry, pluje jadem.' },
  { id: 'bazyliszek', name: 'Bazyliszek', habitat: 'Ruiny, studnie, groty', danger: 5, behaviour: 'Kogut z ogonem węża; spojrzenie zamienia w kamień tych, którzy patrzą mu w oczy.', weakness: 'Lustro, zakryte oczy', resist: 'Trucizna', attacks: ['Dziób 2k6', 'Spojrzenie (test Zręczności lub kamień)'], tactic: 'Zbliża się od tyłu, trzyma ofiarę na dystans.' },
  { id: 'topielec', name: 'Topielec', habitat: 'Staw, młyńskie koło', danger: 2, behaviour: 'Duch utopionego, zazdrosny o żywych, przywiązany do wody.', weakness: 'Ogień, powrót ciała do ziemi', resist: 'Woda', attacks: ['Uchwyt 1k6', 'Szept (strach)'], tactic: 'Ciągnie za nogi, udając pomocną dłoń.' },
  { id: 'smok', name: 'Smok (młody)', habitat: 'Szczyty, jaskinie', danger: 8, behaviour: 'Potężna bestia, terytorialna i inteligentna; rzadki, lecz śmiertelny.', weakness: 'Słabe punkty w łuskach, pułapki', resist: 'Ogień', attacks: ['Ugryzienie 4k8', 'Pazury 3k6', 'Ziejący ogień 3k10'], tactic: 'Walczy z góry, używa ognia, ucieka, gdy ma ranę.' },
];

export const MONSTER_MODS = [
  { id: 'alfa', name: 'Alfa', hpMul: 1.4, dangerAdd: 1, note: 'przywódca stada' },
  { id: 'mlody', name: 'Młody', hpMul: 0.7, dangerAdd: -1, note: 'nieopierzony, ale żarłoczny' },
  { id: 'stary', name: 'Stary', hpMul: 1.2, dangerAdd: 1, note: 'wyjątkowo sprytny' },
  { id: 'przeklety', name: 'Przeklęty', hpMul: 1.3, dangerAdd: 1, note: 'zmieniony czarem' },
  { id: 'wsciekly', name: 'Wściekły', hpMul: 1.1, dangerAdd: 0, note: 'ranny i gotów do walki' },
  { id: 'zwykly', name: 'Zwykły', hpMul: 1, dangerAdd: 0, note: 'typowy egzemplarz' },
];
