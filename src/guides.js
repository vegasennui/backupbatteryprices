// Guides and calculators.
import { SOURCES, TESTED, USABLE, INSTALLED } from './catalog.js';
import { rank, orderable, cheapest, cheapestListed, canOrder } from './data.js';
import { INSTALLED_AVG } from './pages.js';
import { page, esc, usd, round, num, size, kwh, full, offerTable, bars, simpleTable, faq, cards, ext, checked, live, STOCK } from './html.js';

const chip = (x) => `<span class="stock stock-${x.stock}">${STOCK[x.stock]}</span>`;
const out = (x, text) => `<a href="${esc(x.url)}" target="_blank" rel="sponsored nofollow noopener" data-store="${esc(x.brand)}" data-product="${x.id}">${esc(text)}</a>`;

// [name, running watts, hours a day, ticked at the start, needs 240V]. Watts are averages
// while running; fridge and freezer hours count only the time the compressor runs.
export const APPLIANCES = [
  ['Refrigerator', 150, 10, true], ['Chest freezer', 100, 9, false], ['Wi-Fi router and modem', 15, 24, true],
  ['LED lights (6 bulbs)', 54, 5, true], ['Phones and laptops', 60, 4, true], ['TV', 100, 4, false],
  ['Gas furnace blower', 500, 8, false], ['CPAP machine', 40, 8, false], ['Microwave', 1200, 0.5, false], ['Coffee maker', 900, 0.3, false],
  ['Sump pump', 800, 3, false], ['Window air conditioner', 700, 8, false], ['Space heater', 1500, 5, false],
  ['Well pump', 1000, 1, false, true], ['Central air conditioner', 3500, 8, false, true], ['Electric water heater', 4500, 2, false, true],
];

export function sizePage(d) {
  const path = '/guides/what-size-battery-backup/';
  const pool = [...d.systems, ...d.stations].filter((x) => x.perKwh && x.watts).map((x) => ({ id: x.id, n: full(x), wh: x.wh, w: x.watts, v: Boolean(x.v240), p: x.price, s: x.stock, u: x.url, b: x.brand }));
  const body = `<div class="wrap narrow">
<h1>What size battery backup do you need?</h1>
<p class="lede">Tick what you want to keep running. We'll add up the storage and the power, then show the cheapest units that cover both.</p>
<form class="calc sizer" data-sizer data-usable="${USABLE}" data-pool="${esc(JSON.stringify(pool))}" onsubmit="return false">
  <fieldset><legend>Your appliances</legend>
  <div class="app-head" aria-hidden="true"><span></span><span>Watts</span><span>Hours a day</span></div>
  ${APPLIANCES.map(([name, w, h, on, v], i) => `<div class="app-row"><label><input type="checkbox" name="on" value="${i}"${on ? ' checked' : ''}${v ? ' data-v240' : ''}> ${name}${v ? ' <span class="tag">240V</span>' : ''}</label><input type="number" name="w${i}" value="${w}" min="1" max="20000" aria-label="${name}: watts" inputmode="numeric"><input type="number" name="h${i}" value="${h}" min="0" max="24" step="0.1" aria-label="${name}: hours a day" inputmode="decimal"></div>`).join('\n  ')}
  </fieldset>
  <label>How long should it last?
    <select name="days"><option value="0.5">12 hours</option><option value="1" selected>1 day</option><option value="2">2 days</option><option value="3">3 days</option></select>
  </label>
  <div class="calc-out" data-out aria-live="polite"></div>
</form>
${checked(d.systems)}
<p class="hint">The watts and hours are typical starting points we chose. Yours may differ a lot, so change them to match your labels, or measure with a plug-in meter. Motors such as pumps and air conditioners need two to three times their running watts for a moment when they start.</p>
<figure><img src="/photos/kitchen-outage-1200.webp" srcset="/photos/kitchen-outage-640.webp 640w, /photos/kitchen-outage-1200.webp 1200w" sizes="(max-width: 780px) 94vw, 720px" width="1200" height="800" loading="lazy" alt="A kitchen at night during an outage, with a power station on the floor running the fridge and a lamp"><figcaption>Illustration: a fridge and a lamp need far less than a whole house.</figcaption></figure>
<h2>How the math works</h2>
<ol>
<li><b>Energy:</b> watts × hours for each item, added up. A 150 W fridge running 10 hours out of 24 uses 1,500 Wh.</li>
<li><b>Losses:</b> divide by ${USABLE}. In tests, about ${Math.round(USABLE * 100)}% of the rated storage reached the outlets. <a href="/guides/usable-capacity/">See the results</a>.</li>
<li><b>Power:</b> the watts of everything running at the same time. Your unit's continuous output has to be higher.</li>
</ol>
<h2>What different sizes can run</h2>
${simpleTable(['Storage', 'A fridge alone', 'Fridge, Wi-Fi, lights and phones', 'Add a gas furnace'], [1024, 2048, 4096, 6144, 10240, 20480].map((wh) => {
    const days = (perDay) => { const n = (wh * USABLE) / perDay; return n < 1 ? `${Math.round(n * 24)} hours` : `${(Math.round(n * 10) / 10).toString()} days`; };
    return [kwh(wh), days(1500), days(1500 + 360 + 270 + 240), days(1500 + 360 + 270 + 240 + 4000)];
  }))}
<p class="hint">Uses the same typical figures as the calculator, after losses.</p>
<h2>How long do outages last?</h2>
<p>US customers averaged about 11 hours without power in 2024, and roughly 80% of that came from major events such as hurricanes. In a year without major events, the average is about two hours (${ext(SOURCES.outages, 'EIA')}). One day of essentials covers most outages. If storms hit your area hard, plan on solar panels or a generator to recharge instead of buying a week of storage.</p>
${faq([
    ['How much battery do I need to run a refrigerator for 24 hours?', 'About 1.8 kWh of rated storage for a typical fridge that uses 1.5 kWh a day. A 2 kWh power station covers it with a little to spare.'],
    ['Will it run my furnace?', 'A gas or oil furnace needs electricity only for its blower and controls, often 300 to 800 W, so most units of 2 kWh or more can do it. Hardwired furnaces need a transfer switch or an inlet installed by an electrician. Electric furnaces and heat pump backup strips use far more than these units can supply for long.'],
    ['Can I add more storage later?', 'Only if the unit is made to expand. Check the <a href="/battery-compatibility/">compatibility chart</a> before you buy the first one.'],
  ])}
</div>`;
  return [path, page({
    path, body, crumbs: [['Size calculator', path]], headline: 'What size battery backup do you need?',
    title: 'What Size Battery Backup Do I Need? Calculator with Prices',
    description: 'Tick your fridge, furnace, lights and pump to get the kWh and watts you need, then see the cheapest backup batteries that cover it.',
  })];
}

export function usablePage() {
  const path = '/guides/usable-capacity/';
  const rows = TESTED.map(([n, rated, got]) => ({ n, rated, got, share: got / rated })).sort((a, b) => b.share - a.share);
  const body = `<div class="wrap narrow">
<h1>How much of a battery's capacity can you really use?</h1>
<p class="lede">Plan on about ${Math.round(USABLE * 100)}% at the wall outlets. A “4 kWh” power station usually gives you 3.3 to 3.7 kWh.</p>
<p>The number on the box is what the cells hold. Turning that into household power wastes some as heat, and the unit keeps a little back to protect the battery. ${ext(SOURCES.usable, 'OutdoorGearLab')} measured 14 power stations. Here is the share that reached the outlets, worked out from its results:</p>
${bars('Share of rated storage delivered', rows.map((r) => ({ label: r.n, sub: `${num(r.got)} of ${num(r.rated)} Wh`, value: r.share * 100, text: `${Math.round(r.share * 100)}%` })), 'Test results by OutdoorGearLab, read December 19, 2026. Percentages are ours.', 100)}
<h2>What moves the number</h2>
<ul>
<li><b>Small loads waste more.</b> The inverter uses power just by being on. Running only a router overnight can cost as much in overhead as in useful power.</li>
<li><b>USB and 12V ports waste less</b> than the wall outlets, because they skip the inverter.</li>
<li><b>Bigger units did better here.</b> The large DELTA Pro 3 came top, at 93%. Small units under 300 Wh varied the most.</li>
<li><b>Cold reduces it.</b> Keep the unit indoors if you can.</li>
</ul>
<h2>What that does to the price</h2>
<p>Divide the price per kWh by ${USABLE}. At $400 per rated kWh you're paying about ${round(400 / USABLE)} per kWh you can use. Our lists show the rated price because makers publish that number for every model, and the order would hardly change. The <a href="/guides/what-size-battery-backup/">size calculator</a> allows for the losses.</p>
<h2>Lead-acid is different</h2>
<p>LiFePO4 batteries are built to be run nearly empty. Lead-acid batteries, including AGM, last much longer if you stop around half. So a 1,200 Wh lead-acid battery does about the job of a 700 Wh lithium one.</p>
</div>`;
  return [path, page({
    path, body, crumbs: [['Usable capacity', path]], headline: "How much of a battery's capacity can you really use?",
    title: 'Usable Capacity: How Much of a Power Station Can You Use?',
    description: 'Tests of 14 power stations got 75% to 93% of their rated capacity at the outlets. See the results by model and what it does to the price per kWh.',
  })];
}

export function bundlePage(d) {
  const path = '/guides/bundle-or-add-later/';
  const items = d.bundles, top = items[0], open = items.filter((b) => canOrder(b.kit));
  const losing = items.filter((b) => b.saves < 1);
  const body = `<div class="wrap">
<h1>Buy the bundle, or add a battery later?</h1>
${live([top?.kit], top ? `<p class="lede">Of the ${items.length} kits we checked, ${items.filter((b) => b.saves >= 1).length} cost less than the same parts bought one at a time. The biggest saving today is ${round(top.saves)}, on the ${esc(full(top.kit))}.</p>` : '')}
<p>If you already know you'll want more storage, buying it with the power station is usually cheaper. Here is each kit against the price of its parts today.</p>
${checked(items.map((b) => b.kit))}
<div class="table-wrap"><table class="simple math"><thead><tr><th scope="col">Kit</th><th scope="col">Kit price</th><th scope="col">Parts bought separately</th><th scope="col">Kit saves</th><th scope="col">Kit stock</th></tr></thead><tbody>
${items.map((b) => `<tr data-checked="${b.kit.checkedAt}"><th scope="row">${out(b.kit, full(b.kit))}</th><td data-label="Kit price">${usd(b.kit.price)}</td><td data-label="Parts">${usd(b.parts)}<span class="sub">${usd(b.base.price)} + ${b.count > 1 ? `${b.count} × ` : ''}${usd(b.battery.price)}</span></td><td data-label="Kit saves"><b class="${b.saves >= 1 ? 'good' : ''}">${b.saves >= 1 ? round(b.saves) : b.saves <= -1 ? `Costs ${round(-b.saves)} more` : 'Same price'}</b></td><td data-label="Kit stock">${chip(b.kit)}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="hint">“Parts” is today's price of the power station plus today's price of the battery, even if one of them is sold out. ${losing.length ? 'Where the kit costs more, buy the parts separately.' : ''}</p>
<h2>When waiting makes sense</h2>
<ul>
<li><b>You're not sure you need it.</b> Live with the power station through one outage first. Make sure it's a model that can expand: see the <a href="/battery-compatibility/">compatibility chart</a>.</li>
<li><b>The saving is small.</b> Under about $100, keeping your money until you need it is reasonable.</li>
</ul>
<h2>The risk of waiting</h2>
<ul>
<li><b>Batteries get discontinued.</b> Add-ons fit one family of units. When the maker moves on, the matching battery can disappear while your power station still has years left.</li>
<li><b>They sell out first.</b> ${d.addons.filter((x) => x.stock === 'out').length} of the ${d.addons.length} add-on batteries we track are sold out today, and ${open.length} of these ${items.length} kits show as available to order.</li>
</ul>
</div>`;
  return [path, page({
    path, body, crumbs: [['Bundle or add later?', path]], headline: 'Buy the bundle, or add a battery later?',
    title: 'Power Station Bundle vs Adding a Battery Later: The Math',
    description: `${items.length} EcoFlow, Jackery, Bluetti and Goal Zero kits priced against the same parts bought separately.${top ? ` Biggest saving today: ${round(top.saves)}.` : ''}`,
  })];
}

export function secondUnitPage(d) {
  const path = '/guides/extra-battery-or-second-power-station/';
  const stations = rank(d.stations), st = cheapest(d.stations), add = cheapest(d.addons);
  const brands = ['EcoFlow', 'Jackery', 'Bluetti', 'Goal Zero', 'Anker SOLIX'].map((b) => [b, cheapestListed(d.addons.filter((x) => x.brand === b)), cheapestListed(d.stations.filter((x) => x.brand === b))]);
  const gap = st && add ? Math.round((st.perKwh / add.perKwh - 1) * 100) : null;
  const body = `<div class="wrap">
<h1>Extra battery, or a second power station?</h1>
${live([st], st && add ? `<p class="lede">The cheapest add-on battery you can order today costs ${round(add.perKwh)} per kWh. The cheapest complete power station you can order, the ${size(st)} ${esc(full(st))}, costs ${round(st.perKwh)}, ${gap <= 0 ? 'which is no more' : `only ${gap}% more`}, and it comes with its own inverter and outlets.</p>` : '')}
<p>You'd expect the battery to be much cheaper, since it has no electronics to run appliances. Often the gap is small, so price both before you buy.</p>
${live(d.addons, simpleTable(['Brand', 'Cheapest add-on battery', 'Cheapest power station'], brands.map(([b, a, s]) => [b, a ? `${round(a.perKwh)} per kWh<span class="sub">${out(a, a.name)}, ${usd(a.price)}${a.stock === 'ask' ? ', check stock' : ''}</span>` : 'Sold out', s ? `${round(s.perKwh)} per kWh<span class="sub">${out(s, s.name)}, ${usd(s.price)}${s.stock === 'ask' ? ', check stock' : ''}</span>` : 'Sold out'])))}
<p class="hint">Sold-out items are left out. “Check stock” means the maker shares its prices with us but not its stock.</p>
<h2>Which suits you</h2>
<div class="either"><div><h3>Get the extra battery if</h3><ul><li>One big load has to run longer, such as a furnace, a pump or a circuit panel.</li><li>You want to recharge everything from one plug or one set of solar panels.</li><li>You need 240V. Two small 120V units can't add up to it unless the maker sells a kit for that.</li></ul></div>
<div><h3>Get a second unit if</h3><ul><li>You want power in two rooms, or one to take camping.</li><li>You'd like a spare. If one inverter fails during an outage, you still have the other.</li><li>Your power station can't expand, or its battery is sold out.</li></ul></div></div>
<h2>Complete power stations by price per kWh</h2>
${checked(stations)}
${offerTable(stations, { detail: 'power' })}
</div>`;
  return [path, page({
    path, body, crumbs: [['Extra battery or second unit?', path]], headline: 'Extra battery, or a second power station?',
    title: 'Extra Battery or Second Power Station: Which Costs Less?',
    description: `Add-on batteries and complete power stations compared by price per kWh.${add && st ? ` Today: ${round(add.perKwh)} against ${round(st.perKwh)} per kWh.` : ''}`,
  })];
}

export function installedPage(d) {
  const path = '/guides/plug-in-vs-installed-home-battery/';
  const kit = cheapest(d.systems.filter((x) => x.v240 && x.panel && x.wh >= 9950)), v = cheapest(d.systems.filter((x) => x.v240 && x.wh >= 9950));
  const rows = INSTALLED.map(([n, per, wh]) => ({ label: n, sub: `Installed, typically ${wh} kWh`, value: per, text: `$${num(per)}`, muted: true }));
  if (kit) rows.push({ label: esc(full(kit)), sub: 'Equipment only, before an electrician', value: kit.perKwh, text: round(kit.perKwh) });
  if (v && v !== kit) rows.push({ label: esc(full(v)), sub: 'Equipment only, no panel', value: v.perKwh, text: round(v.perKwh) });
  rows.sort((a, b) => b.value - a.value);
  const body = `<div class="wrap narrow">
<h1>Plug-in backup or an installed home battery?</h1>
<p class="lede">An installed home battery averaged ${round(INSTALLED_AVG)} per kWh in the first half of 2026.${v ? ` <span data-checked="${v.checkedAt}">The cheapest 240V kit you can order with 10 kWh or more costs ${round(v.perKwh)} per kWh today, before any electrician.</span>` : ''}</p>
<p>The installed figures come from ${ext(SOURCES.installed, 'EnergySage')}, where installers send quotes to homeowners. Its typical battery cost $15,647 for 13.5 kWh, before incentives. Prices vary a lot by brand: the least expensive ones cost no more than a plug-in kit.</p>
${live(d.systems, bars('Price per kWh of storage', rows, 'Gray bars are average installed prices by brand from EnergySage, first half of 2026. Blue bars are today\'s store prices for equipment alone.'))}
<h2>What you give up, and what you gain</h2>
${simpleTable(['', 'Plug-in kit', 'Installed battery'], [
    ['Who sets it up', 'You, or an electrician if it feeds your panel', 'A licensed installer, with a permit'],
    ['Can you take it with you?', 'Yes', 'No, it stays with the house'],
    ['Cutting your electric bill', 'Some models can, through the maker\'s panel', 'Yes, this is a main reason people buy one'],
    ['Utility and state programs', 'Usually not eligible', 'Often eligible, depending on where you live'],
    ['Federal tax credit', 'Ended', 'Ended'],
  ])}
<h2>The tax credit is gone</h2>
<p>The federal credit that covered 30% of a home battery doesn't apply to anything installed after December 31, 2025. The ${ext(SOURCES.irs, 'IRS')} goes by the date installation is finished, so paying before that date didn't help if the work was done later. Some stores still mention the credit on their product pages. Don't count on it.</p>
<h2>Which one to choose</h2>
<ul>
<li><b>You rent, or may move:</b> plug-in.</li>
<li><b>You want a few circuits through an outage:</b> a kit with a transfer switch or smart panel. Get an electrician's quote before you order.</li>
<li><b>You have rooftop solar, high peak rates or a utility program that pays for storage:</b> get installer quotes too. The extra cost can pay back.</li>
</ul>
${cards([['/whole-home-battery-backup/', 'Whole-home kits', 'Every kit by price per kWh'], ['/guides/what-size-battery-backup/', 'Size calculator', 'How many kWh you need']])}
</div>`;
  return [path, page({
    path, body, crumbs: [['Plug-in vs installed', path]], headline: 'Plug-in backup or an installed home battery?',
    title: 'Plug-In vs Installed Home Battery: Cost per kWh in 2026',
    description: 'What a Powerwall and other installed batteries cost per kWh in 2026, against EcoFlow, Jackery and Bluetti kits you can buy online.',
  })];
}

export const guidePages = (d) => Object.fromEntries([sizePage(d), usablePage(), bundlePage(d), secondUnitPage(d), installedPage(d)]);
