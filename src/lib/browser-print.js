// Funkcje działające tylko w przeglądarce: druk/PDF, eksport PNG, pobieranie plików, wczytywanie obrazów.

/**
 * Drukuje dokument HTML w ukrytym iframe. Użytkownik wybiera „Zapisz jako PDF” w oknie druku.
 * Zwraca Promise, które kończy się po zamknięciu okna druku.
 */
export function printHTML(html, { signal } = {}) {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '210mm', height: '297mm', border: '0', opacity: '0', pointerEvents: 'none' });
    document.body.appendChild(frame);
    const cleanup = () => setTimeout(() => frame.remove(), 1000);
    if (signal) signal.addEventListener('abort', () => { cleanup(); reject(new DOMException('Anulowano', 'AbortError')); });
    frame.onload = () => {
      const win = frame.contentWindow;
      const images = Array.from(win.document.images || []);
      const ready = Promise.all(images.map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
      ready.then(() => new Promise((r) => setTimeout(r, 150))).then(() => {
        win.onafterprint = () => { cleanup(); resolve(); };
        win.focus();
        win.print();
        // Część przeglądarek nie wysyła afterprint – zamykamy po czasie.
        setTimeout(() => { cleanup(); resolve(); }, 60000);
      }).catch(reject);
    };
    frame.srcdoc = html;
  });
}

/** Zamienia markup SVG na obraz PNG (Blob). */
export function svgToPngBlob(svgText, { scale = 2, background = null } = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const svgEl = parsed.documentElement;
    const w = Number(svgEl.getAttribute('width')) || 800;
    const hgt = Number(svgEl.getAttribute('height')) || 600;
    const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w * scale;
      canvas.height = hgt * scale;
      const ctx = canvas.getContext('2d');
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Nie udało się zapisać PNG'))), 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Nie udało się wyrenderować obrazu SVG.'));
    };
    img.src = url;
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadText(text, filename, mime = 'application/json') {
  downloadBlob(new Blob([text], { type: `${mime};charset=utf-8` }), filename);
}

/** Bezpieczna nazwa pliku (bez polskich znaków i znaków specjalnych). */
export function safeFilename(name, ext) {
  const base = String(name || 'plik')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l').replace(/Ł/g, 'L')
    .replace(/[^a-zA-Z0-9-_ ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'plik';
  return `${base}.${ext}`;
}

/** Wczytuje obraz użytkownika, zmniejsza go do maks. 512 px i zwraca data URL (JPEG). */
export function readImageFile(file, maxSide = 512) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('Wybierz plik graficzny (PNG, JPG, WebP).'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('Plik jest za duży (maks. 8 MB).'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Plik nie jest poprawnym obrazem.'));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/** Oddaje kolejną klatkę – pozwala przerwać długie generowanie i pokazać pasek postępu. */
export const nextFrame = () => new Promise((r) => setTimeout(r, 0));

/** Zmniejsza obraz (data URL) do maxSide px w JPEG, żeby zmieścił się w localStorage. */
export function compressDataUrl(dataUrl, maxSide = 640, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx2d = canvas.getContext('2d');
      ctx2d.fillStyle = '#efe2bf';
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);
      ctx2d.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Nie udało się odczytać wygenerowanego obrazu.'));
    img.src = dataUrl;
  });
}
