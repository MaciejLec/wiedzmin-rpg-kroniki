import './styles.css';
import { createStore, STORAGE_KEY } from './lib/store.js';
import { el, toast, runTask, setContent, fmtDate } from './ui/ui.js';
import { renderPanel } from './views/panel.js';
import { renderCharacters } from './views/characters.js';
import { renderMaps } from './views/maps.js';
import { renderScenarios } from './views/scenarios.js';
import { renderBestiary } from './views/bestiary.js';
import { renderEquipment } from './views/equipment.js';
import { renderProjects } from './views/projects.js';
import { renderSettings } from './views/settings.js';

const ROUTES = [
  { id: 'panel', label: 'Panel główny', icon: '🏰', render: renderPanel },
  { id: 'postacie', label: 'Generator postaci', icon: '🧙', render: renderCharacters },
  { id: 'mapy', label: 'Generator map', icon: '🗺', render: renderMaps },
  { id: 'scenariusze', label: 'Generator scenariuszy', icon: '📜', render: renderScenarios },
  { id: 'bestiariusz', label: 'Bestiariusz', icon: '🐺', render: renderBestiary },
  { id: 'ekwipunek', label: 'Ekwipunek', icon: '⚔', render: renderEquipment },
  { id: 'przygody', label: 'Moje przygody', icon: '📖', render: renderProjects },
  { id: 'ustawienia', label: 'Ustawienia', icon: '⚙', render: renderSettings },
];

const store = createStore(window.localStorage, STORAGE_KEY);
store.load();

const ctx = {
  store,
  toast,
  runTask,
  /** Odświeża bieżący widok po zmianach danych. */
  rerender() { route(true); },
  get project() { return store.active(); },
  /** Dane aktywnego projektu dla kolekcji. */
  data(collection) { return store.active().data[collection]; },
  routes: ROUTES,
  navigate(id) { location.hash = `#/${id}`; },
};

const outlet = document.getElementById('view');
const nav = document.getElementById('nav');
const saveStatus = document.getElementById('save-status');
let disposer = null;

function currentRouteId() {
  const id = (location.hash || '#/panel').replace(/^#\/?/, '');
  return ROUTES.some((r) => r.id === id) ? id : 'panel';
}

function renderNav(activeId) {
  setContent(nav, ROUTES.map((r) => el('a', {
    href: `#/${r.id}`,
    className: r.id === activeId ? 'nav-link active' : 'nav-link',
    'aria-current': r.id === activeId ? 'page' : null,
  }, el('span', { className: 'nav-icon', 'aria-hidden': 'true' }, r.icon), el('span', { className: 'nav-label' }, r.label))));
}

let lastRouteId = null;
function route(force = false) {
  const id = currentRouteId();
  const changed = id !== lastRouteId;
  if (!changed && !force) return;
  lastRouteId = id;
  if (disposer) { try { disposer(); } catch { /* ignorujemy błędy sprzątania */ } disposer = null; }
  renderNav(id);
  const route = ROUTES.find((r) => r.id === id);
  document.title = `${route.label} · Wiedźmin RPG – Kroniki Kontynentu`;
  const wrap = el('section', { className: 'view fade-in', 'aria-labelledby': 'view-title' });
  try {
    const result = route.render(wrap, ctx);
    if (typeof result === 'function') disposer = result;
  } catch (err) {
    console.error(err);
    wrap.append(el('div', { className: 'error-box' }, `Nie udało się wyświetlić widoku: ${err.message}`));
  }
  setContent(outlet, wrap);
  outlet.focus({ preventScroll: true });
  if (changed) window.scrollTo(0, 0);
  document.getElementById('menu-toggle')?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

function updateSaveStatus() {
  const err = store.lastSaveError();
  if (err) {
    saveStatus.textContent = 'Nie udało się zapisać danych (brak miejsca w przeglądarce?).';
    saveStatus.className = 'save-status error';
  } else {
    saveStatus.textContent = `Automatyczny zapis · ${fmtDate(store.active().updatedAt)}`;
    saveStatus.className = 'save-status';
  }
}

store.subscribe(updateSaveStatus);
window.addEventListener('hashchange', () => route());
document.getElementById('menu-toggle')?.addEventListener('click', (e) => {
  const open = !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
  e.currentTarget.setAttribute('aria-expanded', String(open));
});

window.addEventListener('error', (e) => toast(`Błąd JavaScript: ${e.message}`, 'error'));
window.addEventListener('unhandledrejection', (e) => toast(`Błąd: ${e.reason?.message || e.reason}`, 'error'));

if (!location.hash) history.replaceState(null, '', '#/panel');
updateSaveStatus();
route(true);
