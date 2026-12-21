// Home page, price lists, brand pages, the compatibility chart and the LiFePO4 pages.
import { SITE } from './site.js';
import { SOURCES } from './catalog.js';
import { rank, orderable, cheapest, cheapestListed } from './data.js';
import { page, esc, usd, round, size, full, list, month, offerTable, bestCard, bars, simpleTable, faq, cards, ext, checked, live, STOCK, num } from './html.js';

const at = (x) => `${round(x.perKwh)} per kWh`;
const linkTo = (x) => `<a href="${esc(x.url)}" target="_blank" rel="sponsored nofollow noopener" data-store="${esc(x.brand)}" data-product="${x.id}">${esc(full(x))}</a>`;

// EnergySage's first-half 2026 average: $15,647 for a 13.5 kWh installed battery.
export const INSTALLED_AVG = 15647 / 13.5;

export function homePage(d) {
  const addons = rank(d.addons), systems = rank(d.systems);
  const bigV240 = cheapest(d.systems.filter((x) => x.v240 && x.wh >= 9950));
  const add = cheapest(d.addons), sys = cheapest(d.systems.filter((x) => x.wh >= 4000)), station = cheapest(d.stations), diy = cheapest(d.diy.filter((x) => x.volts > 50));
  const out = addons.filter((x) => x.stock === 'out').length;
  const ladder = [
    diy && { label: 'Bare 48V battery', sub: 'You add the inverter and wiring', value: diy.perKwh, text: round(diy.perKwh) },
    add && { label: 'Add-on battery', sub: 'You need a matching power station', value: add.perKwh, text: round(add.perKwh) },
    station && { label: 'Single power station', sub: 'Plug in and go', value: station.perKwh, text: round(station.perKwh) },
    bigV240 && { label: '10 kWh or more with 240V', sub: 'Inverter and batteries, before any install', value: bigV240.perKwh, text: round(bigV240.perKwh) },
    { label: 'Installed home battery', sub: '2026 average, installation included', value: INSTALLED_AVG, text: round(INSTALLED_AVG), muted: true },
  ].filter(Boolean);
  const body = `
<section class="hero"><div class="wrap">
  <h1>What backup batteries cost per kWh</h1>
  <p class="lede">Add-on batteries and home backup kits from EcoFlow, Jackery, Bluetti, Goal Zero and Anker SOLIX, priced by what matters in an outage: how much power they store. Checked every day.</p>
  <div class="picks">
    ${bestCard('Lowest add-on battery you can order', add, `Fits ${list(add?.fits ?? [])}`)}
    ${bestCard('Lowest kit you can order, 4 kWh and up', sys, sys?.v240 ? '120V and 240V' : '120V only')}
    ${bestCard('Lowest 240V kit you can order, 10 kWh and up', bigV240, bigV240?.stock === 'later' ? 'Ships later' : '')}
  </div>
</div></section>
<div class="wrap">
${checked(d.all)}
<h2>Add-on batteries, cheapest storage first</h2>
<p class="intro">These plug into a power station you already own. ${out ? `${out} of the ${addons.length} we rank are sold out today, so those come last.` : ''}</p>
${offerTable(addons.slice(0, 8))}
<p class="more"><a href="/expansion-batteries/">See all ${addons.length} add-on batteries</a></p>
<h2>Home backup kits</h2>
<p class="intro">Inverter and battery together. The detail line shows whether a kit runs 240V appliances such as well pumps and central air.</p>
${offerTable(systems.slice(0, 8), { detail: 'power' })}
<p class="more"><a href="/whole-home-battery-backup/">See all ${systems.length} home backup kits</a></p>
${live(d.all, bars('What 1 kWh of storage costs today', ladder, `Lowest price you can order in each group. The installed figure is ${ext(SOURCES.installed, "EnergySage's average")} for the first half of 2026.`))}
<h2>Before you buy</h2>
${cards([
    ['/battery-compatibility/', 'Which battery fits?', 'Pick your power station and see what plugs in'],
    ['/guides/what-size-battery-backup/', 'What size do you need?', 'Add up your fridge, furnace and lights'],
    ['/guides/bundle-or-add-later/', 'Bundle or add later?', 'The same parts can cost hundreds less as a kit'],
    ['/guides/extra-battery-or-second-power-station/', 'Extra battery or second unit?', 'Sometimes a whole power station costs less'],
    ['/guides/usable-capacity/', 'How much can you use?', 'Tests got 75% to 93% of the rated storage'],
    ['/guides/plug-in-vs-installed-home-battery/', 'Plug-in or installed?', 'What an electrician-installed battery costs'],
  ])}
</div>`;
  return page({
    path: '/', body,
    title: 'Backup Battery Prices: Cost per kWh Compared Daily',
    description: `Compare EcoFlow, Jackery, Bluetti, Goal Zero and Anker SOLIX expansion batteries and home backup kits by price per kWh.${add ? ` Add-on storage you can order starts at ${at(add)}.` : ''}`,
  });
}

const TABS = {
  addons: [['all', 'All'], ['order', 'Can order'], ['ecoflow', 'EcoFlow'], ['jackery', 'Jackery'], ['bluetti', 'Bluetti'], ['goal-zero', 'Goal Zero'], ['anker-solix', 'Anker SOLIX']],
  systems: [['all', 'All'], ['order', 'Can order'], ['240', '240V'], ['big', '10 kWh and up'], ['panel', 'Panel or switch included'], ['ecoflow', 'EcoFlow'], ['jackery', 'Jackery'], ['bluetti', 'Bluetti'], ['goal-zero', 'Goal Zero'], ['anker-solix', 'Anker SOLIX']],
  stock: [['all', 'All'], ['addon', 'Add-on batteries'], ['system', 'Backup kits'], ['station', 'Power stations'], ['now', 'Ready now']],
  diy: [['all', 'All'], ['order', 'Can order'], ['litime', 'LiTime'], ['redodo', 'Redodo']],
};

export function addonsPage(d) {
  const items = rank(d.addons), best = cheapest(d.addons), second = orderable(d.addons).find((x) => x.brand !== best?.brand);
  const body = `<div class="wrap">
<h1>Expansion batteries compared by price per kWh</h1>
${live(items, `<p class="lede">${best ? `The cheapest add-on storage you can order today is the ${linkTo(best)} at ${at(best)}${second ? `, then the ${linkTo(second)} at ${at(second)}` : ''}.` : 'Every add-on battery we track is sold out today.'}</p>`)}
<p>An expansion battery has no outlets of its own. It plugs into a matching power station and makes it run longer, so check the “Fits” line first. A cheap battery that doesn't fit your unit is no use to you.</p>
${checked(items)}
${offerTable(items, { tabs: TABS.addons })}
<p class="hint">Price per kWh is the price divided by the storage the maker rates it at. You'll get a bit less than that at the outlet: see <a href="/guides/usable-capacity/">usable capacity</a>. Goal Zero's older lead-acid tank isn't ranked here because it shouldn't be run as low as a lithium battery. It's on the <a href="/goal-zero-tank-battery/">Goal Zero page</a>.</p>
<h2>How to choose</h2>
<ul>
<li><b>Start with your power station.</b> Batteries only work with the models the maker lists. Use the <a href="/battery-compatibility/">compatibility chart</a>.</li>
<li><b>Compare a second power station.</b> A complete unit sometimes costs no more per kWh, and gives you a spare inverter. <a href="/guides/extra-battery-or-second-power-station/">Compare both today</a>.</li>
<li><b>Not bought the power station yet?</b> Kits with a battery are often cheaper than buying the battery afterwards. <a href="/guides/bundle-or-add-later/">See the difference</a>.</li>
</ul>
${faq([
    ['Can I use one brand\'s battery with another brand\'s power station?', 'Not as a plug-in add-on. Each maker uses its own connector and the power station has to recognize the battery. All of the batteries here are listed for the same maker\'s units only.'],
    ['Does an extra battery give me more power?', 'Usually not. It adds running time. The watts you can draw at once come from the inverter in the power station, so check that number if you need to start a pump or an air conditioner.'],
    ['Why are so many sold out?', 'We show the stock each maker\'s own store reports. Popular sizes sell out, and some models are being replaced. We keep them at the end of the list, so you can see what a fair price looks like. Anker SOLIX shares its prices with us but not its stock, so its batteries say “Check stock”.'],
    ['How much does an extra battery cost?', best ? `Today they run from ${usd(Math.min(...items.map((x) => x.price)))} to ${usd(Math.max(...items.map((x) => x.price)))}, depending on size. Per kWh, the range is ${round(Math.min(...items.map((x) => x.perKwh)))} to ${round(Math.max(...items.map((x) => x.perKwh)))}.` : 'Prices are being refreshed. Check back soon.'],
  ])}
</div>`;
  return page({
    path: '/expansion-batteries/', body, crumbs: [['Add-on batteries', '/expansion-batteries/']], headline: 'Expansion batteries compared by price per kWh',
    title: `Power Station Expansion Batteries: Price per kWh (${month()})`,
    description: `EcoFlow, Jackery, Bluetti, Goal Zero and Anker add-on batteries ranked by price per kWh, with what each one fits and its stock.${best ? ` From ${at(best)}.` : ''}`,
  });
}

export function systemsPage(d) {
  const items = rank(d.systems), v = cheapest(d.systems.filter((x) => x.v240)), big = cheapest(d.systems.filter((x) => x.v240 && x.wh >= 9950)), panel = cheapest(d.systems.filter((x) => x.panel));
  const body = `<div class="wrap">
<h1>Whole-home battery backup kits compared</h1>
${live(items, `<p class="lede">${big ? `The cheapest kit you can order today with 10 kWh or more and 240V is the ${linkTo(big)}: ${usd(big.price)}, or ${at(big)}.` : 'Compare plug-in and panel-connected backup kits by price per kWh.'}</p>`)}
<p>These kits include the inverter, so they work on their own. Two things decide whether one can run your whole house: 240V output for big appliances, and a transfer switch or smart panel that feeds your home's circuits.</p>
${checked(items)}
${offerTable(items, { detail: 'power', tabs: TABS.systems })}
<p class="hint">Watts are continuous output. “Ships later” means the store's listing mentions a pre-order or a later ship date, so check it before you pay. “Check stock” means the maker shares its prices with us but not its stock.</p>
<h2>What to check before you order</h2>
<ul>
<li><b>240V or not.</b> Central air, well pumps, electric dryers and most electric water heaters need 240V. A 120V kit still covers a fridge, gas furnace, lights, internet and outlets.</li>
<li><b>The cost of connecting it.</b> Kits with a panel or switch still need an electrician, which isn't in these prices.${panel ? ` The cheapest one you can order with a panel or switch included is the ${linkTo(panel)} at ${usd(panel.price)}.` : ''}</li>
<li><b>Output and storage are separate.</b> Watts decide what you can run at once. Kilowatt-hours decide for how long. <a href="/guides/what-size-battery-backup/">Work out both</a>.</li>
<li><b>No federal tax credit any more.</b> The 30% home battery credit ended for installations finished after December 31, 2025, according to the ${ext(SOURCES.irs, 'IRS')}. Some store pages still mention it.</li>
</ul>
<h2>Side by side</h2>
${cards([
    ['/compare/titan-5000-vs-delta-pro-ultra/', 'TITAN 5000 vs DELTA Pro Ultra', 'EcoFlow\'s two 7,200 W systems'],
    ['/compare/titan-5000-vs-plus-vs-classic/', 'TITAN 5000 vs Plus vs Classic', 'Which version you need'],
    ['/compare/delta-pro-ultra-vs-delta-pro-ultra-x/', 'DELTA Pro Ultra vs Ultra X', 'The same batteries, different inverters'],
    ['/compare/delta-pro-ultra-vs-jackery-5000-plus/', 'DELTA Pro Ultra vs Jackery 5000 Plus', 'Cost to reach 10 to 12 kWh'],
    ['/compare/apex-300-vs-delta-pro-3/', 'Apex 300 vs DELTA Pro 3', 'One box with 240V'],
    ['/guides/plug-in-vs-installed-home-battery/', 'Plug-in vs installed battery', 'Against Powerwall and others'],
  ])}
${faq([
    ['How big a battery do I need for my whole house?', `The average US home buys about 900 kWh a month, or 30 kWh a day (${ext(SOURCES.use, 'EIA')}). Most people back up the essentials instead, which takes far less. <a href="/guides/what-size-battery-backup/">Our calculator</a> adds up your own list.`],
    ['Can I plug one of these into a wall outlet to power the house?', 'No. Feeding a house through an outlet can electrocute utility workers and breaks electrical codes. To run house circuits you need a transfer switch, an interlock or a smart panel, put in by an electrician. Otherwise, run extension cords from the unit to each appliance.'],
    ['Is a battery cheaper than a generator?', 'Not to buy, for the same power. A battery is quiet, works indoors and needs no fuel, but when it\'s empty it needs the grid, solar panels or a generator to refill it.'],
  ])}
</div>`;
  return page({
    path: '/whole-home-battery-backup/', body, crumbs: [['Whole-home kits', '/whole-home-battery-backup/']], headline: 'Whole-home battery backup kits compared',
    title: `Whole-Home Battery Backup Prices per kWh (${month()})`,
    description: `Compare ${items.length} home battery backup kits from EcoFlow, Jackery, Bluetti, Goal Zero and Anker SOLIX by price per kWh, output and 240V.${v ? ` 240V kits from ${at(v)}.` : ''}`,
  });
}

export function stockPage(d) {
  const items = orderable([...d.addons, ...d.systems, ...d.stations]), out = rank([...d.addons, ...d.systems, ...d.stations]).filter((x) => x.stock === 'out');
  const now = items.filter((x) => x.stock === 'now').length;
  const body = `<div class="wrap">
<h1>Backup batteries you can order today</h1>
${live(items, `<p class="lede">${items.length} of the ${items.length + out.length} products we track can be ordered right now, and ${now} of those show no later ship date.</p>`)}
<p>Sorted by price per kWh. With a storm on the way, use “Ready now” and check the delivery date in the cart before you pay.</p>
${checked(items)}
${offerTable(items, { detail: 'kind', tabs: TABS.stock })}
<h2>Sold out today</h2>
${out.length ? `<p>Don't wait on these if you need power soon: ${list(out.map((x) => esc(full(x))))}.</p>` : '<p>Nothing we track is sold out today.</p>'}
<p class="hint">Stock is what each maker's own store reports. Amazon, Best Buy, Costco and others may still have a model that shows as sold out here. Anker SOLIX isn't on this page because it shares its prices with us but not its stock: see <a href="/anker-solix-expansion-battery/">its batteries</a> and <a href="/whole-home-battery-backup/">kits</a>.</p>
</div>`;
  return page({
    path: '/in-stock/', body, crumbs: [['In stock', '/in-stock/']], headline: 'Backup batteries you can order today',
    title: 'Backup Batteries in Stock Today, by Price per kWh',
    description: `${items.length} home backup batteries, power stations and expansion batteries you can order today, sorted by price per kWh. Stock checked daily.`,
  });
}

// ---- Brand pages for add-on batteries
const BRANDS = [
  {
    store: 'ecoflow', path: '/ecoflow-extra-battery/', h1: 'EcoFlow extra battery prices and what each one fits', crumb: 'EcoFlow extra batteries', title: 'EcoFlow Extra Battery: Prices, Fit and Cost per kWh',
    intro: 'EcoFlow calls its add-ons Smart Extra Batteries. Each belongs to one family, and the names are close enough to mix up.',
    notes: [
      ['DELTA Pro, DELTA Pro 3 and DELTA Pro Ultra are three different systems.', 'Their batteries aren\'t sold as interchangeable. The DELTA Pro 3 Extra Battery is listed for the DELTA Pro 3 and DELTA 3800 Gen4.'],
      ['The DELTA Pro Ultra and Ultra X share a battery.', 'If you move up from one to the other, your batteries move with you.'],
      ['TITAN batteries only fit TITAN units.', 'A TITAN 5000 starts with 5 kWh and goes up to 30 kWh, which is five extra batteries.'],
      ['DELTA 3 Classic, DELTA 3 Max and DELTA 3 Ultra are not on any fit list.', 'For an expandable unit, look for the “Plus” versions.'],
    ],
    links: [['/compare/delta-pro-ultra-vs-delta-pro-ultra-x/', 'DELTA Pro Ultra vs Ultra X', 'The same batteries, different inverters'], ['/compare/titan-5000-vs-delta-pro-ultra/', 'TITAN 5000 vs DELTA Pro Ultra', 'EcoFlow\'s two 7,200 W systems']],
  },
  {
    store: 'jackery', path: '/jackery-battery-pack/', h1: 'Jackery battery pack prices and what each one fits', crumb: 'Jackery battery packs', title: 'Jackery Battery Pack: Prices, Fit and Cost per kWh',
    intro: 'Jackery sells one Battery Pack for each “Plus” family. The version numbers matter more than you\'d expect.',
    notes: [
      ['“v2” changes what fits.', 'The HomePower 1000 Plus v2 takes the Battery Pack 2000 Plus v2. It does not take the older Battery Pack 1000 Plus, which is for the first Explorer 1000 Plus only.'],
      ['The 2000 Plus v2 pack is bigger than the 1000 Plus v2 itself.', 'Adding one pack to a 1,024 Wh HomePower 1000 Plus v2 triples its storage.'],
      ['Up to five packs per unit.', 'Jackery lists a limit of five packs on the 1000 Plus v2 and 2000 Plus v2. A single 3600 Pro Max goes to 21.5 kWh, which is also five packs.'],
      ['The warranty depends on where you buy.', 'Jackery says the 5-year warranty on the Explorer 5000 Plus applies only when you buy from jackery.com.'],
    ],
    links: [['/compare/delta-pro-ultra-vs-jackery-5000-plus/', 'DELTA Pro Ultra vs Jackery 5000 Plus', 'Cost to reach 10 to 12 kWh'], ['/guides/bundle-or-add-later/', 'Bundle or add later?', 'Jackery kits against separate packs']],
  },
  {
    store: 'bluetti', path: '/bluetti-expansion-battery/', h1: 'Bluetti expansion battery prices and what each one fits', crumb: 'Bluetti expansion batteries', title: 'Bluetti Expansion Battery Prices: B300K, B500K and BC200',
    intro: 'Bluetti sells the same battery in several versions, one for each power station. They aren\'t all interchangeable, so order by your model.',
    notes: [
      ['Pick the version for your unit.', 'There is a B300K for the Apex 300 and 200, another for the AC200L and AC300, and another for the AC500. The B500K is split the same way.'],
      ['The B500K for the Apex is sold in pairs.', 'The single-battery versions are for the AC series. Check that the listing names your model.'],
      ['Up to six batteries per Apex.', 'Bluetti lists up to 18 batteries across three Apex 300 units, or 58 kWh.'],
      ['Older batteries are fading out.', 'The B230, B300, B300S and B210 all showed as sold out when we set up this page in December 2026.'],
    ],
    links: [['/compare/b300k-vs-b500k/', 'B300K vs B500K', 'Which is cheaper per kWh'], ['/compare/apex-300-vs-delta-pro-3/', 'Apex 300 vs DELTA Pro 3', 'One box with 240V']],
  },
  {
    store: 'goalzero', path: '/goal-zero-tank-battery/', h1: 'Goal Zero Tank battery prices and what each one fits', crumb: 'Goal Zero Tank batteries', title: 'Goal Zero Tank Battery: Tank PRO 4000 vs Yeti Tank',
    intro: 'Goal Zero sells two very different Tanks: the lithium Tank PRO 4000 for the current Yeti PRO 4000, and a lead-acid Yeti Tank for older Yetis.',
    notes: [
      ['The Tank PRO 4000 fits one unit.', 'It works with the Yeti PRO 4000, up to four at a time. Goal Zero rates it for 4,000 charge cycles with a 5-year warranty, and it weighs 80 lb.'],
      ['The Yeti Tank is lead-acid.', 'It is cheap for its size, but a lead-acid battery lasts longest when you use only about half of it. Count 1,200 Wh as about 600.'],
      ['The Yeti Tank needs a Link module.', 'That is sold separately, and Goal Zero says the Tank does not work with the Yeti 1000X.'],
    ],
    links: [['/expansion-batteries/', 'All add-on batteries', 'Goal Zero against the other brands'], ['/battery-compatibility/', 'Which battery fits?', 'Every power station we cover']],
  },
  {
    store: 'anker', path: '/anker-solix-expansion-battery/', h1: 'Anker SOLIX expansion battery prices and what each one fits', crumb: 'Anker SOLIX expansion batteries', title: 'Anker SOLIX Expansion Battery: Prices, Fit and Cost per kWh',
    intro: 'Anker SOLIX makes a different battery for each family of power stations. Go by the full model name, because similar numbers don\'t always fit: the BP2000 (Gen 2) works with the C2000 Gen 2 but not the F2000.',
    notes: [
      ['The S5000 takes the BP5000 only.', 'Anker says older batteries such as the BP3800 and BP3000 don\'t work with it. It goes from 5 kWh up to 30 kWh, which is five extra batteries.'],
      ['The BP3800 fits two units.', 'It works with the F3800 and the F3800 Plus, up to six per unit. That makes 26.9 kWh in all.'],
      ['The C2000 Gen 2 takes one BP2000 (Gen 2).', 'That doubles it to 4,096 Wh.'],
      ['An E10 already includes one B6000.', 'One Power Module runs up to five of them, or 30 kWh. Anker rates the E10 at 7,600 W with one battery, and at 10,000 W for up to 90 minutes with two or more.'],
      ['The F3000 has its own battery too.', 'It isn\'t in the price list Anker shares with us, so we don\'t show a price for it.'],
      ['Check stock before you count on a price.', 'Anker shares its prices with us but not its stock.'],
    ],
    links: [['/whole-home-battery-backup/', 'Whole-home kits', 'E10, S5000 and F3800 Plus against the other brands'], ['/guides/bundle-or-add-later/', 'Bundle or add later?', 'Anker SOLIX kits against separate batteries']],
  },
];

export function brandPages(d) {
  return Object.fromEntries(BRANDS.map((b) => {
    const mine = d.addons.filter((x) => x.store === b.store), items = rank(mine), best = cheapest(mine), low = cheapestListed(mine), lead = mine.find((x) => x.leadAcid && x.price);
    const brand = mine[0].brand;
    const body = `<div class="wrap">
<h1>${b.h1}</h1>
${live(items, `<p class="lede">${best ? `The cheapest ${brand} storage you can order today is the ${linkTo(best)}: ${usd(best.price)}, or ${at(best)}.` : low ? `The lowest price per kWh for ${brand} storage today is the ${linkTo(low)}: ${usd(low.price)}, or ${at(low)}. Check that it's in stock before you order.` : `Every ${brand} add-on battery we track is sold out today. The prices below are what they cost when in stock.`}</p>`)}
<p>${b.intro}</p>
${checked(items)}
${offerTable(items)}
${lead ? `<p class="callout">Also sold: ${linkTo(lead)}, ${usd(lead.price)} for ${num(lead.wh)} Wh rated. Counting the half you'd normally use, that is about ${round(lead.price / (lead.wh / 2000))} per usable kWh.</p>` : ''}
<h2>What to know before you order</h2>
<dl class="notes">${b.notes.map(([t, x]) => `<dt>${t}</dt><dd>${x}</dd>`).join('')}</dl>
<h2>Which ${brand} battery fits which unit</h2>
${simpleTable(['Battery', 'Fits', 'Most per unit', 'Stock'], mine.map((x) => [esc(x.name), esc(list(x.fits)), x.max ?? 'See the store', x.stock ? STOCK[x.stock] : '—']))}
<h2>More comparisons</h2>
${cards(b.links)}
</div>`;
    return [b.path, page({
      path: b.path, body, title: b.title, crumbs: [['Add-on batteries', '/expansion-batteries/'], [b.crumb, b.path]], headline: b.h1,
      description: `${brand} add-on battery prices per kWh, checked daily, with the power stations each one fits.${low ? ` From ${at(low)} today.` : ''}`,
    })];
  }));
}

// ---- Compatibility chart and finder
export function fitPage(d) {
  const stations = {};
  for (const x of d.addons) for (const f of x.fits) (stations[`${x.brand} ${f}`] ??= { brand: x.brand, unit: f, items: [] }).items.push(x);
  const rows = Object.values(stations).sort((a, b) => a.brand.localeCompare(b.brand) || a.unit.localeCompare(b.unit, 'en', { numeric: true }));
  const option = (r) => ({ unit: `${r.brand} ${r.unit}`, fits: r.items.map((x) => ({ id: x.id, name: full(x), size: size(x), price: x.price && usd(x.price), per: x.perKwh && !x.leadAcid ? round(x.perKwh) : null, stock: x.stock ? STOCK[x.stock] : 'No current price', max: x.max ?? null, warn: x.warn ?? null, url: x.url, store: x.brand })) });
  const brands = [...new Set(rows.map((r) => r.brand))];
  const none = ['EcoFlow DELTA 3 Classic', 'EcoFlow DELTA 3 Max', 'EcoFlow DELTA 3 Ultra', 'Jackery HomePower 3000', 'Jackery Explorer 2000 v2', 'Bluetti Elite series', 'Anker SOLIX C1000 Gen 2', 'Anker SOLIX S2000'];
  const body = `<div class="wrap">
<h1>Which expansion battery fits your power station?</h1>
<p class="lede">Pick your unit to see the batteries its maker lists for it, with today's price and stock.</p>
<form class="calc" data-fit data-units="${esc(JSON.stringify(rows.map(option)))}" onsubmit="return false">
  <label class="wide">Your power station
    <select name="unit"><option value="">Choose your model</option>${brands.map((b) => `<optgroup label="${b}">${rows.map((r, i) => (r.brand === b ? `<option value="${i}">${esc(r.unit)}</option>` : '')).join('')}</optgroup>`).join('')}</select>
  </label>
  <div class="calc-out" data-out aria-live="polite"></div>
</form>
<h2>The full chart</h2>
${simpleTable(['Power station', 'Batteries that fit', 'Most per unit'], rows.map((r) => [`<b>${esc(r.brand)}</b> ${esc(r.unit)}`, r.items.map((x) => `${esc(x.name)} (${size(x)})${x.warn ? `<span class="sub">${esc(x.warn)}</span>` : ''}`).join('<br>'), [...new Set(r.items.map((x) => x.max ?? 'See the store'))].join('<br>')]), { cls: 'fit-table' })}
<h2>Common mix-ups</h2>
<ul>
<li><b>“Plus” often means expandable.</b> The EcoFlow DELTA 3 Max and the DELTA 3 Max Plus look alike, but only the Plus is on a battery's fit list.</li>
<li><b>Version 2 isn't version 1.</b> Jackery's Battery Pack 1000 Plus fits the first Explorer 1000 Plus, not the HomePower 1000 Plus v2.</li>
<li><b>One battery name can cover several versions.</b> Bluetti sells the B300K in separate versions for the Apex, AC200L/AC300 and AC500.</li>
</ul>
<p>We found no expansion battery listed for ${list(none.map(esc))}.</p>
<p class="hint">From each maker's product pages, read in December 2026. Check the store listing names your exact model before you pay. Spotted a mistake? <a href="mailto:${SITE.email}">Tell us</a>.</p>
</div>`;
  return page({
    path: '/battery-compatibility/', body, crumbs: [['Which battery fits?', '/battery-compatibility/']], headline: 'Which expansion battery fits your power station?',
    title: 'Expansion Battery Compatibility Chart: EcoFlow, Jackery, Bluetti',
    description: `Find the extra battery that fits your power station. Covers ${rows.length} EcoFlow, Jackery, Bluetti, Goal Zero and Anker SOLIX models, with daily prices.`,
  });
}

// ---- Bare LiFePO4 batteries
const DIY_PAGES = [
  {
    path: '/lifepo4-batteries/12v-100ah/', crumb: '12V 100Ah', h1: '12V 100Ah LiFePO4 battery prices', title: '12V 100Ah LiFePO4 Battery Prices Compared per kWh', pick: (x) => x.volts === 12.8 && (x.each ?? x.ah) === 100,
    text: `<p>A 12V 100Ah LiFePO4 battery stores 1.28 kWh (12.8 volts × 100 amp-hours). That's the common size for trolling motors, RVs and small solar setups.</p>
<h2>What the versions mean</h2>
<ul>
<li><b>Group 24 and Group 31</b> are case sizes, borrowed from lead-acid batteries. Measure your tray before you pay extra for one.</li>
<li><b>Low-temperature cutoff</b> stops charging near freezing. Charging a LiFePO4 battery below 32°F can damage it, so you want this in a cold garage or RV.</li>
<li><b>Self-heating</b> warms the cells so they can charge in the cold.</li>
<li><b>Bluetooth</b> shows the charge level on your phone. It doesn't change how the battery performs.</li>
</ul>
<h2>Is a 4-pack worth it?</h2>
<p>The packs of four usually save a little per battery. If you're wiring four together, also price one <a href="/lifepo4-batteries/48v-100ah/">48V 100Ah battery</a>: it holds the same 5.12 kWh with fewer cables and one battery manager instead of four.</p>`,
  },
  {
    path: '/lifepo4-batteries/12v-200ah/', crumb: '12V 200Ah and up', h1: '12V 200Ah to 460Ah LiFePO4 battery prices', title: '12V 200Ah, 300Ah and 460Ah LiFePO4 Battery Prices', pick: (x) => x.volts === 12.8 && !x.pack && x.ah >= 200,
    text: `<p>Bigger 12V batteries store from 2.6 kWh (200Ah) to 5.9 kWh (460Ah). Price per kWh often drops as they get larger.</p>
<h2>Before you go this big at 12V</h2>
<ul>
<li><b>Current is the limit.</b> A 2,000 W load pulls more than 150 amps at 12V, which needs short, very thick cable. At 24V the current is half that.</li>
<li><b>Check the maximum discharge rate.</b> Some large batteries are limited to 100 amps, or about 1,280 W, no matter how many amp-hours they hold.</li>
<li><b>Weight.</b> One very large battery is hard to move on your own. Two smaller ones are easier to place.</li>
</ul>
<p>If you're building a new system over about 2,000 W, compare <a href="/lifepo4-batteries/24v/">24V</a> and <a href="/lifepo4-batteries/48v-100ah/">48V</a> batteries too.</p>`,
  },
  {
    path: '/lifepo4-batteries/24v/', crumb: '24V', h1: '24V LiFePO4 battery prices', title: '24V LiFePO4 Battery Prices: 100Ah, 200Ah and 230Ah', pick: (x) => x.volts === 25.6,
    text: `<p>A 24V 100Ah LiFePO4 battery stores 2.56 kWh, twice as much as a 12V battery with the same amp-hours. That's why amp-hours alone can't tell you which is the better deal.</p>
<h2>Why 24V</h2>
<ul>
<li>It carries the same power at half the current of 12V, so cables can be thinner and lose less.</li>
<li>It suits inverters of about 2,000 to 4,000 W.</li>
<li>Your inverter and solar charge controller both need to be rated for 24V. Running 12V devices takes a converter.</li>
</ul>`,
  },
  {
    path: '/lifepo4-batteries/48v-100ah/', crumb: '48V 100Ah', h1: '48V 100Ah LiFePO4 battery prices', title: '48V 100Ah LiFePO4 Battery Prices: Server Rack and More', pick: (x) => x.volts > 50,
    text: `<p>A “48V” LiFePO4 battery is really 51.2 volts, so 100Ah stores 5.12 kWh. This is the standard building block for home storage, and usually the cheapest way to buy it.</p>
<h2>What else a home system needs</h2>
<p>A bare battery doesn't power a house. You also need an inverter, fuses or breakers, cable, a transfer switch and, in most places, a permit and an electrician. Allow for those before comparing it with a <a href="/whole-home-battery-backup/">ready-made backup kit</a>.</p>
<h2>Rack, case or golf cart?</h2>
<ul>
<li><b>Server rack</b> batteries slide into a cabinet and are made to run side by side. Many 48V home inverters can talk to them.</li>
<li><b>Case-style</b> batteries cost less and sit on a shelf. Check that they can communicate with your inverter if it needs that.</li>
<li><b>Ask about certification.</b> Inspectors often want a UL 1973 or UL 9540 listing for batteries in a home. Confirm it with the seller before you buy.</li>
</ul>`,
  },
];

export function diyPages(d) {
  const out = {};
  const all = rank(d.diy), hub = '/lifepo4-batteries/';
  const byVolt = DIY_PAGES.map((p) => ({ ...p, best: cheapest(d.diy.filter(p.pick)) }));
  out[hub] = page({
    path: hub, crumbs: [['LiFePO4 batteries', hub]], headline: 'LiFePO4 battery prices per kWh',
    title: `LiFePO4 Battery Prices per kWh: 12V, 24V and 48V (${month()})`,
    description: `LiTime and Redodo LiFePO4 batteries ranked by price per kWh, from 12V 100Ah to 48V 100Ah.${all[0] ? ` From ${at(all[0])} today.` : ''}`,
    body: `<div class="wrap">
<h1>LiFePO4 battery prices per kWh</h1>
${live(all, all[0] ? `<p class="lede">The cheapest LiFePO4 storage you can order today is the ${linkTo(all[0])} at ${at(all[0])}.</p>` : '')}
<p>These are bare batteries for people building their own solar, RV or backup system. They cost about half as much per kWh as a battery for a power station, because you supply the inverter, charger and wiring.</p>
${live(d.diy, simpleTable(['Type', 'Cheapest today', 'Price', 'Per kWh'], byVolt.map((p) => [`<a href="${p.path}">${p.crumb}</a>`, p.best ? esc(full(p.best)) : '—', p.best ? usd(p.best.price) : '—', p.best ? round(p.best.perKwh) : '—'])))}
${checked(all)}
${offerTable(all, { detail: 'volts', tabs: TABS.diy })}
<h2>How to compare them</h2>
<p>Ignore amp-hours until you've matched the voltage. Multiply volts by amp-hours to get watt-hours: 12.8 V × 200 Ah and 25.6 V × 100 Ah are both 2,560 Wh. Then divide the price by that. That's the “per kWh” column above.</p>
<p class="hint">We compare two brands whose stores let us read their prices. Others are worth a look too. A low price per kWh says nothing about build quality, and we don't test batteries.</p>
</div>`,
  });
  for (const p of byVolt) {
    const items = rank(d.diy.filter(p.pick));
    out[p.path] = page({
      path: p.path, title: p.title, crumbs: [['LiFePO4 batteries', hub], [p.crumb, p.path]], headline: p.h1,
      description: `${p.h1}, ranked by price per kWh and checked daily.${p.best ? ` Lowest today: ${full(p.best)} at ${usd(p.best.price)}.` : ''}`,
      body: `<div class="wrap">
<h1>${p.h1}</h1>
${live(items, p.best ? `<p class="lede">Cheapest today: the ${linkTo(p.best)} at ${usd(p.best.price)}, or ${at(p.best)}.</p>` : '')}
${checked(items)}
${offerTable(items, { detail: 'volts' })}
${p.text}
<h2>Other sizes</h2>
${cards(byVolt.filter((o) => o !== p).map((o) => [o.path, o.crumb, o.best ? `From ${round(o.best.perKwh)} per kWh` : 'See prices']))}
</div>`,
    });
  }
  return out;
}
