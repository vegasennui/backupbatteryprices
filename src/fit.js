// Which battery works with which power station: the chart, the finder and the limits.
import { SITE } from './site.js';
import { UNITS, OLDER, SOURCES } from './catalog.js';
import { page, esc, usd, round, size, full, list, checked, STOCK, cards, ext } from './html.js';

const facts = (x, unit) => UNITS[x.store]?.[unit] ?? {};

// How many of battery x one power station takes, on top of what it comes with. null: not stated.
export const limit = (x, unit) => facts(x, unit).add ?? x.max ?? null;

// The same for a battery's whole fit list: "2", or "1 on the DELTA 2; 2 on the DELTA 2 Max".
export function limits(x) {
  const by = new Map();
  for (const u of x.fits) by.set(limit(x, u), [...(by.get(limit(x, u)) ?? []), u]);
  if (by.size === 1) { const n = [...by.keys()][0]; return n && x.units ? `${n} batteries (${n / x.units} pairs)` : n ?? 'See the store'; }
  return [...by].sort((a, b) => (a[0] ?? 99) - (b[0] ?? 99)).map(([n, units]) => `${n ?? 'See the store'} on the ${esc(list(units))}`).join('<br>');
}

// One row per power station: { store, brand, unit, items: [{ x, need }], add, most, older, note }
export function stations(d) {
  const rows = new Map();
  const row = (store, brand, unit) => {
    const key = `${store} ${unit}`;
    if (!rows.has(key)) rows.set(key, { store, brand, unit, items: [], ...(UNITS[store]?.[unit] ?? {}) });
    return rows.get(key);
  };
  for (const x of d.addons) {
    for (const u of x.fits) row(x.store, x.brand, u).items.push({ x, need: null });
    for (const [u, need] of Object.entries(x.adapter ?? {})) row(x.store, x.brand, u).items.push({ x, need });
  }
  // Power stations whose only batteries are ones the maker has stopped selling.
  for (const [store, units] of Object.entries(UNITS)) for (const u of Object.keys(units)) if (units[u].older) row(store, d.addons.find((x) => x.store === store).brand, u);
  return [...rows.values()].map((r) => {
    const add = r.add ?? (new Set(r.items.map(({ x }) => x.max)).size === 1 ? r.items[0]?.x.max ?? null : null);
    const biggest = Math.max(0, ...r.items.filter(({ x }) => !x.leadAcid).map(({ x }) => x.wh / (x.units ?? 1)));
    // Batteries that plug straight in come first, then smallest to largest.
    const items = [...r.items].sort((a, b) => Boolean(a.need) - Boolean(b.need) || a.x.wh - b.x.wh);
    return { ...r, items, add, most: r.most ?? (r.wh !== undefined && add && biggest ? r.wh + add * biggest : null) };
  });
}

const GROUPS = [
  ['ecoflow', 'EcoFlow extra battery', '/ecoflow-extra-battery/'],
  ['jackery', 'Jackery battery pack', '/jackery-battery-pack/'],
  ['bluetti', 'Bluetti expansion battery', '/bluetti-expansion-battery/'],
  ['anker', 'Anker SOLIX expansion battery', '/anker-solix-expansion-battery/'],
  ['goalzero', 'Goal Zero Tank battery', '/goal-zero-tank-battery/'],
];
const NOTES = {
  ecoflow: `<h3>EcoFlow mix-ups to avoid</h3>
<ul>
<li><b>The DELTA 2 takes one extra battery. The DELTA 2 Max takes two.</b> The same DELTA 2 Max battery fits both.</li>
<li><b>DELTA Pro batteries only work in one direction.</b> EcoFlow says the older DELTA Pro battery works with the DELTA Pro 3, but the DELTA Pro 3 battery does not work with the older DELTA Pro. Update the firmware first.</li>
<li><b>A second battery can need an adapter.</b> The DELTA 3 Max Plus, DELTA 3 Ultra Plus and DELTA 3800 Gen4 have one battery port. Connecting two batteries takes EcoFlow's Extra Battery Expansion Adapter, sold separately.</li>
<li><b>Check before you buy for a DELTA 3 Ultra Plus.</b> EcoFlow's compatibility page lists the DELTA 3 Series and DELTA 2 Max batteries for it, with an adapter. Its expansion adapter page lists only the DELTA 3 Max Plus and DELTA Pro 3 batteries.</li>
<li><b>“Plus” is the expandable version.</b> EcoFlow lists no extra battery for the DELTA 3 Classic, and we found none for the DELTA 3 Max or DELTA 3 Ultra.</li>
</ul>`,
  jackery: `<ul>
<li><b>Version 2 isn't version 1.</b> The Battery Pack 1000 Plus fits the first Explorer 1000 Plus, not the HomePower 1000 Plus v2. The Battery Pack 2000 Plus v2 fits the two v2 HomePower units, and Jackery doesn't list it for the older Explorer 2000 Plus.</li>
<li><b>No battery pack:</b> we found none listed for the HomePower 3000 or Explorer 2000 v2.</li>
</ul>`,
  bluetti: `<ul>
<li><b>The limit covers every battery you connect.</b> Bluetti allows two on the AC200L and AC200MAX, four on the AC300, and six on the AC500, Apex 200 and Apex 300. Mixing sizes doesn't raise the limit.</li>
<li><b>One battery name covers several versions.</b> Bluetti sells the B300K and B500K separately for the Apex, AC200L/AC300 and AC500, with different cables. Order the one that names your unit.</li>
<li><b>Using an AC200L/AC300 version with an AC500</b> takes a P090D to P150D cable, which Bluetti sells separately.</li>
<li><b>No expansion battery:</b> we found none listed for the Elite series.</li>
</ul>`,
  anker: `<ul>
<li><b>Similar numbers don't mean a match.</b> The BP2000 (Gen 2) fits the C2000 Gen 2 but not the F2000.</li>
<li><b>No expansion battery:</b> we found none listed for the C1000 Gen 2 or S2000.</li>
</ul>`,
  goalzero: '',
};

const buy = (x) => `<a href="${esc(x.url)}" target="_blank" rel="sponsored nofollow noopener" data-store="${esc(x.brand)}" data-product="${x.id}">${esc(x.name)}</a>`;
const battery = ({ x, need }) => `<li>${buy(x)} <span class="fit-size">${size(x)}</span>${x.price ? ` <span class="fit-price" data-checked="${x.checkedAt}"><b>${usd(x.price)}</b> <span class="stock stock-${x.stock}">${STOCK[x.stock]}</span></span>` : ''}${need ? `<span class="sub">Needs ${esc(need)}.</span>` : ''}${x.warn ? `<span class="sub">${esc(x.warn)}</span>` : ''}</li>`;
const old = (r) => (r.older ? `<li class="sub">${r.items.length ? 'Also works' : 'Works'}: ${esc(list(r.older.map((k) => OLDER[k])))}. ${r.brand}'s US store no longer sells ${r.older.length > 1 ? 'them' : 'it'} new.</li>` : '');

function chart(rows) {
  const cell = (label, html) => `<td data-label="${label}">${html}</td>`;
  return `<div class="table-wrap"><table class="simple fit-table">
<thead><tr><th scope="col">Power station</th><th scope="col">Batteries that work</th><th scope="col">Most you can add</th><th scope="col">Most storage</th></tr></thead>
<tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.unit)}${r.wh === undefined ? '' : `<span class="sub">${r.wh ? `${size({ wh: r.wh, rounded: r.rounded })} built in` : 'No battery built in'}</span>`}</th>
${cell('Batteries that work', `<ul class="fit-list">${r.items.map(battery).join('')}${old(r)}</ul>`)}
${cell('Most you can add', `${r.add ?? 'See the store'}${r.addNote ? `<span class="sub">${esc(r.addNote)}</span>` : ''}`)}
${cell('Most storage', `${r.most ? size({ wh: r.most, rounded: r.rounded }) : 'Not confirmed'}`)}</tr>`).join('\n')}</tbody></table></div>`;
}

export function fitPage(d) {
  const all = stations(d);
  const groups = GROUPS.map(([store, title, path]) => ({ store, title, path, brand: all.find((r) => r.store === store).brand, rows: all.filter((r) => r.store === store).sort((a, b) => a.unit.localeCompare(b.unit, 'en', { numeric: true })) }));
  const rows = groups.flatMap((g) => g.rows);
  const option = (r) => ({
    brand: r.brand, unit: `${r.brand} ${r.unit}`, add: r.add ?? null, addNote: r.addNote ?? null, most: r.most ? size({ wh: r.most, rounded: r.rounded }) : null, older: r.older ? list(r.older.map((k) => OLDER[k])) : null,
    fits: r.items.map(({ x, need }) => ({ id: x.id, name: full(x), size: size(x), price: x.price && usd(x.price), per: x.perKwh && !x.leadAcid ? round(x.perKwh) : null, stock: x.stock ?? null, checkedAt: x.price ? x.checkedAt : null, need, warn: x.warn ?? null, url: x.url, store: x.brand })),
  });
  const body = `<div class="wrap">
<div class="with-photo"><div><h1>Extra battery compatibility chart for power stations</h1>
<p class="lede">Which extra batteries work with your power station, how many you can add, and what they cost today.</p></div>
<img src="/photos/extra-battery-640.webp" srcset="/photos/extra-battery-640.webp 640w, /photos/extra-battery-1200.webp 1200w" sizes="(max-width: 720px) 94vw, 360px" width="1200" height="800" alt="A power station stacked on an extra battery, joined by a thick cable"></div>
<form class="calc" data-fit data-units="${esc(JSON.stringify(rows.map(option)))}" onsubmit="return false">
  <label class="wide">Your power station
    <select name="unit"><option value="">Choose your model</option>${groups.map((g) => `<optgroup label="${g.brand}">${g.rows.map((r) => `<option value="${rows.indexOf(r)}">${esc(r.unit)}</option>`).join('')}</optgroup>`).join('')}</select>
  </label>
  <div class="calc-out" data-out aria-live="polite"></div>
</form>
<nav class="jump" aria-label="Charts by brand">${groups.map((g) => `<a href="#${g.store}">${g.brand}</a>`).join('')}</nav>
${checked(d.addons)}
${groups.map((g) => `<section id="${g.store}">
<h2>${g.title} compatibility</h2>
${chart(g.rows)}
${NOTES[g.store]}
<p><a href="${g.path}">Compare ${g.title} prices per kWh</a></p>
</section>`).join('\n')}
<section class="faq"><h2>Common questions</h2>
<details><summary>Can I use one brand's battery with another brand's power station?</summary><p>Not as the makers sell them. None of the five brands here lists another brand's power station for its batteries. The plugs, voltages and battery software differ, so stay within one brand.</p></details>
<details><summary>Does the DELTA Pro 3 extra battery work with a DELTA 3 or DELTA 3 Plus?</summary><p>Yes, according to EcoFlow, with the XT150 output cable from its Alternator Charger. It takes either one from 1 kWh to about 5 kWh. That is the limit, because they have a single battery port.</p></details>
<details><summary>Can I add two different batteries to one power station?</summary><p>Sometimes. Bluetti lets you mix the B300K and B500K on the AC200L, AC200MAX, AC500 and Apex 300, up to the usual number of batteries. EcoFlow says a DELTA Pro 3 can run an older DELTA Pro battery and a DELTA Pro 3 battery together, though their charge levels won't match exactly. For other models, ask the maker first.</p></details>
<details><summary>Does an extra battery let me run bigger appliances?</summary><p>Usually not. It adds running time. The watts you can use at once come from the inverter in the power station.</p></details>
</section>
<h2>Next step</h2>
${cards([
    ['/expansion-batteries/', 'All add-on batteries', 'Every brand, cheapest per kWh first'],
    ['/guides/extra-battery-or-second-power-station/', 'Extra battery or second unit?', 'Sometimes a whole power station costs less'],
    ['/guides/bundle-or-add-later/', 'Bundle or add later?', 'What waiting to add a battery costs'],
  ])}
<p class="hint">Fit and limits come from the makers, not from our own tests. EcoFlow's were checked on December 30, 2026 against its ${ext(SOURCES.fitPages, 'DELTA 3 Max Plus')} and ${ext(SOURCES.fitUltra, 'DELTA 3 Ultra Plus')} compatibility pages, its ${ext(SOURCES.fitFaq, 'support answers')} and its ${ext(SOURCES.fitGuide, 'extra battery guide')}. Bluetti's limits come from the ${ext(SOURCES.fitBluetti, 'questions on its B500K page')}, read the same day. Jackery's come from its ${ext(SOURCES.fitJackery, 'help pages')}, also the same day. The other brands' were read on their product pages in December 2026. “Most storage” is our sum: the power station plus the most of its largest battery. Makers change these lists, so check that the store page names your exact model. Spotted a mistake? <a href="mailto:${SITE.email}">Tell us</a>.</p>
</div>`;
  return page({
    path: '/battery-compatibility/', body, crumbs: [['Which battery fits?', '/battery-compatibility/']], headline: 'Extra battery compatibility chart for power stations',
    title: 'Extra Battery Compatibility Chart: EcoFlow, Jackery, Bluetti',
    description: `Which extra battery fits your power station, how many it takes and today's price. ${rows.length} EcoFlow, Jackery, Bluetti, Anker SOLIX and Goal Zero models.`,
  });
}
