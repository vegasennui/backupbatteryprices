// Reads a partner store's products from Rakuten Advertising's Product Search API, for stores
// that would rather share prices that way than have their pages read. Needs two secrets from
// Rakuten's developer portal, kept in GitHub's repository secrets and never printed:
//   RAKUTEN_CLIENT_ID, RAKUTEN_CLIENT_SECRET
//
//   node src/rakuten.js 53552      list Anker SOLIX's products and prices; changes nothing
import { pathToFileURL } from 'node:url';

const API = 'https://api.linksynergy.com';
export const CHANNEL = '4795395'; // BackupBatteryPrices in Rakuten (it is in every tracking link)
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s) => s.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1').replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, e) => (
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e] ?? all));
const field = (xml, tag) => decode((xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] ?? '').trim());
const amount = (text) => { const n = Number(text.replace(/,/g, '')); return n > 0 ? n : null; };

// `list` is the store's price field and `sale` its sale price field; `price` is the lower one.
export function parseProducts(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => {
    const list = amount(field(x, 'price')), sale = amount(field(x, 'saleprice'));
    const link = field(x, 'linkurl');
    let page = null;
    try { page = new URL(new URL(link).searchParams.get('murl')); } catch { /* a link without a product page */ }
    return {
      sku: field(x, 'sku'), name: field(x, 'productname'), currency: x.match(/<price[^>]*currency="(\w+)"/)?.[1] ?? null,
      list, sale, price: sale && list ? Math.min(sale, list) : sale ?? list,
      handle: page?.pathname.match(/\/products\/+([^/]+)/)?.[1] ?? null, variant: page?.searchParams.get('variant') ?? null,
      about: `${field(x, 'short')} ${field(x, 'long')}`.trim(), listed: field(x, 'createdon'),
    };
  });
}

async function call(url, options) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`Rakuten answered HTTP ${res.status} to ${new URL(url).pathname}`);
  return res;
}

// Rakuten's pages can overlap: on Dec 20, 2026 an unsorted read of 213 products repeated 22 and
// left out 22 others. So ask for a fixed order, drop repeats, and read again in another order
// until every product has turned up. `getPage(order, n)` returns one page of XML.
const ORDERS = ['sort=productname&sorttype=asc', 'sort=productname&sorttype=dsc', 'sort=retailprice&sorttype=asc', 'sort=retailprice&sorttype=dsc'];
export async function readAll(getPage) {
  const found = new Map();
  let total = 0;
  for (const order of ORDERS) {
    for (let n = 1, pages = 1; n <= pages && n <= 20; n++) {
      const xml = await getPage(order, n);
      pages = Number(field(xml, 'TotalPages')) || 1;
      total = Number(field(xml, 'TotalMatches')) || 0;
      for (const p of parseProducts(xml)) found.set([p.sku, p.handle, p.variant].join('|'), p);
    }
    if (found.size >= total) break;
  }
  return { products: [...found.values()], total };
}

export async function readProducts(mid, { RAKUTEN_CLIENT_ID: id, RAKUTEN_CLIENT_SECRET: secret } = process.env) {
  if (!id || !secret) throw new Error('RAKUTEN_CLIENT_ID and RAKUTEN_CLIENT_SECRET are not set');
  const key = Buffer.from(`${id.trim()}:${secret.trim()}`).toString('base64');
  const { access_token: token } = await (await call(`${API}/token`, {
    method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/x-www-form-urlencoded' }, body: `scope=${CHANNEL}`,
  })).json();
  if (!token) throw new Error('Rakuten gave no access token');
  const { products, total } = await readAll(async (order, n) => {
    await pause(1000);
    return (await call(`${API}/productsearch/1.0?mid=${mid}&max=100&pagenumber=${n}&${order}`, { headers: { authorization: `Bearer ${token}` } })).text();
  });
  console.log(`Rakuten ${mid}: ${products.length} different products read, ${total} listed`);
  return products;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const products = await readProducts(Number(process.argv[2]) || 53552);
  console.log(`${products.length} products, ${products.filter((p) => p.sale && p.list && p.sale < p.list).length} of them on sale`);
  for (const p of products.sort((a, b) => a.sku.localeCompare(b.sku))) console.log([p.sku, `list ${p.list}`, `sale ${p.sale}`, p.currency, p.name, p.handle, p.variant, p.listed].join(' | '));
}
