// Reads each store's public product list (robots.txt allows it; about ten requests a day in
// all), or its product list at Rakuten Advertising if it shares prices there. Saves the
// prices of the items in src/catalog.js to data/prices.json.
//
//   node src/collect.js            all stores
//   node src/collect.js jackery    one store
//
// A store that can't be read keeps its old prices and makes this exit 1. Old prices
// disappear from the site 72 hours after they were last checked.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ALL, STORES } from './catalog.js';
import { record } from './history.js';
import { readProducts } from './rakuten.js';

const UA = 'BackupBatteryPrices/1.0 (price comparison; +https://backupbatteryprices.com/how-we-compare/)';
export const PRICE_FILE = 'data/prices.json';
export const HISTORY_FILE = 'data/history.json';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Prices only some shoppers can get don't belong in a comparison.
const PRIVATE = /member|subscriber|app only|eco ?credits|flash sale|refurbished/i;
const plain = (html) => String(html ?? '').replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const SHIPS_LATER = /pre-?order|ships? (by|late|before|mid|early|in)\b|ship (early|mid|late)/i;

export function findVariant(product, sku) {
  const open = (product?.variants ?? []).filter((v) => !PRIVATE.test(v.title ?? ''));
  return sku ? open.find((v) => v.sku === sku) : open.length === 1 ? open[0] : undefined;
}

// { id: { price, available, v (variant number), later? } }. Stores' crossed-out "list" prices are
// ignored: few people ever pay them. A price far outside what storage costs is a
// deposit or a typo, so it is left out rather than shown.
export function pickPrices(products, items) {
  const byHandle = new Map(products.map((p) => [p.handle, p]));
  const out = {};
  for (const m of items) {
    const p = byHandle.get(m.handle);
    const v = findVariant(p, m.sku);
    const price = Number(v?.price);
    if (!(price > 0)) continue;
    const perKwh = m.wh ? price / (m.wh / 1000) : 500;
    if (perKwh < 60 || perKwh > 3000) continue;
    out[m.id] = {
      price, available: Boolean(v.available), v: v.id,
      ...(v.available && SHIPS_LATER.test(plain(p.body_html).slice(0, 500)) ? { later: true } : {}),
    };
  }
  return out;
}

// The same, from a partner list. It has sale prices but no stock, so `available` is left out.
export function pickPartnerPrices(products, items) {
  const out = {};
  for (const m of items) {
    const p = products.find((x) => x.sku === m.sku && x.handle === m.handle && x.currency === 'USD');
    const perKwh = p?.price / (m.wh / 1000);
    if (perKwh >= 60 && perKwh <= 3000) out[m.id] = { price: p.price, v: p.variant };
  }
  return out;
}

async function readStore({ host, pages }) {
  const products = [];
  for (let page = 1; page <= pages; page++) {
    const res = await fetch(`https://${host}/products.json?limit=250&page=${page}`, {
      headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = (await res.json()).products;
    if (!Array.isArray(list)) throw new Error('no product list');
    products.push(...list);
    if (list.length < 250) break;
    await pause(3000);
  }
  return products;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const only = process.argv[2];
  const saved = existsSync(PRICE_FILE) ? JSON.parse(readFileSync(PRICE_FILE, 'utf8')) : {};
  let history = existsSync(HISTORY_FILE) ? JSON.parse(readFileSync(HISTORY_FILE, 'utf8')) : {};
  let failed = 0;
  for (const [key, store] of Object.entries(STORES)) {
    if (only && only !== key) continue;
    const items = ALL.filter((m) => m.store === key);
    try {
      const items_ = store.rakuten ? pickPartnerPrices(await readProducts(store.rakuten), items) : pickPrices(await readStore(store), items);
      const missing = items.filter((m) => !items_[m.id]).map((m) => m.id);
      // Most items missing means the list changed or we were turned away.
      if (missing.length > items.length / 2) throw new Error(`only ${items.length - missing.length} of ${items.length} items found`);
      const checkedAt = new Date().toISOString();
      saved[key] = { checkedAt, items: items_ };
      history = record(history, items_, checkedAt.slice(0, 10));
      console.log(`${store.name}: ${items.length - missing.length} of ${items.length} prices${missing.length ? `; missing: ${missing.join(', ')}` : ''}`);
    } catch (e) {
      failed++;
      console.warn(`${store.name}: kept the old prices (${e.message})`);
    }
    await pause(2000);
  }
  writeFileSync(PRICE_FILE, `${JSON.stringify(saved, null, 1)}\n`);
  writeFileSync(HISTORY_FILE, `${JSON.stringify(history)}\n`);
  if (failed) process.exitCode = 1;
}
