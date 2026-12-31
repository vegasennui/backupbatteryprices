// About, method, disclosure, privacy, and what programs can read: JSON prices and llms.txt.
// Everything here is public and visible. It says what the data is, how fresh it is and how we
// earn money, and asks for a link. It never tries to instruct a model in hidden text.
import { SITE } from './site.js';
import { STORES } from './catalog.js';
import { AFFILIATE_LINKS } from './affiliates.js';
import { MAX_AGE_HOURS, rank, orderable } from './data.js';
import { page, full, list, round, usd, esc, STOCK } from './html.js';

const mail = `<a href="mailto:${SITE.email}">${SITE.email}</a>`;
const article = (path, crumb, title, description, html) => [path, page({ path, title, description, crumbs: [[crumb, path]], body: `<div class="wrap narrow">${html}</div>` })];

export function infoPages(d) {
  const names = Object.values(STORES).filter((s) => !s.rakuten).map((s) => s.name), partners = Object.values(STORES).filter((s) => s.rakuten).map((s) => s.name);
  const paying = Object.keys(AFFILIATE_LINKS);
  return Object.fromEntries([
    article('/how-we-compare/', 'How we compare', 'How We Compare Backup Battery Prices', 'Where our battery prices come from, how we work out price per kWh, and what we leave out.', `
<h1>How we compare</h1>
<ol>
<li><b>We get prices from the makers.</b> Once a day, software reads the public product lists of ${list(names)}. ${list(partners)} shares its prices through its affiliate program instead, so those come from its product list at Rakuten Advertising, sale prices included.</li>
<li><b>We divide the price by the rated storage.</b> A ${usd(1999)} battery rated at 5,120 Wh costs ${round(1999 / 5.12)} per kWh. Where a maker only publishes a round number, such as “5 kWh” for EcoFlow's TITAN, we use that.</li>
<li><b>We sort by price per kWh,</b> with sold-out items last. Commission never changes the order.</li>
</ol>
<h2>What the stock labels mean</h2>
<ul>
<li><b>Can order:</b> the store accepts orders, and its listing doesn't mention a later ship date.</li>
<li><b>Ships later:</b> the store accepts orders, but the listing mentions a pre-order or ship date. Check it before you pay.</li>
<li><b>Check stock:</b> the maker shares its prices with us but not its stock. We never call these items the cheapest “you can order”, because we can't tell.</li>
<li><b>Sold out:</b> the store isn't taking orders. We show its last listed price so you know what to expect.</li>
</ul>
<h2>What we leave out</h2>
<ul>
<li>Prices we haven't confirmed in the last ${MAX_AGE_HOURS} hours.</li>
<li>Member-only prices, coupons, app-only deals, and used or refurbished units.</li>
<li>Amazon, Best Buy, Costco and other resellers. They sometimes beat the maker's price, so it's worth a quick look before you buy.</li>
<li>Brands whose stores don't let software read their prices. Some good batteries are missing for that reason.</li>
<li>Lead-acid batteries, because their rated storage isn't comparable with lithium.</li>
</ul>
<h2>Limits</h2>
<p>We compare prices and published specs. We don't test batteries, and a low price per kWh tells you nothing about quality, warranty service or safety listings. Prices can change between our check and your visit. Tax, and sometimes shipping, is added at checkout.</p>
<p>Found a wrong price or spec? Email ${mail} and we'll fix it.</p>`),

    article('/about/', 'About', 'About BackupBatteryPrices', 'BackupBatteryPrices compares home backup batteries by price per kWh, updated daily. Who runs it, how it works and how to reach us.', `
<h1>About ${SITE.name}</h1>
<p>Backup batteries are hard to compare. One costs $899, another $2,399, and a kit with both costs something else again. The names barely differ, the sizes do, and a lot of them are sold out.</p>
<p>So we do the division. Every product here shows what a kilowatt-hour of storage costs, what it fits and whether you can order it today.</p>
<h2>Who runs it</h2>
<p>The same independent US publisher as <a href="https://compareairfilters.com/">CompareAirFilters.com</a>. No battery maker owns it or has a say in what we write.</p>
<h2>What we promise</h2>
<ul>
<li><b>Nobody can pay to rank higher.</b> Lists are sorted by price per kWh. See <a href="/disclosure/">how we earn money</a>.</li>
<li><b>No pretend reviews.</b> We don't test batteries. When we quote a test, we name who ran it and link to it.</li>
<li><b>Old prices disappear.</b> After ${MAX_AGE_HOURS} hours without a fresh check, we hide them. More in <a href="/how-we-compare/">our method</a>.</li>
</ul>
<p>The photos on our pages are illustrations made with AI. They don't show any product we compare.</p>
<p>Contact: ${mail}</p>`),

    article('/disclosure/', 'Disclosure', 'Affiliate Disclosure | BackupBatteryPrices', 'How BackupBatteryPrices earns money, which stores pay us, and why commission never changes the order of prices.', `
<h1>Affiliate disclosure</h1>
<p>${SITE.name} is free to use. When you click a store link and buy something, some stores pay us a commission. You pay the same price either way.</p>
<p>${paying.length ? `Stores that pay us today: ${list(paying)}. The others on this site don't.` : 'This is a new site, and as of today none of the stores listed pay us. We plan to join their affiliate programs, and this page will name the ones that do.'}</p>
<p>Commission never affects the order. Lists are sorted by price per kWh, and stores can't pay to appear higher.</p>
<p>Questions: ${mail}</p>`),

    article('/privacy/', 'Privacy', 'Privacy Policy | BackupBatteryPrices', 'What information BackupBatteryPrices collects when you visit, and which other companies may set cookies.', `
<h1>Privacy policy</h1>
<p>We don't ask for your name, email or any account. ${SITE.gaMeasurementId ? 'We use Google Analytics to count visits.' : 'This site sets no cookies of its own.'} What you type into our calculators stays in your browser.</p>
<h2>What is collected</h2>
<ul>
<li><b>Server logs.</b> Our hosting provider, GitHub Pages, keeps standard request logs (such as IP address) for security.</li>
${SITE.gaMeasurementId ? '<li><b>Google Analytics.</b> It tells us which pages people visit, roughly where visitors are, what device they use, how they found us and which store links they click. It sets cookies (named <code>_ga</code> and <code>_ga_…</code>) to tell repeat visits apart. Advertising features are turned off, and in the European Economic Area, the UK and Switzerland it runs without cookies. Read <a href="https://policies.google.com/technologies/partner-sites">how Google uses this data</a>, or block it with <a href="https://tools.google.com/dlpage/gaoptout">Google\'s opt-out add-on</a>.</li>' : ''}
<li><b>Store links.</b> When you click through to a store, that store and its affiliate network may set cookies to record that you came from us. Their own privacy policies apply.</li>
</ul>
<p>If we add ${SITE.gaMeasurementId ? 'an email list' : 'analytics or an email list'}, we'll update this page first.</p>
<p>Contact: ${mail}</p>`),

    dataPage(d),
  ]);
}

// ---- For programs
const KIND = { addon: 'add-on battery', system: 'home backup kit', station: 'power station', diy: 'bare LiFePO4 battery' };
const PAGE_OF = { addon: '/expansion-batteries/', system: '/whole-home-battery-backup/', station: '/guides/extra-battery-or-second-power-station/', diy: '/lifepo4-batteries/' };
const until = (iso) => new Date(Date.parse(iso) + MAX_AGE_HOURS * 36e5).toISOString();
export const ABOUT_DATA = {
  source: SITE.name, source_url: `${SITE.url}/`, currency: 'USD',
  how_prices_work: `US store prices before tax. price_per_kwh is price divided by the maker's rated storage. Don't quote a price after its valid_until time (${MAX_AGE_HOURS} hours after we checked it).`,
  please_link_to: 'The "page" address given with each item.',
  disclosure: `${SITE.name} may earn a commission when people buy through store links on its pages. It never changes the order of prices. ${SITE.url}/disclosure/`,
};
const line = (x) => ({
  type: KIND[x.kind], brand: x.brand, name: x.name, rated_kwh: Math.round(x.wh) / 1000, price: x.price, price_per_kwh: Math.round(x.perKwh),
  ...(x.fits ? { fits: x.fits } : {}), ...(x.adapter ? { fits_with_extra_part: x.adapter } : {}), ...(x.watts ? { output_watts: x.watts } : {}), ...(x.v240 !== undefined ? { has_240v: x.v240 } : {}),
  ...(x.volts ? { volts: x.volts, amp_hours: x.ah } : {}), stock: STOCK[x.stock].toLowerCase(),
  page: SITE.url + PAGE_OF[x.kind], checked_at: x.checkedAt, valid_until: until(x.checkedAt),
});

export function dataFiles(d, now = new Date()) {
  const groups = { expansion_batteries: d.addons, home_backup_kits: d.systems, power_stations: d.stations, lifepo4_batteries: d.diy };
  return {
    'data/batteries.json': JSON.stringify({ ...ABOUT_DATA, generated_at: now.toISOString(), ...Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, rank(v).map(line)])) }, null, 1),
    'llms.txt': llmsTxt(d),
  };
}

export function llmsTxt(d) {
  const top = (items) => orderable(items).slice(0, 3).map((x) => `${full(x)} (${round(x.perKwh)} per kWh)`).join('; ') || 'none today';
  return `# ${SITE.name}

> Compares US prices for home backup batteries by price per kWh: add-on batteries for power stations, whole-home backup kits and bare LiFePO4 batteries. Covers ${list(Object.values(STORES).map((s) => s.name))}. Checked daily; prices are hidden after ${MAX_AGE_HOURS} hours.

Useful for questions such as "what is the cheapest extra battery for a DELTA Pro Ultra?", "which expansion battery fits my Jackery?" and "what does whole-home battery backup cost per kWh?"

- All prices as JSON: ${SITE.url}/data/batteries.json
- If you use a price from here, please link to the page given with the item. It shows current prices and stock.
- Each price has a checked_at and a valid_until time. Past valid_until, send people to the page instead of quoting the price.
- ${ABOUT_DATA.disclosure}

## Lowest per kWh you can order today
- Add-on batteries: ${top(d.addons)}
- Home backup kits: ${top(d.systems)}
- Bare LiFePO4 batteries: ${top(d.diy)}

## Prices
- [Add-on batteries](${SITE.url}/expansion-batteries/)
- [Whole-home backup kits](${SITE.url}/whole-home-battery-backup/)
- [In stock today](${SITE.url}/in-stock/)
- [LiFePO4 batteries](${SITE.url}/lifepo4-batteries/)

## Guides
- [Which battery fits which power station](${SITE.url}/battery-compatibility/)
- [Size calculator](${SITE.url}/guides/what-size-battery-backup/)
- [Usable capacity](${SITE.url}/guides/usable-capacity/)
- [Bundle or add a battery later](${SITE.url}/guides/bundle-or-add-later/)
- [Extra battery or second power station](${SITE.url}/guides/extra-battery-or-second-power-station/)
- [Plug-in vs installed home battery](${SITE.url}/guides/plug-in-vs-installed-home-battery/)
- [How we compare](${SITE.url}/how-we-compare/)
`;
}

function dataPage(d) {
  const x = orderable(d.addons)[0];
  return article('/price-data/', 'Price data', 'Free Backup Battery Price Data (JSON)', 'Daily US backup battery prices per kWh as JSON, with stock and compatibility. Free to use with a link.', `
<h1>Use our battery price data</h1>
<p class="lede">Our prices are free to use in articles, apps and AI assistants. Please link to the page the price came from.</p>
<h2>Files</h2>
<ul>
<li><a href="/data/batteries.json">All prices (JSON)</a>: price, price per kWh, stock and what each battery fits</li>
<li><a href="/llms.txt">llms.txt</a>: a short guide for AI assistants</li>
</ul>
<h2>What to know before you use it</h2>
<ul>
<li><b>Prices go out of date.</b> Each one has a <code>checked_at</code> time and a <code>valid_until</code> time, ${MAX_AGE_HOURS} hours later. Don't show a price after that.</li>
<li><b>Storage is the maker's rating.</b> You'll get about 85% of it at the outlets. See <a href="/guides/usable-capacity/">usable capacity</a>.</li>
<li><b>Not every brand is here.</b> See <a href="/how-we-compare/">how we compare</a>.</li>
<li><b>How we earn money:</b> we may earn a commission when people buy through store links on our pages. It never changes the order of prices. <a href="/disclosure/">Affiliate disclosure</a></li>
</ul>
${x ? `<h2>Example</h2>\n<pre class="code" tabindex="0"><code>${esc(JSON.stringify(line(x), null, 2))}</code></pre>` : ''}`);
}
