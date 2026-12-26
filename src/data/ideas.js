// Tabele generatora pomysłów: miejsca, legendy, sceny otwarcia, konflikty, zakończenia, NPC.
// Zmienne w nawiasach {…} wypełnia generator (miasto, frakcja, potwór itd.).

export const IDEA_KINDS = [
  { id: 'zwrot', name: 'Zwrot akcji' },
  { id: 'haczyk', name: 'Haczyk' },
  { id: 'miejsce', name: 'Miejsce' },
  { id: 'wydarzenie', name: 'Wydarzenie' },
  { id: 'inspiracja', name: 'Inspiracja' },
  { id: 'npc', name: 'NPC' },
];

export const PLACE_KINDS = [
  { id: 'karczma', name: 'Karczma' }, { id: 'ruiny', name: 'Ruiny' }, { id: 'swiatynia', name: 'Świątynia' },
  { id: 'oboz', name: 'Obóz' }, { id: 'kopalnia', name: 'Kopalnia' }, { id: 'wieza', name: 'Wieża' },
  { id: 'cmentarz', name: 'Cmentarz' }, { id: 'targ', name: 'Targowisko' }, { id: 'przeprawa', name: 'Przeprawa' },
  { id: 'jaskinia', name: 'Jaskinia' },
];

export const PLACE_NAME_PARTS = {
  adj: ['Czerwony', 'Cichy', 'Zgniły', 'Srebrny', 'Żelazny', 'Mglisty', 'Kruczy', 'Złamany', 'Wilgotny', 'Pusty'],
  noun: ['Kielich', 'Most', 'Kamień', 'Wilk', 'Młyn', 'Jar', 'Strażnik', 'Krzyż', 'Dąb', 'Sęp', 'Węgorz', 'Szpon'],
};

export const PLACE_DETAILS = [
  'Ludzie omijają to miejsce po zmroku, a dzieci dostają zakaz zbliżania się.',
  'Ostatni właściciel zniknął, zostawiając niedokończony posiłek i otwarte drzwi.',
  'Ściany pokrywają znaki, których nikt w okolicy nie potrafi odczytać.',
  'Słychać stąd śpiew, choć nikt tu od lat nie mieszka.',
  'Na progu leży świeży bukiet, a nikt nie przyznaje się do jego położenia.',
  'Kiedyś stał tu klasztor; dziś pozostały tylko fundamenty i zimny wiatr.',
];

export const LEGEND_TEMPLATES = [
  'Mówi się, że pod {miejsce} zakopano {przedmiot}, który przyciąga nieszczęście.',
  'Stara pieśń opowiada, że {npc} wciąż wraca na {miejsce}, by dokończyć dawną przysięgę.',
  'Według miejscowych {potwor} strzeże wejścia do {miejsce} i pilnuje, by nikt nie zabrał tego, co tam jest.',
  'Pewna kupiec z {miasto} przysięga, że na {miejsce} o północy pali się światło, choć budynek jest pusty.',
];

export const SCENE_OPENINGS = [
  'Drużyna zatrzymuje się na noc w karczmie, a gospodarz nalega, by nie wychodzili po zmroku.',
  'Na drodze do {miasto} leży wóz bez woźnicy, a konie wciąż są uprzęgnięte.',
  'Posłaniec wpada do gospody i pada na kolana przed najbliższym wiedźminem.',
  'Mgła gęstnieje, a z lasu dobiegają krzyki, które urywają się w pół słowa.',
  'Drużyna odnajduje list bez podpisu, wsunięty pod drzwi kwatery.',
  'Targ w {miasto} milknie, gdy przez bramę wjeżdża jeździec w zakrwawionym płaszczu.',
];

export const CONFLICTS = [
  'Dwie frakcje z {miasto} chcą tego samego, a drużyna trafia między młot a kowadło.',
  'Zaufany człowiek zleceniodawcy okazuje się szpiegiem {frakcja}.',
  'Potwór {potwor} atakuje tylko wtedy, gdy ktoś łamie dawną umowę z mieszkańcami.',
  'Ważny świadek ma zginąć przed świtem, a drużyna ma jedną noc, żeby go ochronić.',
  'Każdy wybór ratuje jedną wioskę i skazuje drugą na głód lub pożar.',
];

export const ENDINGS_IDEAS = [
  'Winny zostaje ukarany, ale zleceniodawca ucieka z częścią skarbu i wraca w kolejnej przygodzie.',
  'Drużyna odkrywa, że ofiarą była osoba, którą mieli chronić; nagroda przychodzi za późno.',
  'Konflikt kończy się zawieszeniem broni, które nikt nie chce uznać za sprawiedliwe.',
  'Potwór zostaje pokonany, a mieszkańcy prosią drużynę, by została jako strażnik.',
  'Prawda wychodzi na jaw dopiero po miesiącach, gdy drużyna zdążyła już odejść.',
];

export const NPC_SPEECH = [
  'mówi szeptem i często zerka przez ramię',
  'śmieje się za głośno, zwłaszcza gdy jest zdenerwowany',
  'używa staroświeckich zwrotów i liczy pieniądze podczas rozmowy',
  'mówi powoli, dobierając słowa jak kamienie do muru',
  'zdania kończy pytaniem, jakby szukał potwierdzenia',
  'mówi bardzo uprzejmie, ale nie patrzy w oczy',
];

export const NPC_MOTIVES = [
  'chce odzyskać rodzinny majątek', 'pragnie zemsty za zmarłego brata', 'boi się, że prawda wyjdzie na jaw',
  'chce zdobyć uznanie w cechu', 'szuka dziecka, które zaginęło przed rokiem', 'chce uciec z miasta bez długów',
];

export const NPC_SECRETS = [
  'Podpisał umowę z {frakcja}.', 'Widział, kto zabił ofiarę, i nie powiedział nikomu.',
  'Ukrywa list od kogoś, kto dawno powinien być martwy.', 'Sam kiedyś pomagał w porwaniu.',
  'Jego sklep służy jako punkt przerzutu nielegalnych towarów.',
];
