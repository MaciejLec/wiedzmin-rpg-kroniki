// Zapis projektów w localStorage (lub w dowolnym obiekcie zgodnym z Storage – do testów).
// Każdy projekt to osobna przygoda z własnymi postaciami, mapami, scenariuszami, NPC, potworami, ekwipunkiem i notatkami.
import { newSeed } from './rng.js';

export const STORAGE_KEY = 'wiedzmin-rpg-kroniki:v1';
export const EXPORT_FORMAT = 'wiedzmin-rpg-kroniki';
export const COLLECTIONS = ['characters', 'maps', 'scenarios', 'npcs', 'monsters', 'items', 'ideas'];

export const DEFAULT_SETTINGS = {
  portraitStyle: 'szkic',
  customPortraitText: '',
  reducedMotion: false,
  printColor: true,
};

export function emptyProject(name = 'Nowa przygoda') {
  const now = new Date().toISOString();
  return {
    id: `prj-${newSeed().toString(36)}-${Date.now().toString(36)}`,
    name,
    createdAt: now,
    updatedAt: now,
    notes: '',
    data: Object.fromEntries(COLLECTIONS.map((c) => [c, []])),
  };
}

export function emptyState() {
  const project = emptyProject('Moja przygoda');
  return { version: 1, activeProjectId: project.id, projects: { [project.id]: project }, settings: { ...DEFAULT_SETTINGS } };
}

/** Sprawdza, czy obiekt wygląda jak poprawny stan aplikacji. */
export function isValidState(state) {
  if (!state || typeof state !== 'object') return false;
  if (!state.projects || typeof state.projects !== 'object') return false;
  // Brakujące kolekcje (np. nowa „ideas” w starym zapisie) są uzupełniane w normalizeState, nie odrzucają projektu.
  return Object.values(state.projects).every((p) => p && typeof p.id === 'string' && p.data && typeof p.data === 'object' && COLLECTIONS.every((c) => p.data[c] === undefined || Array.isArray(p.data[c])));
}

export function normalizeState(raw) {
  if (!isValidState(raw)) return emptyState();
  const projects = {};
  for (const [id, p] of Object.entries(raw.projects)) {
    const data = Object.fromEntries(COLLECTIONS.map((c) => [c, Array.isArray(p.data[c]) ? p.data[c] : []]));
    projects[id] = { id, name: String(p.name || 'Przygoda'), createdAt: p.createdAt || new Date().toISOString(), updatedAt: p.updatedAt || new Date().toISOString(), notes: String(p.notes || ''), data };
  }
  const ids = Object.keys(projects);
  if (!ids.length) return emptyState();
  const activeProjectId = projects[raw.activeProjectId] ? raw.activeProjectId : ids[0];
  return { version: 1, activeProjectId, projects, settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) } };
}

/**
 * Magazyn stanu. `storage` to localStorage albo zamiennik. Zwraca metody bez efektów ubocznych poza zapisem.
 */
export function createStore(storage, key = STORAGE_KEY) {
  let state = null;
  const listeners = new Set();
  let saveError = null;

  function load() {
    try {
      const raw = storage.getItem(key);
      state = raw ? normalizeState(JSON.parse(raw)) : emptyState();
    } catch {
      state = emptyState();
    }
    return state;
  }

  function persist() {
    try {
      storage.setItem(key, JSON.stringify(state));
      saveError = null;
    } catch (err) {
      saveError = err;
    }
    return !saveError;
  }

  function emit() {
    listeners.forEach((fn) => fn(state));
  }

  function commit(next) {
    state = next;
    const ok = persist();
    emit();
    return ok;
  }

  function active() {
    return state.projects[state.activeProjectId];
  }

  function touchProject(project) {
    return { ...project, updatedAt: new Date().toISOString() };
  }

  return {
    load,
    get: () => state,
    active,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    lastSaveError: () => saveError,

    /** Dodaje wpis do kolekcji aktywnego projektu (automatyczny zapis). */
    add(collection, entry) {
      if (!COLLECTIONS.includes(collection)) throw new Error(`Nieznana kolekcja: ${collection}`);
      const project = active();
      const next = touchProject({ ...project, data: { ...project.data, [collection]: [...project.data[collection], entry] } });
      commit({ ...state, projects: { ...state.projects, [next.id]: next } });
      return entry;
    },

    /** Zmienia wpis (częściowo) w kolekcji aktywnego projektu. */
    patch(collection, id, changes) {
      const project = active();
      const items = project.data[collection].map((e) => (e.id === id ? { ...e, ...changes } : e));
      const next = touchProject({ ...project, data: { ...project.data, [collection]: items } });
      commit({ ...state, projects: { ...state.projects, [next.id]: next } });
    },

    remove(collection, id) {
      const project = active();
      const next = touchProject({ ...project, data: { ...project.data, [collection]: project.data[collection].filter((e) => e.id !== id) } });
      commit({ ...state, projects: { ...state.projects, [next.id]: next } });
    },

    setNotes(notes) {
      const project = active();
      const next = touchProject({ ...project, notes: String(notes ?? '') });
      commit({ ...state, projects: { ...state.projects, [next.id]: next } });
    },

    renameProject(id, name) {
      const clean = String(name || '').trim();
      if (!clean) throw new Error('Nazwa projektu nie może być pusta.');
      const project = state.projects[id];
      if (!project) throw new Error('Nie znaleziono projektu.');
      commit({ ...state, projects: { ...state.projects, [id]: touchProject({ ...project, name: clean }) } });
    },

    createProject(name) {
      const project = emptyProject(name?.trim() || 'Nowa przygoda');
      commit({ ...state, activeProjectId: project.id, projects: { ...state.projects, [project.id]: project } });
      return project.id;
    },

    /** Kopiuje projekt z nowymi identyfikatorami wpisów. */
    copyProject(id, name) {
      const src = state.projects[id];
      if (!src) throw new Error('Nie znaleziono projektu.');
      const copy = { ...structuredClone(src), id: emptyProject().id, name: name?.trim() || `${src.name} (kopia)`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      for (const c of COLLECTIONS) copy.data[c] = copy.data[c].map((e) => ({ ...e, id: `${e.id}-k${newSeed().toString(36)}` }));
      commit({ ...state, activeProjectId: copy.id, projects: { ...state.projects, [copy.id]: copy } });
      return copy.id;
    },

    deleteProject(id) {
      const ids = Object.keys(state.projects);
      if (ids.length <= 1) throw new Error('Nie można usunąć ostatniego projektu. Utwórz najpierw nowy.');
      const rest = { ...state.projects };
      delete rest[id];
      const activeProjectId = state.activeProjectId === id ? Object.keys(rest)[0] : state.activeProjectId;
      commit({ ...state, activeProjectId, projects: rest });
    },

    switchProject(id) {
      if (!state.projects[id]) throw new Error('Nie znaleziono projektu.');
      commit({ ...state, activeProjectId: id });
    },

    /** Usuwa wszystkie dane i tworzy pusty projekt startowy. */
    resetAll() {
      const fresh = emptyState();
      commit({ ...fresh, settings: state.settings });
    },

    updateSettings(changes) {
      commit({ ...state, settings: { ...state.settings, ...changes } });
    },

    /** Eksport projektu do tekstu JSON. */
    exportProject(id) {
      const project = state.projects[id];
      if (!project) throw new Error('Nie znaleziono projektu.');
      return JSON.stringify({ format: EXPORT_FORMAT, version: 1, exportedAt: new Date().toISOString(), project }, null, 2);
    },

    /** Import projektu z JSON. Rzuca błąd z opisem, gdy plik jest niepoprawny. */
    importProject(text) {
      const parsed = parseProjectJSON(text);
      const project = { ...parsed, id: emptyProject().id };
      commit({ ...state, activeProjectId: project.id, projects: { ...state.projects, [project.id]: project } });
      return project.id;
    },
  };
}

/** Waliduje tekst JSON projektu i zwraca bezpieczny obiekt projektu (bez identyfikatora). */
export function parseProjectJSON(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error('Plik nie jest poprawnym JSON.');
  }
  if (!obj || obj.format !== EXPORT_FORMAT || !obj.project) throw new Error('To nie jest plik projektu „Kroniki Kontynentu”.');
  const p = obj.project;
  if (typeof p.name !== 'string' || !p.name.trim()) throw new Error('Projekt nie ma nazwy.');
  if (!p.data || typeof p.data !== 'object') throw new Error('Brak danych projektu.');
  const data = {};
  for (const c of COLLECTIONS) {
    const list = p.data[c] ?? [];
    if (!Array.isArray(list)) throw new Error(`Kolekcja „${c}” ma niepoprawny format.`);
    data[c] = list.filter((e) => e && typeof e === 'object').map((e, i) => ({ ...e, id: typeof e.id === 'string' ? e.id : `${c}-${i}-${newSeed().toString(36)}` }));
  }
  const now = new Date().toISOString();
  return { name: p.name.trim().slice(0, 120), createdAt: p.createdAt || now, updatedAt: now, notes: String(p.notes || ''), data };
}
