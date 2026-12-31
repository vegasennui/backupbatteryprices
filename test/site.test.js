import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALL, ADDONS, BUNDLES, STORES, SYSTEMS, STATIONS, UNITS, OLDER } from '../src/catalog.js';
import { pickPrices, pickPartnerPrices } from '../src/collect.js';
import { record, verdict } from '../src/history.js';
import { loadItems, rank, orderable, cheapest } from '../src/data.js';
import { storeLink } from '../src/affiliates.js';
import { kwh, size, analyticsTag } from '../src/html.js';
import { homePage, addonsPage, systemsPage, stockPage, brandPages, diyPages } from '../src/pages.js';
import { fitPage, stations, limit } from '../src/fit.js';
import { guidePages } from '../src/guides.js';
import { comparePages } from '../src/compare.js';
import { infoPages, dataFiles } from '../src/info.js';

const NOW = Date.parse('2026-12-20T12:00:00Z');
// Made-up prices: $400 per kWh each, every third item sold out, every fifth shipping later.
const fake = (checkedAt = '2026-12-20T11:00:00Z') => Object.fromEntries(Object.keys(STORES).map((s) => [s, {
  checkedAt, items: Object.fromEntries(ALL.filter((m) => m.store === s).map((m, i) => [m.id, { price: Math.round((m.wh ?? 3072) * 0.4) + i, v: 1000 + i, ...(STORES[s].rakuten ? {} : { available: i % 3 !== 0, ...(i % 5 === 1 ? { later: true } : {}) }) }])),
}]));
const load = (prices = fake()) => loadItems({ prices, history: {}, now: NOW });
const everyPage = (d) => ({ '/': homePage(d), '/expansion-batteries/': addonsPage(d), '/whole-home-battery-backup/': systemsPage(d), '/in-stock/': stockPage(d), '/battery-compatibility/': fitPage(d), ...brandPages(d), ...comparePages(d), ...guidePages(d), ...diyPages(d), ...infoPages(d) });

test('catalog ids are unique and bundles point at real items', () => {
  assert.equal(new Set(ALL.map((m) => m.id)).size, ALL.length);
  const ids = new Set(ALL.map((m) => m.id));
  for (const b of BUNDLES) for (const id of [b.kit, b.base, b.battery]) assert.ok(ids.has(id), id);
  for (const m of ALL) { assert.ok(STORES[m.store], m.store); assert.ok(m.wh > 200 && m.wh < 31000, m.id); }
  for (const m of ADDONS) assert.ok(m.fits.length, m.id);
});

test('a kit holds the storage of its parts', () => {
  const wh = Object.fromEntries(ALL.map((m) => [m.id, m.wh]));
  for (const b of BUNDLES) assert.ok(Math.abs(wh[b.kit] - wh[b.base] - b.count * wh[b.battery]) < 60, `${b.kit}: ${wh[b.kit]} vs ${wh[b.base] + b.count * wh[b.battery]}`);
});

test('prices are matched by SKU, and private or odd prices are skipped', () => {
  const item = [{ id: 'a', handle: 'h', sku: 'S1', wh: 5000 }];
  const product = (v) => [{ handle: 'h', body_html: '', variants: [{ sku: 'S0', title: 'Other', price: '1.00', available: true }, v] }];
  assert.deepEqual(pickPrices(product({ id: 9, sku: 'S1', title: 'Default', price: '2299.00', compare_at_price: '2999.00', available: true }), item), { a: { price: 2299, available: true, v: 9 } });
  assert.deepEqual(pickPrices(product({ sku: 'S1', title: 'Members Only', price: '1999.00', available: true }), item), {});
  assert.deepEqual(pickPrices(product({ sku: 'S1', title: 'Deposit', price: '100.00', available: true }), item), {});
  assert.deepEqual(pickPrices([], item), {});
});

test('partner prices need the right SKU, page and currency, and carry no stock', () => {
  const items = [{ id: 'a', handle: 'h', sku: 'S', wh: 5000 }], p = { sku: 'S', handle: 'h', currency: 'USD', price: 2799.99, variant: '7' };
  assert.deepEqual(pickPartnerPrices([p], items), { a: { price: 2799.99, v: '7' } });
  for (const bad of [{ sku: 'T' }, { handle: 'other' }, { currency: 'CAD' }, { price: null }, { price: 99 }]) assert.deepEqual(pickPartnerPrices([{ ...p, ...bad }], items), {}, JSON.stringify(bad));
});

test('a store that shares no stock is priced and ranked, but never called orderable', () => {
  const d = load(), anker = d.addons.filter((x) => x.store === 'anker');
  assert.ok(anker.length && anker.every((x) => x.stock === 'ask' && x.price));
  assert.ok(rank(d.addons).some((x) => x.store === 'anker') && !orderable(d.all).some((x) => x.store === 'anker'));
  assert.ok(!stockPage(d).includes('data-store="Anker SOLIX"'));
  assert.ok(brandPages(d)['/anker-solix-expansion-battery/'].includes('Check that it\'s in stock'));
  assert.ok(anker[0].url.startsWith('https://click.linksynergy.com/deeplink?id=') && anker[0].url.endsWith(encodeURIComponent('?variant=' + anker[0].url.split('variant%3D')[1])));
});

test('a listing that mentions a ship date is marked', () => {
  const p = (body) => pickPrices([{ handle: 'h', body_html: body, variants: [{ id: 1, sku: 'S', title: 'x', price: '2299', available: true }] }], [{ id: 'a', handle: 'h', sku: 'S', wh: 5000 }]).a.later;
  assert.equal(p('<style>.ship{}</style><p>Pre-order: Ships Late January</p>'), true);
  assert.equal(p('<p>Orders placed after Dec 14 → ship early January 2027</p>'), true);
  assert.equal(p('<p>Free shipping. Adds 5kWh.</p>'), undefined);
});

test('prices older than 72 hours are not shown', () => {
  const old = load(fake('2026-12-17T11:00:00Z'));
  assert.ok(old.all.every((x) => x.price === null));
  for (const [path, html] of Object.entries(everyPage(old))) {
    assert.ok(!/NaN|undefined|Infinity/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), path);
    assert.ok(!html.includes('class="c-price"'), path);
  }
});

test('items you can order come first, cheapest per kWh first', () => {
  const r = rank(load().addons), out = r.findIndex((x) => x.stock === 'out');
  assert.ok(r.slice(out).every((x) => x.stock === 'out'));
  for (const part of [r.slice(0, out), r.slice(out)]) for (let i = 1; i < part.length; i++) assert.ok(part[i - 1].perKwh <= part[i].perKwh);
  assert.equal(cheapest(r), orderable(r)[0]);
  assert.ok(r.every((x) => !x.leadAcid), 'lead-acid is not ranked against lithium');
});

test('paying stores do not change the order', () => {
  assert.equal(storeLink('Nobody', 'https://x.test/p?a=1'), 'https://x.test/p?a=1');
  const src = readFileSync('src/data.js', 'utf8');
  assert.ok(!/AFFILIATE/.test(src));
});

test('history records changes only, and speaks up after two weeks', () => {
  let h = record({}, { a: { price: 100 } }, '2026-12-01');
  h = record(h, { a: { price: 100 } }, '2026-12-02');
  assert.deepEqual(h.a, [['2026-12-01', 100]]);
  assert.equal(verdict(h.a, 100, '2026-12-05'), null);
  h = record(h, { a: { price: 80 } }, '2026-12-20');
  assert.equal(verdict(h.a, 80, '2026-12-20').text, 'Lowest price we have seen');
  h = record(h, { a: { price: 120 } }, '2026-12-25');
  assert.equal(verdict(h.a, 120, '2026-12-25').text, 'Has been as low as $80');
});

test('every page is complete and links only to pages that exist', () => {
  const d = load(), pages = everyPage(d), titles = new Set();
  const paths = new Set(Object.keys(pages));
  for (const [path, html] of Object.entries(pages)) {
    const title = html.match(/<title>(.*?)<\/title>/)[1], desc = html.match(/name="description" content="(.*?)"/)[1];
    assert.ok(title.replace(/&#39;|&amp;/g, "'").length <= 65, `${path}: title is ${title.length}`);
    assert.ok(desc.length >= 60 && desc.length <= 190, `${path}: description is ${desc.length}`);
    assert.ok(!titles.has(title), title); titles.add(title);
    assert.equal((html.match(/<h1/g) ?? []).length, 1, path);
    assert.ok(!/NaN|undefined|\[object/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), path);
    assert.ok(html.includes('We may earn a commission'), path);
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) if (href.endsWith('/')) assert.ok(paths.has(href), `${path} -> ${href}`);
    for (const [tag] of html.matchAll(/<a [^>]*data-store[^>]*>/g)) assert.match(tag, /rel="sponsored nofollow noopener"/);
    for (const [, s] of html.matchAll(/ld\+json">(.*?)<\/script>/g)) JSON.parse(s);
  }
});

test('battery limits follow the power station, not the battery', () => {
  const d = load(), rows = stations(d), of = (unit) => rows.find((r) => r.unit === unit), big = d.get('delta-2-max-eb');
  // EcoFlow: one extra battery on a DELTA 2, two on a DELTA 2 Max. We had this wrong until December 30, 2026.
  assert.equal(limit(big, 'DELTA 2'), 1); assert.equal(limit(big, 'DELTA 2 Max'), 2);
  // Totals the makers publish: 2-6, 1-5, 2-10, 3-11, 4-12, 4-12, 6-30 kWh and 858 Wh.
  for (const [unit, most] of [['DELTA 2 Max', 6144], ['DELTA 3', 5120], ['DELTA 3 Plus', 5120], ['DELTA 3 Max Plus', 10240], ['DELTA 3 Ultra Plus', 11264], ['DELTA 3800 Gen4', 11955], ['DELTA Pro 3', 12288], ['DELTA Pro', 10800], ['DELTA Pro Ultra', 30720], ['DELTA Pro Ultra X', 61440], ['TITAN 5000', 30000], ['RIVER 3 Plus', 858], ['E10', 30720],
    // Bluetti: 99.84 kWh is three Apex 200s with 18 batteries, and an AC200L reaches 12,288 Wh.
    ['Apex 200', 99840 / 3], ['Apex 300', 33484.8], ['AC200L', 12288], ['Explorer 1000 Plus', 5056], ['Explorer 2000 Plus', 12256.8], ['AC300', 20480], ['AC500', 30720]]) assert.equal(Math.round(of(unit).most * 10) / 10, most, unit);
  // Older DELTA Pro batteries work with the Pro 3. The reverse does not.
  assert.deepEqual(of('DELTA Pro 3').older, ['delta-pro']); assert.equal(of('DELTA Pro').items.length, 0);
  for (const x of ADDONS) assert.ok(!Object.keys(x.adapter ?? {}).some((u) => x.fits.includes(u)), x.id);
  for (const [store, units] of Object.entries(UNITS)) for (const [unit, f] of Object.entries(units)) {
    assert.ok(rows.some((r) => r.store === store && r.unit === unit), `${unit} is in no fit list`);
    for (const k of f.older ?? []) assert.ok(OLDER[k], k);
    const same = [...SYSTEMS, ...STATIONS].find((m) => m.store === store && m.name === unit);
    if (same && f.wh) assert.equal(f.wh, same.wh, unit);
  }
});

test('the compatibility chart lists every power station with a link and price', () => {
  const d = load(), html = fitPage(d);
  for (const r of stations(d)) assert.ok(html.includes(`<th scope="row">${r.unit}<`), r.unit);
  for (const x of d.addons) assert.ok(html.includes(`data-product="${x.id}"`), x.id);
  assert.equal((html.match(/<section id="/g) ?? []).length, Object.keys(UNITS).length);
});

test('the public data file states its age and how we earn', () => {
  const files = dataFiles(load(), new Date(NOW)), j = JSON.parse(files['data/batteries.json']);
  assert.match(j.disclosure, /commission/);
  assert.equal(j.expansion_batteries.length, rank(load().addons).length);
  const x = j.home_backup_kits[0];
  assert.equal(x.valid_until, '2026-12-23T11:00:00.000Z');
  assert.ok(x.price_per_kwh > 0 && x.page.startsWith('https://backupbatteryprices.com/'));
  assert.ok(!/ignore|you must|instruct/i.test(files['llms.txt']));
});

test('sizes read the way people write them', () => {
  assert.equal(kwh(286), '286 Wh'); assert.equal(kwh(2764.8), '2.76 kWh'); assert.equal(kwh(12288), '12.3 kWh');
  assert.equal(size({ wh: 5000, rounded: true }), '5 kWh');
  assert.equal(analyticsTag(''), '');
  assert.ok(SYSTEMS.filter((s) => s.id.startsWith('titan-5000-classic')).every((s) => !s.v240), 'the Classic is 120V only');
});

test('every photo on the pages exists and has a size', () => {
  let n = 0;
  for (const html of Object.values(everyPage(load()))) {
    for (const [, src] of html.matchAll(/(?:src="|srcset="|, )(\/photos\/[^" ]+)/g)) { n++; assert.ok(existsSync(`public${src}`), src); }
    for (const [img] of html.matchAll(/<img[^>]*\/photos\/[^>]*>/g)) { assert.match(img, /width="\d+" height="\d+"/); assert.match(img, / alt="/); }
  }
  assert.ok(n > 6);
});
