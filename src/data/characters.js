// Tabele danych do generatora postaci (świat Wiedźmina, język polski).

export const RACES = [
  {
    id: 'czlowiek', name: 'Człowiek', statMods: {}, lifeSpan: [18, 70],
    skin: ['#f1d2b6', '#e2b48f', '#c98d63', '#a46a45', '#7b4a2e'],
    ears: 'round', height: [165, 195],
    note: 'Najliczniejsza rasa Północy; zmienna, adaptacyjna.',
  },
  {
    id: 'elf', name: 'Elf', statMods: { zrecznosc: 1, percepcja: 1, wytrzymalosc: -1 }, lifeSpan: [80, 400],
    skin: ['#f6e3d0', '#eed3bc', '#e1c0a3'], ears: 'pointed', height: [170, 200],
    note: 'Długowieczni, zwinni i dumni; wielu pamięta dawne królestwa Aen Elle.',
  },
  {
    id: 'krasnolud', name: 'Krasnolud', statMods: { sila: 1, wytrzymalosc: 2, zrecznosc: -1 }, lifeSpan: [100, 250],
    skin: ['#e9c2a0', '#d4a27c', '#b77e56', '#8f5b3a'], ears: 'round', height: [130, 150],
    note: 'Górnicy i kowale z Mahakamu; twardzi, uparci, pamiętliwi.',
  },
  {
    id: 'niziolek', name: 'Niziołek', statMods: { zrecznosc: 2, sila: -2, charyzma: 1 }, lifeSpan: [60, 120],
    skin: ['#f3d6bc', '#e6bb98', '#cf9b74'], ears: 'round', height: [95, 120],
    note: 'Pogodni, sprytni i zaskakująco odważni; ceną bywa zdrowy rozsądek.',
  },
  {
    id: 'polelf', name: 'Półelf', statMods: { inteligencja: 1, percepcja: 1 }, lifeSpan: [40, 160],
    skin: ['#f2d5bb', '#dfb794', '#c69470', '#a06d4a'], ears: 'slightly-pointed', height: [165, 190],
    note: 'Dziecko człowieka i elfa – odrzucany przez obie strony, często wyjątkowo bystry.',
  },
  {
    id: 'polork', name: 'Półork', statMods: { sila: 2, wytrzymalosc: 1, charyzma: -2 }, lifeSpan: [35, 70],
    skin: ['#c8a07c', '#a97d58', '#8c6244', '#6e4b33'], ears: 'round-tusked', height: [180, 205],
    note: 'Potomek ludzi i orków z Pustkowi; silny, ale nieufnie traktowany.',
  },
];

export const PROFESSIONS = [
  {
    id: 'wiedzmin', name: 'Wiedźmin', primary: ['sila', 'zrecznosc', 'percepcja'],
    skills: ['Tropienie potworów', 'Alchemia bojowa', 'Walka mieczem', 'Znajomość folkloru', 'Znaki (magia)', 'Unik'],
    specials: ['Mutacje Próby (wzrok kota, refleks)', 'Odporność na trucizny', 'Szybka regeneracja', 'Znak Igni / Aardu'],
    weapons: ['Stalowy miecz', 'Srebrny miecz'], armor: 'Pancerz skórzany wzmocniony', items: ['Mikstura Kota', 'Olej na potwory', 'Bomba Dymna'],
    money: [40, 160],
  },
  {
    id: 'mag', name: 'Mag', primary: ['inteligencja', 'charyzma', 'percepcja'],
    skills: ['Arkana', 'Wiedza o bestiach', 'Alchemia', 'Retoryka', 'Historia', 'Czytanie run'],
    specials: ['Znaki Aard i Quen', 'Zwój przywołania', 'Kontrola energii'],
    weapons: ['Laska runiczna', 'Sztylet'], armor: 'Szata magiczna', items: ['Księga zaklęć', 'Kryształ mocy', 'Zwój leczenia'],
    money: [60, 220],
  },
  {
    id: 'wojownik', name: 'Wojownik', primary: ['sila', 'wytrzymalosc', 'zrecznosc'],
    skills: ['Walka mieczem', 'Walka toporem', 'Tarcza', 'Taktyka', 'Wspinaczka', 'Zastraszanie'],
    specials: ['Szał bitewny', 'Parowanie ciosów', 'Odporność na strach'],
    weapons: ['Miecz bojowy', 'Topór dwuręczny', 'Tarcza okrągła'], armor: 'Kolczuga', items: ['Bandaż', 'Ration podróżny', 'Pochodnia'],
    money: [30, 120],
  },
  {
    id: 'lowca', name: 'Łowca', primary: ['zrecznosc', 'percepcja', 'wytrzymalosc'],
    skills: ['Tropienie', 'Łucznictwo', 'Przetrwanie', 'Zielarstwo', 'Skradanie', 'Wiedza o zwierzętach'],
    specials: ['Strzał precyzyjny', 'Znajomość szlaków', 'Pułapki myśliwskie'],
    weapons: ['Łuk długi', 'Kusza lekka'], armor: 'Skórzana kurta leśna', items: ['Sieć', 'Pułapka na zwierzynę', 'Zapas strzał'],
    money: [25, 110],
  },
  {
    id: 'bard', name: 'Bard', primary: ['charyzma', 'zrecznosc', 'inteligencja'],
    skills: ['Śpiew', 'Gra na lutni', 'Retoryka', 'Plotkowanie', 'Historia lokalna', 'Blef'],
    specials: ['Pieśń motywująca', 'Hipnotyczna melodia', 'Pamięć do ballad'],
    weapons: ['Rapier', 'Sztylet'], armor: 'Lekka kurtka', items: ['Lutnia', 'Zbiór ballad', 'Kostki do gry'],
    money: [35, 180],
  },
  {
    id: 'alchemik', name: 'Alchemik', primary: ['inteligencja', 'percepcja', 'wytrzymalosc'],
    skills: ['Alchemia', 'Zielarstwo', 'Medycyna', 'Wiedza o truciznach', 'Destylacja', 'Analiza'],
    specials: ['Eliksir odporności', 'Ulepszona destylacja', 'Antidotum uniwersalne'],
    weapons: ['Sztylet', 'Laska'], armor: 'Fartuch ochronny', items: ['Zestaw alchemiczny', 'Mikstura leczenia', 'Trucizna'],
    money: [50, 200],
  },
  {
    id: 'kupiec', name: 'Kupiec', primary: ['charyzma', 'inteligencja', 'percepcja'],
    skills: ['Handel', 'Wycena', 'Negocjacje', 'Język Wspólny', 'Etykieta', 'Prawo handlowe'],
    specials: ['Kontakty w gildiach', 'Zapis dłużników', 'Instynkt cenowy'],
    weapons: ['Krótki miecz (ochrona)'], armor: 'Płaszcz podróżny', items: ['Waga kupiecka', 'Lista kontaktów', 'Pieczęć gildii'],
    money: [150, 600],
  },
  {
    id: 'zlodziej', name: 'Złodziej', primary: ['zrecznosc', 'percepcja', 'inteligencja'],
    skills: ['Skradanie', 'Otwieranie zamków', 'Kradzież kieszonkowa', 'Ulica', 'Wspinaczka', 'Blef'],
    specials: ['Cichy krok', 'Sieć informatorów', 'Ucieczka w tłumie'],
    weapons: ['Sztylet', 'Krótka kusza'], armor: 'Skórzana kurtka', items: ['Wytrychy', 'Linka z hakiem', 'Czarna peleryna'],
    money: [20, 140],
  },
  {
    id: 'kaplan', name: 'Kapłan', primary: ['charyzma', 'wytrzymalosc', 'inteligencja'],
    skills: ['Teologia', 'Leczenie', 'Wiedza o demonach', 'Czytanie pism', 'Egzorcyzmy', 'Historia kościoła'],
    specials: ['Błogosławieństwo', 'Egzorcyzm (słaby)', 'Aura spokoju'],
    weapons: ['Kostur', 'Kadzielnica (cięższa)'], armor: 'Szata z amuletem', items: ['Symbol wiary', 'Woda święcona', 'Modlitewnik'],
    money: [20, 100],
  },
  {
    id: 'inna', name: 'Inna', primary: ['zrecznosc', 'sila', 'charyzma'],
    skills: ['Rzemiosło', 'Przetrwanie', 'Orientacja', 'Plotkowanie', 'Pierwsza pomoc'],
    specials: ['Talent życiowy', 'Nieoczekiwany dar'],
    weapons: ['Nóż', 'Kij'], armor: 'Zniszczony płaszcz', items: ['Plecak', 'Latarnia', 'Kociołek'],
    money: [10, 90],
  },
];

export const EXPERIENCE_LEVELS = [
  { id: 'poczatkujacy', name: 'Początkujący', level: 1, statBonus: 0, hpBonus: 0, skillBonus: 0, moneyMul: 1 },
  { id: 'doswiadczony', name: 'Doświadczony', level: 3, statBonus: 1, hpBonus: 6, skillBonus: 1, moneyMul: 1.6 },
  { id: 'weteran', name: 'Weteran', level: 6, statBonus: 2, hpBonus: 14, skillBonus: 2, moneyMul: 2.8 },
  { id: 'legendarny', name: 'Legendarny', level: 10, statBonus: 3, hpBonus: 28, skillBonus: 3, moneyMul: 5 },
];

export const ALIGNMENTS = [
  { id: 'losowy', name: 'Losowy' },
  { id: 'dobry', name: 'Dobry' },
  { id: 'neutralny', name: 'Neutralny' },
  { id: 'zly', name: 'Zły' },
  { id: 'niejednoznaczny', name: 'Moralnie niejednoznaczny' },
];

export const STAT_KEYS = ['sila', 'zrecznosc', 'inteligencja', 'percepcja', 'wytrzymalosc', 'charyzma'];
export const STAT_NAMES = {
  sila: 'Siła', zrecznosc: 'Zręczność', inteligencja: 'Inteligencja',
  percepcja: 'Percepcja', wytrzymalosc: 'Wytrzymałość', charyzma: 'Charyzma',
};

export const NAMES = {
  czlowiek: {
    male: ['Bogdan', 'Czesław', 'Dobrogost', 'Ludwik', 'Malwin', 'Radomir', 'Sławomir', 'Teodor', 'Zbylut', 'Borzywój', 'Kazimierz', 'Wilhelm', 'Hubert', 'Anzelm', 'Ostap', 'Witold', 'Mieczysław', 'Jarosław', 'Gerwazy', 'Bronisław'],
    female: ['Ada', 'Bożena', 'Dorota', 'Halina', 'Ilona', 'Jadwiga', 'Radmiła', 'Zofia', 'Wanda', 'Helena', 'Weronika', 'Mirosława', 'Ewelina', 'Ludmiła', 'Gertruda', 'Agnieszka', 'Brygida', 'Kunegunda'],
    surnames: ['Kowalski', 'Wróbel', 'Białobrzeski', 'Vanhof', 'Dunaj', 'Czarnowski', 'Lis', 'Szczepański', 'Kruk', 'Bielik', 'Strzelecki', 'Mrozek', 'Grabowski', 'Zawada', 'Sokół', 'Nowakowski', 'Wilczek', 'Piekarski'],
  },
  elf: {
    male: ['Aenvar', 'Caelan', 'Esselin', 'Caeron', 'Liandrel', 'Vaerys', 'Naevyn', 'Thaelor', 'Irvendil', 'Sylvran'],
    female: ['Eilaen', 'Thaelindra', 'Iwenn', 'Myriel', 'Ellandril', 'Seleanne', 'Aelirenn', 'Vaelyna', 'Niamhe', 'Ysoldé'],
    surnames: ['z Dol Ithlinne', 'z Dol Blathanna', 'z Aen Lacvarn', 'z Loc Muinne', 'z Ard Carraigh', 'z Tir na Lia', 'Sen Eilean', 'z Rivii'],
  },
  krasnolud: {
    male: ['Durgrim', 'Brandur', 'Torvald', 'Morkhan', 'Fjoldir', 'Grimdan', 'Hamdir', 'Bragi', 'Ulfar', 'Gorrik', 'Kaldrin'],
    female: ['Gurdrun', 'Helka', 'Brunhilda', 'Ildra', 'Thordis', 'Sigrun', 'Hilda', 'Ragnhild'],
    surnames: ['Syn Kamienia', 'Młotodzierżca', 'z Mahakamu', 'Żelazna Pięść', 'Kowadłowy', 'Złotobrody', 'z klanu Brokilon', 'Kopaczowy'],
  },
  niziolek: {
    male: ['Pudlo', 'Fulko', 'Wilk', 'Bertram', 'Dobrosław', 'Piotrek', 'Hubert', 'Kornel', 'Lutek', 'Młynek'],
    female: ['Mirka', 'Pękatka', 'Malina', 'Jagódka', 'Kasia', 'Wiolka', 'Zośka', 'Bożenka'],
    surnames: ['Kopytko', 'Pięknoszek', 'Łyżeczka', 'Hucz', 'Pęczak', 'Wiśniak', 'Dziurawy', 'Kłoszkowski'],
  },
  polelf: {
    male: ['Aldric', 'Eryk', 'Ilmar', 'Sebastian', 'Tristan', 'Lucjan', 'Feliks', 'Cyprian'],
    female: ['Asha', 'Elwira', 'Liana', 'Marisol', 'Nerys', 'Veronika', 'Vesna', 'Sylwia'],
    surnames: ['Półkrwi', 'z Brugge', 'Wierzbowski', 'z Mitzy', 'Liściasty', 'Szarobrody', 'z Lasu Brokilon'],
  },
  polork: {
    male: ['Garrok', 'Bruk', 'Mogrot', 'Kaszon', 'Thrag', 'Ghorm', 'Zurn', 'Dagor'],
    female: ['Ugra', 'Hrunna', 'Brakka', 'Morgha', 'Kasra', 'Ulga'],
    surnames: ['Syn Wielkiej Wody', 'Krwaworękiego', 'z Pustkowi', 'Bezimienny', 'Szpikowaty', 'Kamiennogłowy'],
  },
};

export const ORIGINS = [
  { id: 'miasto', name: 'Miasto', text: 'Wychowany w ciasnych kamienicach {miasto}, nauczył się, że każdy ma cenę – i że czasem warto tę cenę zapłacić z własnej kieszeni.' },
  { id: 'wies', name: 'Wieś', text: 'Pochodzi ze wsi pod {miasto}. Jako dziecko wysłuchał setek opowieści o strzygach i topielcach, a jedną z nich musiał przeżyć naprawdę.' },
  { id: 'szlachta', name: 'Szlachta', text: 'Syn (lub córka) zubożałego rodu z okolic {miasto}. Majątek przegrał w kartach, a honor ledwo utrzymał się w garści.' },
  { id: 'gildia', name: 'Gildia', text: 'Terminował w gildii rzemieślniczej w {miasto}, aż mistrz zniknął w niewyjaśnionych okolicznościach, a uczeń zabrał jego księgi.' },
  { id: 'gory', name: 'Góry', text: 'Dorastał w kopalni pod {miasto}. Pod ziemią nauczył się cierpliwości, a także tego, że to, co wydobywa się z głębi, rzadko chce wracać na powierzchnię.' },
  { id: 'las', name: 'Las', text: 'Wychowany przez zielarkę na skraju puszczy Brokilon. Z lasu wyniósł ciszę, szacunek do natury i nieufność wobec wszystkiego, co chodzi na dwóch nogach.' },
  { id: 'wojna', name: 'Wojna', text: 'Służył w oddziale najemniczym, który splądrował wieś pod {miasto}. Od tamtej pory nie potrafi spać bez miecza przy łóżku.' },
  { id: 'sierociniec', name: 'Sierociniec', text: 'Wychował się w przytułku przy świątyni w {miasto}. Ktoś każdego miesiąca płacił za jego utrzymanie – i nigdy nie podał swojego nazwiska.' },
];

export const CITIES = ['Novigrad', 'Wyzima', 'Oxenfurt', 'Vizima', 'Ard Carraigh', 'Tretogor', 'Cintra', 'Kaedwen', 'Velen', 'Beauclair', 'Temerzyn', 'Wyzima Północna', 'Lan Exeter', 'Tretogor Górna', 'Skellige'];

export const APPEARANCE = {
  height: ['niski', 'średniego wzrostu', 'wysoki', 'bardzo wysoki'],
  build: ['szczupła', 'wysportowana', 'krępa', 'masywna', 'chuda i żylasta', 'miękka, o łagodnych rysach'],
  hair: ['kruczoczarne', 'kasztanowe', 'płowe', 'siwe', 'rude', 'jasnoblond', 'krótko ostrzyżone', 'splecione w warkocz', 'łyse przy skroniach'],
  eyes: ['szare', 'zielone', 'błękitne', 'piwne', 'bursztynowe (kocie)', 'zielononiebieskie', 'czarne'],
  marks: ['blizna przez policzek', 'pieprzyk nad ustami', 'tatuaż runiczny na przedramieniu', 'złamany nos', 'brakujący palec', 'oparzenie na dłoni', 'siwa pasemka', 'kolczyk w uchu', 'blizna po ugryzieniu', 'brak zęba', 'wyraźne piegi'],
  clothing: ['podniszczony płaszcz z kapturem', 'skórzana kurtka z mosiężnymi ćwiekami', 'wełniany kaftan i wysokie buty', 'zbroja łuskowa (wyblakła)', 'szata z gwiazdami', 'futro i wilcza skóra na ramionach', 'strój kupca z wyhaftowanym herbem'],
};

export const PERSONALITY = {
  dobry: ['empatyczny', 'uczciwy', 'opiekuńczy', 'szlachetny', 'ufny'],
  neutralny: ['pragmatyczny', 'ostrożny', 'chłodny', 'spokojny', 'sceptyczny'],
  zly: ['bezwzględny', 'przebiegły', 'okrutny', 'ambitny', 'mściwy'],
  niejednoznaczny: ['rozdarty', 'kłamliwy z przekonania', 'lojalny wobec kłopotów', 'cyniczny, lecz z sercem', 'skrywający ciemną przeszłość'],
};

export const MOTIVATIONS = [
  'Odzyskać rodzinny majątek skradziony przez lichwiarza.',
  'Odnaleźć zaginioną siostrę, która przepadła w Brokilonie.',
  'Zemścić się na łowcy, który zabił jego mistrza.',
  'Zdobyć wystarczająco dużo koron, by kupić spokojną karczmę.',
  'Poznać prawdę o swoim pochodzeniu.',
  'Pozbyć się przekleństwa, które przywiózł z wyprawy.',
  'Chronić ludzi, których nikt inny nie chce bronić.',
  'Udowodnić, że mimo wszystko jest coś warty.',
  'Zdobyć sławę w pieśniach bardów.',
  'Ochronić dziecko, które zna tylko on/ona.',
];

export const SECRETS = [
  'Podpisał układ z upiorem, by ocalić życie ukochanej, i wciąż płaci za to część duszy.',
  'Jest zbiegiem z kopalni, za którego głowę wyznaczono nagrodę.',
  'Ukrywa list od zmarłego króla z roszczeniem do tronu.',
  'Dwukrotnie zdradził kompanów, za każdym razem za dobrą cenę.',
  'Jest w połowie rusałką i co noc słyszy wołanie z jeziora.',
  'Zabił człowieka, którego uważano za niewinnego.',
  'Należy do tajnego bractwa łowców potworów, które zakazało mu rozmów.',
  'Wie, kto podpalił wioskę – i milczy, bo sprawca płaci mu co miesiąc.',
  'Nosi ukrytą mutację, której boi się nawet on sam.',
  'Nie jest tym, za kogo się podaje – tożsamość skradł od zmarłego kupca.',
];

export const WEAKNESSES = [
  'Nie potrafi odmówić komuś w potrzebie.',
  'Ma słabość do hazardu i złych trunków.',
  'Boi się wody i nie umie pływać.',
  'Zbyt ufa bardom i ich obietnicom.',
  'Nie znosi kłamstw – i sam czasem kłamie zbyt często.',
  'Przy wielkich tłumach traci przytomność umysłu.',
  'Jest uzależniony od ziół uspokajających.',
  'Nie potrafi zostawić pracy niedokończonej.',
  'Podatny na urok i pochlebstwa.',
  'Ma gorącą głowę i rzadko myśli przed działaniem.',
];

export const BACKSTORY_OPENERS = [
  'Historia zaczęła się, gdy {imie} wrócił do {miasto} po wielu latach nieobecności.',
  'Nikt w okolicy nie wiedział, skąd {imie} przybył, aż pewnej nocy spłonął stary młyn.',
  'Pierwszym wspomnieniem {imie} jest zapach mokrej ziemi i krzyk, którego nie potrafi zapomnieć.',
  'Gdy {imie} miał {wiek} lat, otrzymał list, który zmienił wszystko.',
];
export const BACKSTORY_MIDDLES = [
  'Przez kilka lat pracował jako {zawod}, zbierając doświadczenie i długi.',
  'Zdobył pierwsze znaczące doświadczenie w walce z {potwor}, która zabiła jego najbliższych.',
  'Spotkał {npc}, który pokazał mu drogę do {profesja_slowo}.',
  'Kilka lat spędził w drodze, pomagając każdemu, kto zapłacił – lub kto tego potrzebował.',
];
export const BACKSTORY_ENDINGS = [
  'Dziś szuka czegoś, czego sam jeszcze nie potrafi nazwać.',
  'Każdy jego krok prowadzi do decyzji, które wkrótce będą musiały zostać podjęte.',
  'Nikt nie wie, czy wróci do domu – on sam także nie jest tego pewien.',
  'Wciąż wierzy, że można jeszcze coś naprawić.',
];
