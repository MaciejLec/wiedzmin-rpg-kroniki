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
