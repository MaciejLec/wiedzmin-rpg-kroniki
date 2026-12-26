// Treści do generatora scenariuszy: regiony, typy przygód, nastroje, haczyki, zwroty akcji i sceny.
// Symbole w szablonach: {miasto} {potwor} {przedmiot} {frakcja} {ofiara} {zleceniodawca} {npc} {lokacja}

export const PLAYER_COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const LENGTHS = [
  { id: 'godzina', name: '1 godzina', acts: 1, sessions: 1, encounters: 1 },
  { id: 'kilka-godzin', name: '2–3 godziny', acts: 2, sessions: 1, encounters: 2 },
  { id: 'cztery-szesc', name: '4–6 godzin', acts: 3, sessions: 1, encounters: 3 },
  { id: 'kilka-sesji', name: 'Kilka sesji', acts: 4, sessions: 3, encounters: 3 },
  { id: 'kampania', name: 'Długa kampania', acts: 6, sessions: 8, encounters: 4 },
];

export const ADVENTURE_TYPES = [
  { id: 'sledztwo', name: 'Śledztwo' },
  { id: 'polowanie', name: 'Polowanie na potwora' },
  { id: 'intryga', name: 'Intryga polityczna' },
  { id: 'horror', name: 'Horror' },
  { id: 'eksploracja', name: 'Eksploracja' },
  { id: 'skarb', name: 'Poszukiwanie skarbu' },
  { id: 'wojna', name: 'Wojna' },
  { id: 'tajemnica', name: 'Tajemnica' },
  { id: 'mieszana', name: 'Przygoda mieszana' },
];

export const DIFFICULTIES = [
  { id: 'latwy', name: 'Łatwy', dc: 10, encounterMul: 0.7, rewardMul: 0.8 },
  { id: 'sredni', name: 'Średni', dc: 13, encounterMul: 1, rewardMul: 1 },
  { id: 'trudny', name: 'Trudny', dc: 16, encounterMul: 1.3, rewardMul: 1.4 },
  { id: 'bardzo-trudny', name: 'Bardzo trudny', dc: 19, encounterMul: 1.6, rewardMul: 2 },
];

export const MOODS = [
  {
    id: 'mroczny', name: 'Mroczny', words: ['cień', 'zgnilizna', 'zimno', 'ciche szepty'],
    openings: ['Mgła spływa z gór, a wraz z nią chłód, który wnika aż do kości.', 'Miasto zamarło, zamknięte na trzy spusty i z oknami zasłoniętymi szmatami.'],
    notes: ['Nie zdradzaj wprost, kto jest winny – pozwól, by graczy zżerała niepewność.', 'Opisuj zapach zgnilizny i dźwięki, zanim pokażesz cokolwiek.'],
  },
  {
    id: 'heroiczny', name: 'Heroiczny', words: ['honor', 'sława', 'przysięga', 'odwaga'],
    openings: ['Na rynku biją dzwony, a herold ogłasza, że nadchodzi czas czynu.', 'Płonące sztandary oświetlają drogę, którą drużyna musi przebyć, zanim będzie za późno.'],
    notes: ['Nagradzaj odwagę – niech NPC pamiętają imiona bohaterów.', 'Daj każdemu graczowi jedną scenę, w której błyśnie.'],
  },
  {
    id: 'tragiczny', name: 'Tragiczny', words: ['strata', 'żal', 'pamięć', 'winy'],
    openings: ['Wieś nie zdążyła się jeszcze pozbierać po ostatniej zimie.', 'W każdej chacie ktoś płacze, a dym z pogrzebowych ognisk unosi się nad polami.'],
    notes: ['Pozwól, by NPC mówili o stracie, zanim przejdziecie do akcji.', 'Nie ratuj wszystkich – brak jednej osoby mocniej zapada w pamięć.'],
  },
  {
    id: 'tajemniczy', name: 'Tajemniczy', words: ['zagadka', 'znak', 'szept', 'symbol'],
    openings: ['Na ścianie jednego z domów ktoś wyrył runę, której nikt nie potrafi odczytać.', 'Lista pytań pozostawiona przez zmarłego zawiera więcej tajemnic niż odpowiedzi.'],
    notes: ['Rozdaj graczom fragmenty tekstu w różnych miejscach – niech je składają.', 'Ukrywaj ważne wskazówki w zwykłych rozmowach.'],
  },
  {
    id: 'brutalny', name: 'Brutalny', words: ['krew', 'przemoc', 'strach', 'żelazo'],
    openings: ['W karczmie leży ktoś z wypatroszonym brzuchem, a nikt nie chce mówić, kto to zrobił.', 'Droga do zamku usiana jest szczątkami, które nie zostały pochowane.'],
    notes: ['Walka nie jest wyzwaniem sama w sobie – pokaż jej koszt.', 'Konsekwencje przemocy muszą wracać w kolejnych aktach.'],
  },
  {
    id: 'humorystyczny', name: 'Humorystyczny', words: ['absurd', 'ironia', 'głupota', 'zbieg okoliczności'],
    openings: ['Lokalny burmistrz przysięga, że to „największy problem w historii miasteczka” – trzeci raz w tym miesiącu.', 'Stado kóz zablokowało most, a ich pasterz twierdzi, że „to nie jego wina”.'],
    notes: ['Pozwól NPC mówić zbyt długo – niech gracze przerywają.', 'Ironia działa najlepiej, gdy NPC są poważni wobec absurdu.'],
  },
];

export const REGIONS = [
  {
    id: 'velen', name: 'Velen', climate: 'bagna, mgły i zimne deszcze',
    cities: ['Krzywe Bagno', 'Wiedźmińska Wieś', 'Mglisty Ostrów', 'Zgniłe Drzewo', 'Tonący Młyn'],
    factions: ['Bractwo Mglistego Ostrowia', 'Rada Wsi Velen', 'Rodzina Lesnych Wodzi'],
    monsters: ['Utopiec', 'Topielec', 'Kikimora', 'Ghul', 'Rusałka'],
    folklore: 'Bagnisty kraj pełen utopców, zwodzących światełek i duchów utopionych.',
    places: ['tonące młyny', 'zarośnięte cmentarze', 'pomosty nad bagnami', 'opuszczone chaty rybaków'],
  },
  {
    id: 'novigrad', name: 'Novigrad', climate: 'miejski zgiełk, wilgoć portowa i gęste mgły znad rzeki',
    cities: ['Novigrad', 'Dolna Dzielnica', 'Port Wschodni', 'Kanały Miasta', 'Rynek Świątynny'],
    factions: ['Gildia Kupców', 'Kościół Wiecznego Płomienia', 'Straż Miejska'],
    monsters: ['Bruxa', 'Upiór', 'Wilkołak', 'Nekker', 'Topielec'],
    folklore: 'Wielkie miasto pełne intryg, przekupstw i pogłosek o nocnych łowcach.',
    places: ['zaułki portowe', 'zapomniane kanały', 'świątynne krypty', 'targowe kramy'],
  },
  {
    id: 'skellige', name: 'Skellige', climate: 'wiatr, sztormy i skalne wybrzeża',
    cities: ['Kaer Trolde', 'Hengfors', 'Ard Skellig', 'Wyspa Hindarsfjall', 'Port Lark'],
    factions: ['Klany wysp', 'Wikingowie z Hindarsfjall', 'Kapłani Wiatru'],
    monsters: ['Wiwerna', 'Gryf', 'Endriaga', 'Utopiec', 'Smok (młody)'],
    folklore: 'Ludzie morza, wojownicy i opowieści o smokach ukrytych w skałach.',
    places: ['skalne urwiska', 'portowe tawerny', 'grobowce wodzów', 'klify zlodowaciałe'],
  },
  {
    id: 'kaedwen', name: 'Kaedwen', climate: 'surowe zimy, górskie przełęcze i gęste bory',
    cities: ['Kaedwen', 'Twierdza Hengfors', 'Przełęcz Białej Śmierci', 'Bór Ardwen', 'Górna Przełęcz'],
    factions: ['Dwór Króla Kaedwen', 'Zakon Srebrnej Róży', 'Klany Górnicze'],
    monsters: ['Strzyga', 'Wilkołak', 'Gryf', 'Endriaga', 'Leszy'],
    folklore: 'Królestwo wojowników i górników, gdzie każdy zna opowieść o strzydze w śnieżnej chacie.',
    places: ['przełęcze śnieżne', 'kopalnie żelaza', 'leśne kapliczki', 'zamki z kamienia'],
  },
  {
    id: 'redania', name: 'Redania', climate: 'łagodne doliny, pola i królewskie drogi',
    cities: ['Wyzima', 'Oxenfurt', 'Vizima', 'Lan Exeter', 'Krzywa Brama'],
    factions: ['Dwór Królewski', 'Uniwersytet w Oxenfurcie', 'Gildie Handlowe'],
    monsters: ['Upiór', 'Bruxa', 'Ghul', 'Nekker', 'Strzyga'],
    folklore: 'Kraj uczonych i polityków, w którym tajemnice ukrywa się za drzwiami pałaców.',
    places: ['pałacowe ogrody', 'uniwersyteckie archiwa', 'zajazdy przy trakcie', 'szkoły magii'],
  },
  {
    id: 'temeria', name: 'Temeria', climate: 'rolnicze równiny z rzadkimi lasami i trudną wiosną',
    cities: ['Vengerberg', 'Sodden', 'Ban Ard', 'Brenna', 'Chnipy'],
    factions: ['Rada Lenna', 'Oddział Łuczników Temerii', 'Rodziny Chłopskie'],
    monsters: ['Upiór', 'Nekker', 'Leszy', 'Kikimora', 'Ghul'],
    folklore: 'Ziemia wojen domowych, w której obcy najemnicy i ich przeszłość wracają jak duchy.',
    places: ['pola zboża', 'zniszczone bramy', 'pola bitew', 'kapliczki przy drogach'],
  },
  {
    id: 'toussaint', name: 'Toussaint', climate: 'winnice, pałace i łagodne lato',
    cities: ['Beauclair', 'Winnica Hajduka', 'Łabędzi Dwór', 'Brama Gauntera', 'Ogrody Księżnej'],
    factions: ['Dwór Księżnej', 'Stowarzyszenie Winiarzy', 'Kupcy z Beauclair'],
    monsters: ['Bruxa', 'Rusałka', 'Upiór', 'Kikimora', 'Ghul'],
    folklore: 'Kraj pieśni, wina i sekretów skrywanych przy świetle świec.',
    places: ['piwnice winnic', 'pałacowe biblioteki', 'ogrody z fontannami', 'kościoły na wzgórzach'],
  },
  {
    id: 'inna', name: 'Inna kraina', climate: 'wpisz własną lokalizację w formularzu',
    cities: ['Zapomniane Miasto', 'Stary Dwór', 'Wieża Nad Rzeką', 'Karczma Pod Dębem', 'Źródło Wiatru'],
    factions: ['Lokalna rada', 'Bractwo nieznane', 'Kupcy z dalekiej strony'],
    monsters: ['Strzyga', 'Upiór', 'Wilkołak', 'Leszy', 'Nekker'],
    folklore: 'Miejsce, które Mistrz Gry może dowolnie opisać.',
    places: ['odległe wioski', 'stare kurhany', 'mosty nad przepaścią'],
  },
];

export const ARTIFACTS = [
  'Zwój Lusterka', 'Kamień Płaczki', 'Amulet Wiecznej Zimy', 'Srebrna Kołatka', 'Pierścień Ciszy',
  'Księga Trzech Oczu', 'Krwawy Medalion', 'Lampa Zaginionego Króla', 'Klucz do Wieży', 'Róg Dzikiego Gonu',
];

export const VICTIMS = [
  'kupiec sukna', 'młoda zielarka', 'strażnik bramy', 'stary kowal', 'uczony z uniwersytetu',
  'bard z wędrownej trupy', 'poseł z dalekiej krainy', 'kapłanka świątyni', 'przewodnik karawany',
];

export const CLIENTS = [
  'burmistrz', 'kupiec', 'kapłanka', 'łowczyni nagród', 'hrabina', 'kronikarz', 'sołtys', 'dowódca straży',
];

// Haczyki (inciting incidents) – typ przygody -> szablony.
export const HOOKS = {
  sledztwo: [
    '{ofiara} został znaleziony martwy w zaułku w {miasto}, a jego twarz zdarto w sposób, którego żaden lekarz nie potrafi wyjaśnić. {zleceniodawca} prosi drużynę o dyskrecję.',
    'Z {miasto} zniknął wpływowy kupiec wraz z kluczem do skarbca gildii. Jego żona płaci zaliczkę i żąda odnalezienia go przed świtem.',
    'Dwa tygodnie temu w {miasto} zaginęły dwie osoby, a dziś {zleceniodawca} przynosi list z pieczęcią, którego treść brzmi: „Ostrzegam, że następnym będziesz ty”.',
  ],
  polowanie: [
    'W okolicach {miasto} giną pasterze. Ślady zębów wskazują na {potwor}, ale nikt nie widział jej od trzech tygodni.',
    '{zleceniodawca} z {miasto} zna miejsce, w którym {potwor} wysiaduje młode. Wynagrodzenie jest wysokie, a termin pilny.',
    'Każdej pełni w {miasto} ktoś wraca z lasu z krwią na rękach. Mieszkańcy twierdzą, że to {potwor}, ale dowodów nie ma żadnych.',
  ],
  intryga: [
    '{frakcja} potrzebuje kogoś, kto wykona zadanie bez śladu. Z listu, który wpadł w ręce drużyny, wynika, że celem jest {ofiara}.',
    'Na uczcie w {miasto} zginął posłaniec z listem do króla. Teraz {frakcja} chce wiedzieć, kto go przechwycił, zanim ktokolwiek dowie się o zdradzie.',
    'Dwór prosi drużynę o eskortę delegacji do {miasto}. Nikt jednak nie mówi, że część delegatów ma zamiar zabić pozostałych.',
  ],
  horror: [
    'Każdej nocy z cmentarza przy {miasto} słychać śpiew. Ludzie, którzy poszli sprawdzić, wracają bez języka i bez wspomnień.',
    'W domu na obrzeżach {miasto} rodzina budzi się co noc z tym samym koszmarem: ktoś stoi przy łóżku i szepcze ich imiona.',
    'Studnia w {miasto} przestała dawać wodę. Gdy ktoś zajrzał w jej głąb, zobaczył twarze – jego własną wśród nich.',
  ],
  eksploracja: [
    'Stara mapa z {miasto} prowadzi do zapomnianego przejścia pod górami. {zleceniodawca} twierdzi, że w środku czeka wiedza o dawnej magii.',
    'Nad {miasto} widać każdej nocy światło w ruinach, których nikt nie zna. Trzeba sprawdzić, co tam jest, zanim pojawi się coś gorszego.',
    'Kartograf z {miasto} zaginął podczas badania jaskini. Jego ostatni wpis mówi o korytarzu, który „nie powinien istnieć”.',
  ],
  skarb: [
    '{przedmiot} – według legend ukryty przez elfickiego króla – został zauważony na aukcji w {miasto}. Ktoś już zapłacił za informacje o jego położeniu.',
    'Z szczątków karawany przy trakcie do {miasto} wyciągnięto mapę. Zaznaczono na niej miejsce, w którym ponoć leży {przedmiot}.',
    '{zleceniodawca} szuka {przedmiot}, który zginął w pożarze pałacu w {miasto}. Wynagrodzenie to połowa tego, co uda się odnaleźć.',
  ],
  wojna: [
    'Konflikt między {frakcja} a sąsiednim lennem wybuchł w pełni. {zleceniodawca} potrzebuje drużyny, która przerwie dostawy zaopatrzenia dla wroga.',
    'Zbliża się bitwa pod {miasto}. Jedna strona prosi o zabicie dowódcy drugiej, a druga – o obronę mostu, który ma być zerwany.',
    'Wojska {frakcja} wycofały się z {miasto}, zostawiając za sobą zaminowane drogi i rannych, których nikt nie chce ratować.',
  ],
  tajemnica: [
    'Każdy, kto nosi {przedmiot}, po miesiącu zapomina własne imię. {zleceniodawca} przysięga, że przedmiot jest niewinny. Nie wszyscy w to wierzą.',
    'W archiwach {miasto} znaleziono wycinek z kroniki sprzed stu lat, opisujący dokładnie to, co dzieje się teraz. Ktoś bardzo nie chce, żeby go odczytano.',
    'Nocą w {miasto} pojawia się człowiek bez cienia. Nikt nie pamięta, kiedy przybył, ale wszyscy wiedzą, że to on podpisał pewien akt.',
  ],
  mieszana: [
    '{zleceniodawca} z {miasto} ma dwa zlecenia: odnaleźć {przedmiot} i zabić {potwor}, który go strzeże. Drugie zlecenie jest sekretem przed pierwszym.',
    'Zaginiona {ofiara} była powiązana z lokalną gildią i z {frakcja}. Każda ze stron twierdzi, że zabójstwo to sprawka drugiej.',
  ],
};

// Komplikacje i zwroty akcji.
export const TWISTS = {
  sledztwo: [
    'Zabójca działa na zlecenie własnej żony ofiary, która chce przejąć interesy.',
    'Świadek jest ukryty w lochu pod karczmą i zna nazwiska wszystkich zamieszanych.',
    'Dowody zostały podrzucone przez {frakcja}, by wrobić niewinnego kowala.',
  ],
  polowanie: [
    'Potwór nie jest winny – to ktoś z wioski podsyła go ofiarom, by zyskać ziemię.',
    '{potwor} jest przeklętym człowiekiem, który prosi o śmierć, zanim zmieni się w coś gorszego.',
    'Ofiary są celowo wabione przez kogoś, kto kontroluje zwierzęta z pomocą starego runu.',
  ],
  intryga: [
    '{zleceniodawca} jest podwójnym agentem i zdradza każdą ze stron, która go opłaca.',
    'List był fałszywy – sfabrykował go sam {frakcja}, by usunąć przeciwników z dworu.',
    'Druga delegacja tak naprawdę jest więzieniem dla przeklętego księcia, a eskorta ma go przewieźć żywego.',
  ],
  horror: [
    'Cmentarz nie jest przeklęty – to {ofiara} zbudował sztuczny urok, by wrócić do świata żywych.',
    'Śpiew wydaje dziecko zamknięte w studni przez własną matkę, która nie chce go uwolnić.',
    'Zjawy są prawdziwe, ale nie są ofiarami – są strażnikami czegoś, co wciąż leży pod ziemią.',
  ],
  eksploracja: [
    'Przejście prowadzi do dawnej siedziby elfów, którzy nie chcą gości, a ich strażnicy mają prawo do obrony.',
    'Kartograf nie zaginął – wybrał samotność i wysłał do zleceniodawcy fałszywe znaki.',
    'Korytarz łączy się z czymś, co ruszyło się przy poprzednim przejściu gości.',
  ],
  skarb: [
    '{przedmiot} jest kluczem, nie skarbem – otwiera przejście, które wpuści na świat coś bardzo starego.',
    'Konkurenci od dawna śledzą drużynę, a jeden z nich jest jej członkiem w przebraniu.',
    'Mapa jest prawdziwa, ale część skarbu została już zabrana przez {frakcja}.',
  ],
  wojna: [
    'Wróg, którego chcecie zabić, prosił wcześniej o pomoc w ochronie rannych dzieci.',
    'Zerwanie mostu uratuje tysiące, ale odetnie od wody dwie wioski po drugiej stronie.',
    'Dowódca obu stron to bracia, a ich ojciec finansuje obie armie.',
  ],
  tajemnica: [
    '{przedmiot} nie powoduje utraty pamięci – jest zaklęciem, które ukrywa wspomnienia o zbrodni, jaką popełnił zleceniodawca.',
    'Człowiek bez cienia jest jednym z graczy w przebraniu – sam nie wie, kim jest.',
    'Kronika kłamie, a prawdziwy zapis wciąż istnieje, ukryty w jednym z kościołów.',
  ],
  mieszana: [
    '{zleceniodawca} jest sam potworem, który przybrał postać człowieka z {miasto}.',
    'Obie strony konfliktu chciały tego samego: {przedmiot}, który zabija każdego, kto się do niego zbliża.',
  ],
};

// Wydarzenia (sceny) – po jednej na akt, z uzupełnieniem o miejsce i postać.
export const EVENTS = {
  sledztwo: [
    'Drużyna przesłuchuje świadków w karczmie. Każdy opowiada inną wersję tego samego wieczoru.',
    'W domu ofiary znajdują ukryty list, zaszyty pod podszewką płaszcza.',
    'Ślady prowadzą do opuszczonego warsztatu, w którym pracowano nad czymś, co nie jest bronią.',
    'Podejrzany próbuje uciec przez kanały. Trzeba go dogonić albo przechytrzyć.',
  ],
  polowanie: [
    'Tropy prowadzą do jaskini, a w powietrzu czuć zapach żywicy i padliny.',
    'Pasterz opowiada o nocnym krzyku dochodzącym zza wzgórza.',
    'Potwór atakuje konwój w środku nocy, a ludzie biegną w panice.',
    'Drużyna odnajduje gniazdo i musi wybrać: wycofać się albo zaatakować przy świetle.',
  ],
  intryga: [
    'Na przyjęciu dwór szepcze o zdradzie. Każdy mówi coś innego, każdy kłamie.',
    'Spotkanie w tajnej komnacie ujawnia, że jeden z dworzan wie więcej, niż powinien.',
    'Przesyłka trafia do niewłaściwych rąk. Trzeba zdecydować, czy ją odzyskać, czy pozwolić jej dotrzeć.',
    'Zamach na delegację: strzały z dachu, dym i krzyki. Ktoś był na to przygotowany.',
  ],
  horror: [
    'Dom, w którym spotkano ofiarę, jest zimny jak lodowisko, a lustra pokryte są szronem.',
    'Pieśń zaczyna się wieczorem, a kończy o świcie – ktoś rozmawia z tymi, którzy śpiewają.',
    'Drużyna odkrywa, że jej członkowie mają w pamięci te same wspomnienia, których nigdy nie przeżyli.',
    'Cmentarz zmienia się w labirynt; każdy grób nosi imię kogoś z drużyny.',
  ],
  eksploracja: [
    'Korytarz rozgałęzia się, a każde odgałęzienie kryje inne niebezpieczeństwo.',
    'Ruiny kryją malowidło przedstawiające wydarzenie, które dopiero ma nastąpić.',
    'Pułapka rozciąga się wzdłuż całego przejścia; trzeba znaleźć klucz do mechanizmu.',
    'W komnacie głównej czeka strażnik – nie wrogi, lecz zdolny do rozmowy.',
  ],
  skarb: [
    'Przewodnik z rynku wskazuje drogę do pierwszej części mapy, lecz żąda połowy łupu.',
    'Skrytka pod kamieniem zawiera fałszywą mapę i pułapkę na zbyt ciekawych.',
    'Konkurenci zakładają obóz obok drużyny, a noc jest długa.',
    'Ostatni fragment mapy znajduje się w rękach kupca, który nie chce go sprzedać.',
  ],
  wojna: [
    'Patrol wroga przechwytuje wozy z zaopatrzeniem. Trzeba wybrać, czy je ratować, czy spalić.',
    'Wieś po bitwie: ranni proszą o pomoc, a dowódca nalega na wymarsz.',
    'Negocjacje przy stole rozejmowym kończą się awanturą i ciosami.',
    'Przeprawa przez zniszczony most. Każdy ruch na linie zwraca uwagę łuczników.',
  ],
  tajemnica: [
    'Stary rękopis zawiera szyfr, który rozwiązuje się tylko przy świetle świecy.',
    'Świadek zapomina o najważniejszym szczególe, gdy tylko go o nim przypomnisz.',
    'Znaki na ścianach zmieniają się, gdy ktoś na nie patrzy.',
    'Zleceniodawca przyznaje się do części prawdy, ale żąda, byście zapomnieli resztę.',
  ],
  mieszana: [
    'Zasadzka w lesie łączy walkę z zagadką o tym, kto zna drogę.',
    'Targ w mieście to miejsce spotkań złodziei, kupców i informatorów. Każdy coś ma do sprzedania.',
    'Karczma płonie, a gdy drużyna wchodzi do środka, zastaje ranną osobę trzymającą klucz.',
    'Trop prowadzi do świątyni, gdzie kapłan oferuje pomoc w zamian za przysługę.',
  ],
};

export const ACT_TITLES = ['Wprowadzenie', 'Pierwsze tropy', 'Zwrot akcji', 'Konfrontacja', 'Ostateczne wybory', 'Epilog'];

export const NPC_ROLES = [
  { role: 'zleceniodawca', attitude: 'niejednoznaczny', lines: ['Nie mamy czasu na wahanie. Potrzebuję ludzi, którzy zrobią to, czego ja nie mogę.', 'Zapłacę dobrze, ale nie zadawajcie pytań, na które nie chcę odpowiadać.'] },
  { role: 'informator', attitude: 'przyjazny', lines: ['Wiem więcej, niż powinienem, ale nie za darmo.', 'Ostatni, kto pytał o to, zniknął przed świtem. Uważajcie.'] },
  { role: 'zdrajca', attitude: 'wrogi', lines: ['To nie ja zdradziłem. To tylko ktoś musiał zapłacić za waszą obecność.', 'Gdybyście wiedzieli, co jest w tej skrzyni, uciekalibyście już dziś.'] },
  { role: 'stróż prawa', attitude: 'neutralny', lines: ['Mam rozkaz, by was nie wpuścić. Ale rozkaz mówi też, że macie pomóc.', 'Prawo tu obowiązuje tylko do zmroku.'] },
  { role: 'mistrz gildii', attitude: 'neutralny', lines: ['W gildii każdy ma swoją cenę. Zapytajcie, ile jest warta wasza przysługa.', 'Nie wtrącam się w sprawy zewnętrzne, dopóki nie dotykają interesów.'] },
  { role: 'tajemnicza kobieta', attitude: 'niejednoznaczny', lines: ['Nie pytajcie, skąd wiem. Pytajcie, co zamierzacie z tą wiedzą zrobić.', 'Z czasem zrozumiecie, że to wy wybraliście stronę, nie ja.'] },
  { role: 'stary alchemik', attitude: 'przyjazny', lines: ['Mikstury to nie magia. To cierpliwość zamknięta w butelce.', 'Ten proszek zabija, jeśli zapomnisz o proporcjach. Ludzie zapominają często.'] },
  { role: 'bard-plotkarz', attitude: 'przyjazny', lines: ['Opowiem wam historię – ale pierwsza zwrotka kosztuje cztery korony.', 'Już wiem, co się stanie, bo moja pieśń jest o was.'] },
];

export const NPC_NAMES = ['Ulryk', 'Gerwazy', 'Brunhilda', 'Helena', 'Wacław', 'Mirela', 'Teodor', 'Ilona', 'Kornel', 'Dagmara', 'Fulko', 'Vesna', 'Lucjan', 'Malwina', 'Kasimir', 'Zofia'];

export const ENDINGS = [
  { id: 'honor', name: 'Zwycięstwo z honorem', threshold: 0.7, text: 'Zło zostaje pokonane, a zleceniodawca płaci obiecaną sumę. Pieśni o drużynie krążą po gospodach przez wiele miesięcy.' },
  { id: 'kompromis', name: 'Gorzki kompromis', threshold: 0.4, text: 'Zagadka zostaje rozwiązana tylko częściowo. Część winnych uchodzi z życiem, a niewinni płacą cenę, której nikt nie chciał.' },
  { id: 'upadek', name: 'Mroczny zwrot', threshold: 0, text: 'Drużyna przegrywa stawkę. Coś złego wraca do miasta, a ktoś z waszych bliskich nie wróci już do domu.' },
];

export const MORAL_DILEMMAS = [
  { q: 'Czy oddać {npc} w ręce straży, czy pozwolić mu uciec w zamian za informacje?', a: 'Oddać w ręce straży – sprawiedliwość zostaje zachowana.', b: 'Pozwolić uciec – informacje są ważniejsze niż kara.', consequences: ['Straż nagradza drużynę, ale nowe zlecenia wymagają kolejnych przysług.', 'Ukryty sojusznik wraca w ostatnim akcie i pomaga w walce.'] },
  { q: 'Czy ocalić niewinnego świadka, czy wykorzystać go jako przynętę?', a: 'Ocalić – nawet za cenę utraty dowodu.', b: 'Wykorzystać – przynęta zwabi prawdziwego wroga.', consequences: ['Świadek zapamięta drużynę i przekaże jej ostatnią wskazówkę.', 'Pułapka działa, ale świadek nie wybacza nigdy.'] },
  { q: 'Czy zabić {potwor}, czy spróbować uwolnić go od przekleństwa?', a: 'Zabić – bezpieczeństwo ludzi jest najważniejsze.', b: 'Uwolnić – to może być ostatnia szansa na wyjaśnienie zbrodni.', consequences: ['Mieszkańcy dziękują, ale prawda o przekleństwie zostaje zakopana.', 'Uwolniony zdradza nazwisko prawdziwego sprawcy.'] },
  { q: 'Czy ujawnić sekret {npc} publicznie, czy zatrzymać go dla siebie?', a: 'Ujawnić – prawda ma pierwszeństwo.', b: 'Zatrzymać – sekret może się jeszcze przydać.', consequences: ['Miasto poznaje prawdę, lecz część mieszkańców odwraca się od drużyny.', 'Sekret staje się walutą: zleceniodawca płaci za milczenie.'] },
  { q: 'Czy przyjąć zapłatę od {frakcja}, mimo że wiadomo, że pracują w cieniu?', a: 'Przyjąć – pieniądze pomogą ludziom z wioski.', b: 'Odmówić – nie chcemy być ich narzędziem.', consequences: ['Drużyna zyskuje wpływy, ale traci zaufanie zwykłych ludzi.', 'Drużyna zachowuje czyste ręce, lecz musi radzić sobie bez wsparcia.'] },
  { q: 'Czy poświęcić jednego towarzysza, by ocalić wioskę?', a: 'Tak – wioska jest ważniejsza.', b: 'Nie – nikogo nie zostawia się za plecami.', consequences: ['Wioska przetrwa, ale postać gracza nosi tę decyzję do końca kampanii.', 'Wszyscy wracają, lecz wioska płonie tej nocy.'] },
];

export const SIDE_QUESTS = [
  'Zgubiony pies przy karczmie – właściciel obiecuje wino za odnalezienie zwierzęcia, a pies ukrywa się w pobliskim lesie.',
  'Zielarka z pobliskiej wioski prosi o zdobycie trzech rzadkich ziół z zagajnika, gdzie czai się niewidzialny strażnik.',
  'Dziecko sprzedawcy pamiątek twierdzi, że widziało zmarłego na moście. Warto sprawdzić, czy mówi prawdę.',
  'Kowal zamówił materiał na zbroję, ale transport zaginął. Może trzeba go odnaleźć.',
  'Stary bard chce, by drużyna zaśpiewała z nim pieśń w karczmie – w zamian za informacje o skrytce w ruinach.',
  'Mieszkańcy proszą o naprawę młyna, który co noc odgrywa dziwne dźwięki.',
];

export const GM_NOTES = [
  'Przed sesją przygotuj karty NPC dla każdej postaci wymienionej w scenariuszu.',
  'Zdecyduj, co gracze już wiedzą o {potwor} z poprzednich sesji – dopasuj tropy.',
  'Zapisz trzy pytania, na które gracze mogą uzyskać odpowiedź, zanim scenariusz się rozwinie.',
  'Zawsze miej gotowy plan awaryjny, jeśli drużyna pominie główny wątek.',
  'Nagradzaj kreatywne rozwiązania – nie tylko walkę.',
  'Po każdym akcie zapytaj graczy, który wybór uznali za najtrudniejszy.',
];

export const ACTION_TEMPLATES = [
  'Przesłuchać świadków w {lokacja} i porównać ich relacje.',
  'Przeszukać miejsce zdarzenia, zwracając uwagę na ślady stóp i zapachy.',
  'Zaproponować {npc} wymianę informacji za przysługę.',
  'Zakraść się do {lokacja} i sprawdzić, kto tam przebywa.',
  'Wyruszyć na patrol z lokalną strażą i obserwować okolicę.',
  'Podrzucić fałszywą wskazówkę, by sprawdzić reakcję przeciwnika.',
  'Zebrać plotki w tawernie, płacąc za każdą z nich.',
];

export const TEST_SKILLS = ['Percepcja', 'Charyzma (Retoryka)', 'Inteligencja (Wiedza o bestiach)', 'Zręczność (Skradanie)', 'Siła (Walka)', 'Wytrzymałość (Przetrwanie)', 'Inteligencja (Alchemia)', 'Charyzma (Blef)'];
