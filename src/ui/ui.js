// Wspólne elementy interfejsu: budowanie DOM, powiadomienia, okna dialogowe, pasek postępu z anulowaniem.

/** Tworzy element DOM. Props: className, style (obiekt), dataset, on<Zdarzenie>, pozostałe jako atrybuty. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'className') node.className = value;
    else if (key === 'style' && typeof value === 'object') Object.assign(node.style, value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'htmlFor') node.setAttribute('for', String(value));
    else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, String(value));
  }
  append(node, children);
  return node;
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/** Zamienia markup (zaufany, generowany przez aplikację) na element. Dane użytkownika muszą być wcześniej escapowane. */
export function fromHTML(markup) {
  const tpl = document.createElement('template');
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild || tpl.content;
}

/** Ustawia zawartość kontenera. */
export function setContent(container, ...nodes) {
  container.replaceChildren(...nodes.flat(Infinity).filter((n) => n !== null && n !== undefined && n !== false).map((n) => (n instanceof Node ? n : document.createTextNode(String(n)))));
}

export function toast(message, kind = 'info') {
  const host = document.getElementById('toasts');
  if (!host) return;
  const node = el('div', { className: `toast toast-${kind}`, role: kind === 'error' ? 'alert' : 'status' }, message);
  host.append(node);
  setTimeout(() => node.classList.add('toast-hide'), 3800);
  setTimeout(() => node.remove(), 4300);
}

/** Okno modalne. Zwraca Promise z wartością przycisku lub null (zamknięcie). */
export function modal({ title, content, buttons = [{ label: 'Zamknij', value: null, kind: 'ghost' }], onOpen }) {
  return new Promise((resolve) => {
    const previous = document.activeElement;
    const close = (value) => {
      document.removeEventListener('keydown', onKey);
      backdrop.classList.add('closing');
      setTimeout(() => backdrop.remove(), 180);
      previous?.focus?.();
      resolve(value);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    const backdrop = el('div', { className: 'modal-backdrop', onclick: (e) => { if (e.target === backdrop) close(null); } },
      el('div', { className: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        el('h2', { className: 'modal-title' }, title),
        el('div', { className: 'modal-body' }, content),
        el('div', { className: 'modal-actions' }, buttons.map((b) => el('button', {
          type: 'button', className: `btn btn-${b.kind || 'ghost'}`,
          onclick: () => (b.onClick ? b.onClick(close) : close(b.value)),
        }, b.label))),
      ));
    document.body.append(backdrop);
    document.addEventListener('keydown', onKey);
    onOpen?.(backdrop);
    backdrop.querySelector('input, textarea, select, button.btn-gold, button.btn-primary')?.focus();
  });
}

export function confirmBox(message, { okLabel = 'Tak, usuń', danger = true } = {}) {
  return modal({
    title: 'Potwierdź',
    content: el('p', {}, message),
    buttons: [
      { label: 'Anuluj', value: false, kind: 'ghost' },
      { label: okLabel, value: true, kind: danger ? 'danger' : 'primary' },
    ],
  }).then((v) => v === true);
}

let overlayDepth = 0;

/**
 * Uruchamia długie zadanie z paskiem postępu i przyciskiem „Anuluj”.
 * `run(report, signal)` – report(done, total, text) aktualizuje pasek; zwróć wynik lub rzuć błąd.
 * Zwraca wynik albo null, jeśli użytkownik anulował.
 */
export async function runTask(label, run) {
  const controller = new AbortController();
  const bar = el('div', { className: 'progress-bar', style: { width: '0%' } });
  const text = el('p', { className: 'progress-text', 'aria-live': 'polite' }, 'Przygotowanie…');
  const cancel = el('button', { type: 'button', className: 'btn btn-ghost', onclick: () => controller.abort() }, 'Anuluj generowanie');
  const overlay = el('div', { className: 'progress-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': label },
    el('div', { className: 'progress-card' },
      el('h2', {}, label),
      el('div', { className: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100 }, bar),
      text,
      cancel));
  overlayDepth += 1;
  document.body.append(overlay);
  const report = (done, total, msg) => {
    const pct = total ? Math.round((done / total) * 100) : 0;
    bar.style.width = `${pct}%`;
    overlay.querySelector('.progress')?.setAttribute('aria-valuenow', String(pct));
    if (msg) text.textContent = msg;
  };
  try {
    const result = await run(report, controller.signal);
    report(1, 1, 'Gotowe.');
    return result;
  } catch (err) {
    if (err?.name === 'AbortError') {
      toast('Anulowano generowanie.', 'warn');
      return null;
    }
    toast(err?.message || 'Wystąpił nieoczekiwany błąd.', 'error');
    console.error(err);
    return null;
  } finally {
    overlayDepth -= 1;
    setTimeout(() => overlay.remove(), 150);
  }
}

export function isTaskRunning() {
  return overlayDepth > 0;
}

/** Pole formularza z etykietą. */
export function field(labelText, control, hint = '') {
  const id = control.id || `f-${Math.random().toString(36).slice(2, 8)}`;
  control.id = id;
  return el('div', { className: 'field' },
    el('label', { htmlFor: id }, labelText),
    control,
    hint ? el('small', { className: 'hint' }, hint) : null);
}

export function select(options, value, attrs = {}) {
  return el('select', attrs, options.map((o) => el('option', { value: o.value, selected: String(o.value) === String(value) }, o.label)));
}

export function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return '';
  }
}

/** Przycisk z ikoną-znakiem i tekstem – spójny wygląd w całej aplikacji. */
export function button(label, onclick, kind = 'primary', extra = {}) {
  return el('button', { type: 'button', className: `btn btn-${kind}`, onclick, ...extra }, label);
}

export function emptyState(text) {
  return el('div', { className: 'empty' }, el('div', { className: 'empty-sigil', 'aria-hidden': 'true' }, '⚜'), el('p', {}, text));
}
