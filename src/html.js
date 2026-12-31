// Page layout and the pieces every page shares.
import { SITE } from './site.js';
import { canOrder } from './data.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const usd = (n) => `$${Number(n).toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})}`;
export const round = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
export const num = (n) => Number(n).toLocaleString('en-US');
export const kwh = (wh) => (wh < 1000 ? `${num(Math.round(wh))} Wh` : `${num(Math.round(wh / (wh < 9950 ? 10 : 100)) / (wh < 9950 ? 100 : 10))} kWh`);
export const size = (x) => (x.rounded ? `${num(x.wh / 1000)} kWh` : kwh(x.wh));
export const full = (x) => `${x.brand} ${x.name}`;
export const list = (a, and = 'and') => (a.length < 3 ? a.join(` ${and} `) : `${a.slice(0, -1).join(', ')}, ${and} ${a.at(-1)}`);
export const month = (d = new Date()) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'America/Los_Angeles' });

export const STOCK = { now: 'Can order', later: 'Ships later', ask: 'Check stock', out: 'Sold out' };

const NAV = [
  ['/expansion-batteries/', 'Add-on batteries'],
  ['/whole-home-battery-backup/', 'Whole-home kits'],
  ['/in-stock/', 'In stock'],
  ['/battery-compatibility/', 'Which battery fits?'],
  ['/lifepo4-batteries/', 'LiFePO4'],
  ['/guides/what-size-battery-backup/', 'Size calculator'],
];

const FOOTER = [
  ['Compare prices', [
    ['/expansion-batteries/', 'Add-on batteries'], ['/whole-home-battery-backup/', 'Whole-home kits'], ['/in-stock/', 'In stock today'],
    ['/ecoflow-extra-battery/', 'EcoFlow extra batteries'], ['/jackery-battery-pack/', 'Jackery battery packs'],
    ['/bluetti-expansion-battery/', 'Bluetti expansion batteries'], ['/goal-zero-tank-battery/', 'Goal Zero Tank batteries'], ['/anker-solix-expansion-battery/', 'Anker SOLIX expansion batteries'],
  ]],
  ['Side by side', [
    ['/compare/delta-pro-ultra-vs-delta-pro-ultra-x/', 'DELTA Pro Ultra vs Ultra X'], ['/compare/delta-pro-ultra-vs-jackery-5000-plus/', 'DELTA Pro Ultra vs Jackery 5000 Plus'],
    ['/compare/titan-5000-vs-delta-pro-ultra/', 'TITAN 5000 vs DELTA Pro Ultra'], ['/compare/titan-5000-vs-plus-vs-classic/', 'TITAN 5000 vs Plus vs Classic'],
    ['/compare/apex-300-vs-delta-pro-3/', 'Apex 300 vs DELTA Pro 3'], ['/compare/b300k-vs-b500k/', 'B300K vs B500K'],
  ]],
  ['Before you buy', [
    ['/battery-compatibility/', 'Which battery fits?'], ['/guides/bundle-or-add-later/', 'Bundle or add later?'], ['/guides/extra-battery-or-second-power-station/', 'Extra battery or second unit?'],
    ['/guides/what-size-battery-backup/', 'Size calculator'], ['/guides/usable-capacity/', 'Usable capacity'], ['/guides/plug-in-vs-installed-home-battery/', 'Plug-in vs installed'],
  ]],
  ['Build your own', [
    ['/lifepo4-batteries/', 'LiFePO4 prices'], ['/lifepo4-batteries/12v-100ah/', '12V 100Ah'], ['/lifepo4-batteries/12v-200ah/', '12V 200Ah and up'],
    ['/lifepo4-batteries/24v/', '24V'], ['/lifepo4-batteries/48v-100ah/', '48V 100Ah'],
  ]],
  ['This site', [['/about/', 'About'], ['/how-we-compare/', 'How we compare'], ['/price-data/', 'Price data'], ['/disclosure/', 'Disclosure'], ['/privacy/', 'Privacy']]],
];

const LOGO = '<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="7" width="23" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="27.5" y="13" width="2.5" height="6" rx="1" fill="currentColor"/><path d="M16 9.5 9.5 17h4.6l-1.1 5.5L19.5 15h-4.6z" fill="var(--charge)"/></svg>';

// Google Analytics, on the live domain only so previews aren't counted. Ad features are off
// everywhere. Where the law asks for consent first (EEA, UK, Switzerland), analytics cookies
// stay off too and Google gets cookieless pings.
const CONSENT_REGIONS = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ');
export function analyticsTag(id = SITE.gaMeasurementId) {
  if (!id) return '';
  if (!/^G-[A-Z0-9]+$/.test(id)) throw new Error(`Not a Google Analytics measurement ID: ${id}`);
  const ads = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  return `<script>
if (location.hostname === '${new URL(SITE.url).hostname}') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('consent', 'default', ${JSON.stringify({ ...ads, analytics_storage: 'granted' })});
  gtag('consent', 'default', ${JSON.stringify({ ...ads, analytics_storage: 'denied', region: CONSENT_REGIONS })});
  gtag('js', new Date());
  gtag('config', '${id}', { allow_google_signals: false, allow_ad_personalization_signals: false });
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=${id}' }));
}
</script>`;
}

const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

// crumbs: [[label, path], ...] without Home. Pages with crumbs get breadcrumb data, and
// article data too unless `plain`.
export function page({ path, title, description, body, crumbs = null, headline = null, noindex = false }) {
  const canonical = SITE.url + path;
  const org = { '@type': 'Organization', name: SITE.name, url: `${SITE.url}/` };
  const graph = path === '/'
    ? [{ '@type': 'WebSite', name: SITE.name, url: `${SITE.url}/`, publisher: org }]
    : crumbs ? [
      { '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumbs].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + p })) },
      ...(headline ? [{ '@type': 'Article', headline, mainEntityOfPage: canonical, image: `${SITE.url}/og.png`, author: org, publisher: org }] : []),
    ] : null;
  const trail = crumbs ? `<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="/">Home</a>${crumbs.map(([name, p], i) => (i === crumbs.length - 1 ? ` › <span aria-current="page">${esc(name)}</span>` : ` › <a href="${p}">${esc(name)}</a>`)).join('')}</nav>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE.url}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e1a33">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
${analyticsTag()}
${graph ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to prices</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/">${LOGO}<span>Backup<b>Battery</b>Prices</span></a>
    <nav aria-label="Main">${NAV.map(([href, label]) => `<a href="${href}"${path.startsWith(href) ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
  </div>
</header>
<p class="disclosure" role="note"><span class="wrap"><b>Disclosure:</b> We may earn a commission when you buy through our store links. It never changes the order of prices.</span></p>
<main id="main">
${trail}
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p><strong>${SITE.name}</strong> ${esc(SITE.tagline)}</p>
    <nav class="footer-nav" aria-label="Footer">${FOOTER.map(([t, links]) => `<div><p>${t}</p><ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div>`).join('')}</nav>
    <p class="fine">We may earn a commission when you buy through links on this site, at no cost to you. <a href="/disclosure/">Affiliate disclosure</a></p>
  </div>
</footer>
<script src="/app.js" defer></script>
</body>
</html>`;
}

export function timeAgo(iso) {
  const d = new Date(iso);
  return `<time datetime="${iso}" data-ago>${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}</time>`;
}
export const newest = (items) => items.map((x) => x.checkedAt).filter(Boolean).sort().at(-1);
export const checked = (items) => (newest(items) ? `<p class="checked">Prices checked ${timeAgo(newest(items))} with each maker.</p>` : '');

// Text, charts and tables with prices in them. The browser removes them if they get too old.
export const live = (items, html) => { const t = newest(items.filter(Boolean)); return t ? `<div data-checked="${t}">${html}</div>` : ''; };

// One cell per kWh, so sizes can be compared at a glance.
const cells = (wh) => `<span class="cells" style="--n:${Math.round(wh / 100) / 10}" aria-hidden="true"></span>`;
const stockChip = (x) => `<span class="stock stock-${x.stock}">${STOCK[x.stock]}</span>`;
export const buyLink = (x, label = `See at ${x.brand}`) => `<a class="btn" href="${esc(x.url)}" target="_blank" rel="sponsored nofollow noopener" data-store="${esc(x.brand)}" data-product="${x.id}">${esc(label)}<span class="sr-only"> (${esc(x.name)}, opens the store)</span></a>`;

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const under = {
  fits: (x) => (x.fits ? `Fits ${list(x.fits)}` : ''),
  power: (x) => [x.watts && `${num(x.watts)} W`, x.v240 !== undefined && (x.v240 ? '120V and 240V' : '120V only'), x.installer && 'electrician install'].filter(Boolean).join(' · '),
  volts: (x) => [x.heat && 'self-heating', x.bluetooth && 'Bluetooth', x.rack && 'rack mount', x.pack && `${usd(x.price / x.pack)} each`].filter(Boolean).join(' · '),
  kind: (x) => ({ addon: 'Add-on battery', system: 'Backup kit', station: 'Power station', diy: 'Bare LiFePO4 battery' })[x.kind],
};

// items must already be ranked. tabs: [[filter, label]] where filter is a tag on the row.
export function offerTable(items, { caption, detail = 'fits', tabs = null, badge = true } = {}) {
  if (!items.length) return '<p class="empty">We have no current prices here. They come back as soon as we can read the stores again.</p>';
  const best = badge ? items.find(canOrder) : null;
  const tags = (x) => [canOrder(x) && 'order', x.stock === 'now' && 'now', slug(x.brand), x.v240 && '240', x.panel && 'panel', x.wh >= 9950 && 'big', x.kind].filter(Boolean).join(' ');
  return `${tabs ? `<div class="tabs" role="group" aria-label="Filter prices">${tabs.map(([f, label], i) => `<button type="button" data-filter="${f}" aria-pressed="${!i}">${label} <span data-count></span></button>`).join('')}</div>` : ''}
<div class="table-wrap"><table class="offers">
${caption ? `<caption>${caption}</caption>` : ''}
<thead><tr><th scope="col">Battery</th><th scope="col">Storage</th><th scope="col">Price</th><th scope="col">Per kWh</th><th scope="col">Stock</th><th scope="col"><span class="sr-only">Store link</span></th></tr></thead>
<tbody>
${items.map((x) => `<tr data-tags="${tags(x)}" data-checked="${x.checkedAt}"${x.stock === 'out' ? ' class="is-out"' : ''}>
<th scope="row" class="c-name">${x === best ? '<span class="badge" data-best>Lowest per kWh you can order</span>' : ''}<b>${esc(full(x))}</b>${under[detail](x) ? `<span class="sub">${esc(under[detail](x))}</span>` : ''}</th>
<td class="c-size"><b>${size(x)}</b>${cells(x.wh)}</td>
<td class="c-price">${usd(x.price)}${x.seen ? `<span class="sub">${esc(x.seen.text)}</span>` : ''}</td>
<td class="c-per"><b>${round(x.perKwh)}</b><span class="unit"> per kWh</span></td>
<td class="c-stock">${stockChip(x)}</td>
<td class="c-go">${buyLink(x)}</td>
</tr>`).join('\n')}
</tbody></table></div>`;
}

export const bestCard = (label, x, note) => (x ? `<div class="pick" data-checked="${x.checkedAt}">
  <p class="pick-label">${label}</p>
  <p class="pick-price"><b>${round(x.perKwh)}</b> per kWh</p>
  <p class="pick-name">${esc(full(x))}</p>
  <p class="pick-note">${usd(x.price)} for ${size(x)}${note ? `. ${note}` : ''}</p>
  ${buyLink(x)}
</div>` : '');

export const bars = (title, rows, note = '', top = 0) => {
  const max = top || Math.max(...rows.map((r) => r.value));
  return `<figure class="bars"><figcaption>${title}</figcaption>
${rows.map((r) => `<div class="bar-row"><p><b>${r.label}</b>${r.sub ? `<span>${r.sub}</span>` : ''}</p><div class="bar-track"><div class="bar${r.muted ? ' bar-muted' : ''}" style="width:${Math.max(2, (r.value / max) * 100).toFixed(1)}%"></div><span class="bar-value">${r.text}</span></div></div>`).join('\n')}
${note ? `<p class="bars-note">${note}</p>` : ''}</figure>`;
};

export const simpleTable = (head, rows, { caption = '', cls = '' } = {}) => `<div class="table-wrap"><table class="simple ${cls}">${caption ? `<caption>${caption}</caption>` : ''}<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

export const faq = (items) => `<section class="faq"><h2>Common questions</h2>${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
export const cards = (links) => `<div class="cards">${links.map(([href, t, d]) => `<a class="card" href="${href}"><b>${t}</b><span>${d}</span></a>`).join('')}</div>`;
export const photoCards = (list) => `<div class="photo-cards">${list.map(([href, img, t, d]) => `<a class="photo-card" href="${href}"><img src="/photos/${img}-640.webp" width="1200" height="800" loading="lazy" alt=""><b>${t}</b><span>${d}</span></a>`).join('')}</div>`;
export const ext = (href, label) => `<a href="${href}" rel="noopener">${label}</a>`;
