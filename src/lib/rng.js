// Deterministyczny generator liczb losowych (mulberry32) – ten sam seed daje tę samą postać/mapę/scenariusz.

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (const ch of String(str)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function newSeed() {
  return Math.floor(Math.random() * 4294967296) >>> 0;
}

export function createRng(seed) {
  const seedValue = typeof seed === 'number' ? seed >>> 0 : hashString(seed);
  let s = seedValue;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = {
    seed: seedValue,
    next,
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    float(min, max) {
      return min + next() * (max - min);
    },
    chance(p) {
      return next() < p;
    },
    pick(arr) {
      if (!arr.length) throw new Error('pick() z pustej tablicy');
      return arr[Math.floor(next() * arr.length)];
    },
    pickWeighted(items, weights) {
      const total = weights.reduce((a, b) => a + b, 0);
      let r = next() * total;
      for (let i = 0; i < items.length; i++) {
        r -= weights[i];
        if (r <= 0) return items[i];
      }
      return items[items.length - 1];
    },
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sample(arr, n) {
      return rng.shuffle(arr).slice(0, n);
    },
    // Niezależny strumień losowości o nazwie – stabilny dla danego seeda.
    fork(label) {
      return createRng(hashString(`${seedValue}|${label}`));
    },
  };
  return rng;
}

// Podstawia {klucze} w szablonie tekstu.
export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => (vars[key] ?? `{${key}}`));
}
