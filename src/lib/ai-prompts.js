/**
 * Szablony zapytań do Gemini. Każdy zwraca { system, prompt, maxTokens }.
 * Funkcje są czyste (bez sieci i DOM), więc są testowane jednostkowo.
 */

const SYSTEM = 'Jesteś asystentem Mistrza Gry w polskiej grze RPG osadzonej w uniwersum Wiedźmina. Piszesz po polsku, klimatycznie i zwięźle. Nie podajesz cytatów z książek ani gier, nie tworzysz nowych oznaczeń prawnych ani kodu. Zwracasz wyłącznie treść, bez wstępów typu „Oto…”.';

const clip = (text, max = 600) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export function characterBackstoryPrompt(c) {
  return {
    system: SYSTEM,
    maxTokens: 700,
    prompt: [
      'Rozwiń historię tej postaci do 2–3 akapitów (ok. 150–220 słów). Zachowaj jej rasę, profesję, pochodzenie, motywację i sekret. Nie zmieniaj imienia.',
      `Imię: ${clip(c.name?.full, 80)}`,
      `Rasa: ${c.race?.name}; profesja: ${c.profession?.name}; doświadczenie: ${c.experience?.name}; charakter: ${c.alignment?.name}`,
      `Pochodzenie: ${c.origin?.name}, ${c.origin?.city}`,
      `Charakter osobowy: ${(c.personality || []).join(', ')}`,
      `Motywacja: ${clip(c.motivation)}`,
      `Sekret: ${clip(c.secret)}`,
      `Słabość: ${clip(c.weakness)}`,
      `Obecna wersja historii (może być krótka): ${clip(c.backstory, 800)}`,
    ].join('\n'),
  };
}

export function scenarioExpansionPrompt(s) {
  const npcs = (s.npcs || []).slice(0, 6).map((n) => `- ${n.name} (${n.role}, nastawienie: ${n.attitude})`).join('\n');
  const acts = (s.acts || []).map((a, i) => `${i + 1}. ${clip(a.title, 80)}`).join('\n');
  return {
    system: SYSTEM,
    maxTokens: 1200,
    prompt: [
      'Napisz dla Mistrza Gry: (1) czytany na głos wstęp dla graczy (ok. 80–120 słów), (2) dwa zwroty akcji lub rozstrzygnięcia, które mogą zaskoczyć drużynę, (3) krótkie, zapamiętywalne cechy głosu dla każdego NPC z listy. Odpowiedz w trzech nagłówkach: „Wstęp”, „Zwroty akcji”, „Głosy NPC”.',
      `Tytuł: ${clip(s.title, 120)}`,
      `Streszczenie: ${clip(s.summary, 500)}`,
      `Typ: ${s.params?.typeName}; nastrój: ${s.params?.moodName}; region: ${s.params?.regionName}; trudność: ${s.params?.difficultyName}`,
      `Główny konflikt: ${clip(s.mainConflict, 400)}`,
      acts ? `Akty:\n${acts}` : '',
      npcs ? `NPC:\n${npcs}` : '',
    ].filter(Boolean).join('\n'),
  };
}

export function monsterDescriptionPrompt(m) {
  return {
    system: SYSTEM,
    maxTokens: 350,
    prompt: [
      'Napisz 2–3 zdania opisu wyglądu i zachowania tego potwora dla Mistrza Gry. Nie podawaj statystyk liczbowych.',
      `Nazwa: ${clip(m.name, 80)}`,
      `Siedlisko: ${clip(m.habitat, 120)}`,
      `Zachowanie: ${clip(m.behaviour, 300)}`,
      `Taktyka: ${clip(m.tactic, 300)}`,
      `Słabość: ${clip(m.weakness, 200)}`,
      `Obecny opis: ${clip(m.description, 300)}`,
    ].join('\n'),
  };
}

export function locationNamesPrompt(map, count) {
  const kinds = (map.locations || []).map((l, i) => `${i + 1}. ${clip(l.kind, 40)} (obecnie: ${clip(l.name, 60)})`).join('\n');
  return {
    system: SYSTEM,
    maxTokens: 400,
    prompt: [
      `Wymyśl ${count} nazw miejsc na mapie „${clip(map.title, 90)}” (typ mapy: ${map.type}). Nazwy mają brzmieć po polsku w stylu fantasy, krótkie (1–3 słowa).`,
      'Zwróć WYŁĄCZNIE tablicę JSON z napisami, np. ["Nazwa 1","Nazwa 2"], bez żadnego innego tekstu.',
      'Kolejność musi odpowiadać poniższej liście:',
      kinds,
    ].join('\n'),
  };
}

/**
 * Wyciąga tablicę nazw z odpowiedzi modelu. Toleruje obramowanie kodem Markdown i tekst wokół JSON.
 * Zwraca tylko poprawne, niepuste napisy; rzuca błąd, gdy nie da się odczytać listy.
 */
export function parseNameList(text, expected) {
  const match = String(text ?? '').match(/\[[\s\S]*\]/);
  if (!match) throw new Error('Odpowiedź nie zawiera listy nazw.');
  let list;
  try {
    list = JSON.parse(match[0]);
  } catch {
    throw new Error('Nie udało się odczytać listy nazw z odpowiedzi.');
  }
  if (!Array.isArray(list)) throw new Error('Odpowiedź nie jest listą nazw.');
  const names = list.filter((n) => typeof n === 'string' && n.trim()).map((n) => n.trim().slice(0, 60));
  if (names.length < expected) throw new Error(`Gemini zwrócił ${names.length} z ${expected} nazw.`);
  return names.slice(0, expected);
}

/** Opis portretu dla modelu obrazów (po angielsku daje lepsze wyniki; imiona i nazwy pozostają polskie). */
export function characterPortraitPrompt(c) {
  const a = c.appearance || {};
  return {
    prompt: [
      'Painterly fantasy character portrait, head and shoulders, dark moody medieval palette, parchment-toned background, no text, no watermark, no border.',
      `Character: ${clip(c.name?.full, 60)}, a ${clip(c.race?.name, 30)} ${clip(c.profession?.name, 40)}.`,
      `Hair: ${clip(a.hair, 60)}. Eyes: ${clip(a.eyes, 60)}. Build: ${clip(a.build, 60)}. Height: ${clip(a.height, 40)}.`,
      `Clothing: ${clip(a.clothing, 120)}.`,
      a.mark ? `Distinguishing mark: ${clip(a.mark, 80)}.` : '',
      `Mood: ${(c.personality || []).slice(0, 2).join(' and ')}.`,
    ].filter(Boolean).join(' '),
  };
}

/** Opis ilustracji mapy dla modelu obrazów. */
export function mapArtPrompt(map) {
  const places = (map.locations || []).slice(0, 8).map((l) => clip(l.name, 40)).filter(Boolean).join(', ');
  return {
    prompt: [
      `Hand-drawn fantasy map artwork, ${clip(map.typeName, 40)} in a dark-fantasy world, aged parchment, ink lines, painted terrain, compass rose, no text labels, no watermark.`,
      map.styleName ? `Visual style: ${clip(map.styleName, 40)}.` : '',
      places ? `Notable places (for inspiration, do not write names): ${places}.` : '',
    ].filter(Boolean).join(' '),
  };
}

/** Rozwinięcie pomysłu (zwrotu, miejsca, NPC itd.) w 3–5 zdań dla Mistrza Gry. */
export function ideaExpansionPrompt(idea, kindLabel = 'pomysł') {
  return {
    system: SYSTEM,
    maxTokens: 500,
    prompt: [
      `Rozwiń poniższy pomysł (${clip(kindLabel, 40)}) dla Mistrza Gry w 3–5 zdaniach.`,
      'Napisz: co się dzieje, kto jest w to zamieszany i jaki wybór stoi przed drużyną.',
      '',
      clip(idea.title ? `${idea.title}. ${idea.text}` : idea.text, 900),
    ].join('\n'),
  };
}

const MONSTER_FORMS_AI = ['quadruped', 'humanoid', 'flying', 'serpent', 'aquatic', 'undead'];

/** Prośba o jednego nowego potwora w formacie JSON (opcjonalna podpowiedź od MG). */
export function monsterGenerationPrompt({ hint = '' } = {}) {
  const h = clip(hint, 200);
  return {
    system: SYSTEM,
    maxTokens: 900,
    prompt: [
      'Stwórz jednego nowego potwora do świata Wiedźmina dla Mistrza Gry.',
      h ? `Podpowiedź od Mistrza Gry: ${h}.` : '',
      'Zwróć WYŁĄCZNIE obiekt JSON (bez Markdownu i bez komentarzy) z polami:',
      'name (nazwa, tekst), habitat (siedlisko), danger (liczba całkowita 1–10), description (2–3 zdania),',
      'behaviour (zachowanie), tactic (taktyka walki), weaknesses (słabości), resistances (odporności),',
      'attacks (tablica 2–4 ataków), rewards (tablica 1–2 nagród), form (jedno z: ' + MONSTER_FORMS_AI.join(', ') + ').',
    ].filter(Boolean).join(' '),
  };
}

/**
 * Odczytuje potwora z odpowiedzi modelu i zwraca dane zgodne z createCustomMonster.
 * Toleruje tekst i obramowanie wokół JSON; rzuca czytelny błąd, gdy pola są nie do uratowania.
 */
export function parseMonsterJson(text) {
  const match = String(text ?? '').match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Gemini nie zwrócił opisu potwora. Spróbuj ponownie.');
  let o;
  try {
    o = JSON.parse(match[0]);
  } catch {
    throw new Error('Nie udało się odczytać opisu potwora. Spróbuj ponownie.');
  }
  const str = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  const list = (v, n, max) => (Array.isArray(v) ? v : String(v ?? '').split(/\n|;/)).map((x) => str(x, max)).filter(Boolean).slice(0, n);
  const name = str(o.name, 60);
  if (name.length < 2) throw new Error('Gemini nie podał nazwy potwora. Spróbuj ponownie.');
  const danger = Math.min(10, Math.max(1, Math.round(Number(o.danger) || 3)));
  return {
    name,
    habitat: str(o.habitat, 80) || 'nieznane',
    danger,
    description: str(o.description, 400),
    behaviour: str(o.behaviour, 300),
    tactic: str(o.tactic, 300) || 'Atakuje, gdy ma przewagę.',
    weaknesses: str(o.weaknesses, 160),
    resistances: str(o.resistances, 160),
    attacks: list(o.attacks, 4, 120).join('\n'),
    rewards: list(o.rewards, 3, 100).join('\n'),
    form: MONSTER_FORMS_AI.includes(o.form) ? o.form : 'quadruped',
  };
}

/** Opis ilustracji potwora dla modelu obrazów. */
export function monsterArtPrompt(m) {
  return {
    prompt: [
      `Dark fantasy creature illustration of ${clip(m.name, 60)}, a ${clip(m.form || 'beast', 30)} creature`,
      m.habitat ? `living in ${clip(m.habitat, 60)}` : '',
      'painterly, dramatic lighting, dark misty background, full body, no text, no watermark, no border.',
    ].filter(Boolean).join(', '),
  };
}
