// Joins the catalog with the saved prices and works out price per kWh.
import { readFileSync, existsSync } from 'node:fs';
import { ADDONS, SYSTEMS, STATIONS, DIY, KITS, BUNDLES, STORES } from './catalog.js';
import { storeLink } from './affiliates.js';
import { PRICE_FILE, HISTORY_FILE } from './collect.js';
import { verdict } from './history.js';

export const MAX_AGE_HOURS = 72;
const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});

export function loadItems({ prices = read(PRICE_FILE), history = read(HISTORY_FILE), now = Date.now() } = {}) {
  const join = (m) => {
    const store = STORES[m.store];
    const saved = prices[m.store];
    const fresh = saved && (now - Date.parse(saved.checkedAt)) / 36e5 <= MAX_AGE_HOURS;
    const p = fresh ? saved.items[m.id] : null;
    const page = `https://${store.host}/products/${m.handle}${p?.v ? `?variant=${p.v}` : ''}`;
    return {
      ...m, brand: store.name, url: storeLink(store.name, page),
      price: p?.price ?? null,
      stock: !p ? null : !p.available ? 'out' : p.later ? 'later' : 'now',
      perKwh: p && m.wh ? p.price / (m.wh / 1000) : null,
      checkedAt: p ? saved.checkedAt : null,
      seen: p ? verdict(history[m.id], p.price, new Date(now).toISOString().slice(0, 10)) : null,
    };
  };
  const groups = { addons: ADDONS.map(join), systems: SYSTEMS.map(join), stations: STATIONS.map(join), diy: DIY.map(join), kits: KITS.map(join) };
  const all = Object.values(groups).flat();
  const byId = new Map(all.map((x) => [x.id, x]));
  return { ...groups, all, get: (id) => byId.get(id), bundles: bundles(byId) };
}

// What can be ordered comes first, then price per kWh. Items with no current price are dropped.
const ORDER = { now: 0, later: 0, out: 1 };
export const rank = (items) => items.filter((x) => x.perKwh && !x.leadAcid).sort((a, b) => ORDER[a.stock] - ORDER[b.stock] || a.perKwh - b.perKwh);
export const orderable = (items) => rank(items).filter((x) => x.stock !== 'out');
export const cheapest = (items) => orderable(items)[0] ?? null;

// Kits against the same parts bought one at a time.
export function bundles(byId) {
  return BUNDLES.map((b) => {
    const kit = byId.get(b.kit), base = byId.get(b.base), battery = byId.get(b.battery);
    if (!kit?.price || !base?.price || !battery?.price) return null;
    const parts = base.price + battery.price * b.count;
    return { ...b, kit, base, battery, parts, saves: parts - kit.price, later: kit.price - base.price };
  }).filter(Boolean).sort((a, b) => b.saves - a.saves);
}
