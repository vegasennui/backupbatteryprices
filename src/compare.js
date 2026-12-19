// Side-by-side pages. Specs are from the makers' product pages (December 2026); prices are live.
import { page, usd, round, size, simpleTable, checked, cards, offerTable, buyLink, live, STOCK } from './html.js';
import { rank } from './data.js';

const dash = '—';
const chip = (x) => (x?.stock ? `<span class="stock stock-${x.stock}">${STOCK[x.stock]}</span>` : dash);
const per = (x) => (x?.perKwh ? round(x.perKwh) : dash);

// cols: [short name, main item id, add-on battery id]. rows: [label, value for each column].
// related: item ids for the price table. bottom: [[heading, text], ...].
const PAGES = [
  {
    path: '/compare/delta-pro-ultra-vs-delta-pro-ultra-x/', crumb: 'DELTA Pro Ultra vs Ultra X', h1: 'EcoFlow DELTA Pro Ultra vs DELTA Pro Ultra X',
    title: 'EcoFlow DELTA Pro Ultra vs Ultra X: Price and Power',
    description: 'Both use the same batteries. Compare the price per kWh, output, expansion and smart panels of the DELTA Pro Ultra and Ultra X, with prices checked daily.',
    cols: [['DELTA Pro Ultra', 'delta-pro-ultra', 'delta-pro-ultra-eb'], ['DELTA Pro Ultra X', 'delta-pro-ultra-x', 'delta-pro-ultra-eb']],
    rows: [['Continuous output', '7,200 W', '12,000 W'], ['Voltage', '120V and 240V', '120V and 240V'], ['Grows to', '90 kWh', '180 kWh and 36,000 W'], ['Smart panel', 'Smart Home Panel 2', 'Smart Home Panel 3 or Smart Gateway'], ['Warranty', '5 years', '5 years']],
    lede: (d) => { const a = d.get('delta-pro-ultra-12'), b = d.get('delta-pro-ultra-x'); return a?.price && b?.price ? `With 12 kWh of storage each, the Ultra costs ${usd(a.price)} and the Ultra X costs ${usd(b.price)}. The ${usd(b.price - a.price)} difference buys a bigger inverter: 12,000 W instead of 7,200 W.` : 'The batteries are the same. The inverter is what you choose between.'; },
    bottom: [
      ['Choose the DELTA Pro Ultra if', 'your house runs on gas heat and hot water, and you mainly need a fridge, pump, lights and one mid-size air conditioner. 7,200 W covers that, and you can start with one 6 kWh battery.'],
      ['Choose the Ultra X if', 'you want to run central air, a dryer or an electric range alongside everything else. It starts with two batteries and is built to feed a whole panel.'],
      ['Moving up later', 'EcoFlow lists the same extra battery for both, so batteries you buy now aren\'t wasted. Budget for an electrician in either case if you want a smart panel.'],
    ],
    related: ['delta-pro-ultra', 'delta-pro-ultra-12', 'delta-pro-ultra-panel', 'delta-pro-ultra-x', 'delta-pro-ultra-x-panel', 'delta-pro-ultra-x-24-panel', 'delta-pro-ultra-eb'],
  },
  {
    path: '/compare/delta-pro-ultra-vs-jackery-5000-plus/', crumb: 'DELTA Pro Ultra vs Jackery 5000 Plus', h1: 'EcoFlow DELTA Pro Ultra vs Jackery Explorer 5000 Plus',
    title: 'EcoFlow DELTA Pro Ultra vs Jackery Explorer 5000 Plus',
    description: 'Two 7,200 W, 240V home backup systems compared: price per kWh, the cost of adding storage, expansion limits and warranty.',
    cols: [['DELTA Pro Ultra', 'delta-pro-ultra', 'delta-pro-ultra-eb'], ['Explorer 5000 Plus', 'explorer-5000-plus', 'battery-pack-5000-plus']],
    rows: [['Continuous output', '7,200 W', '7,200 W'], ['Voltage', '120V and 240V', '120V and 240V'], ['Grows to', '90 kWh', '60 kWh, with two units'], ['Solar input', 'See EcoFlow\'s spec sheet', '4,000 W'], ['Weight, main unit', 'Inverter and battery are separate pieces', '134.5 lb'], ['Warranty', '5 years', '5 years, bought from jackery.com']],
    lede: (d) => { const a = d.get('delta-pro-ultra-eb'), b = d.get('battery-pack-5000-plus'); return a?.price && b?.price ? `Same output and voltage. The bigger gap is in adding storage: ${per(a)} per kWh for EcoFlow's battery against ${per(b)} for Jackery's.` : 'Same output and voltage, different cost to expand.'; },
    bottom: [
      ['Choose the DELTA Pro Ultra if', 'you expect to add batteries. Each one is larger (6.1 kWh against 5 kWh), costs less per kWh, and also works with the bigger Ultra X.'],
      ['Choose the Explorer 5000 Plus if', 'you want one wheeled box at a lower starting price. Jackery puts the inverter and 5 kWh of battery in a single case.'],
      ['At about 10 to 12 kWh', 'compare the two-battery kits in the table below, not the main units. Jackery\'s kit stores 10.1 kWh and EcoFlow\'s stores 12.3 kWh, so look at the price per kWh.'],
    ],
    related: ['delta-pro-ultra', 'delta-pro-ultra-12', 'delta-pro-ultra-eb', 'explorer-5000-plus', 'explorer-5000-plus-10', 'explorer-5000-plus-20', 'battery-pack-5000-plus'],
  },
  {
    path: '/compare/titan-5000-vs-delta-pro-ultra/', crumb: 'TITAN 5000 vs DELTA Pro Ultra', h1: 'EcoFlow TITAN 5000 vs DELTA Pro Ultra',
    title: 'EcoFlow TITAN 5000 vs DELTA Pro Ultra: Which Is Cheaper?',
    description: 'EcoFlow\'s two 7,200 W home backup systems side by side: starting price, price per kWh, battery cost and how far each one grows.',
    cols: [['TITAN 5000', 'titan-5000', 'titan-battery'], ['DELTA Pro Ultra', 'delta-pro-ultra', 'delta-pro-ultra-eb']],
    rows: [['Continuous output', '7,200 W', '7,200 W'], ['Voltage', '120V and 240V', '120V and 240V'], ['Grows to', '30 kWh', '90 kWh'], ['Smart panel', 'Smart Home Panel 10', 'Smart Home Panel 2'], ['Solar', 'Needs at least 60 V of panels', 'See EcoFlow\'s spec sheet'], ['Warranty', 'See EcoFlow\'s listing', '5 years']],
    lede: (d) => { const a = d.get('titan-5000'), b = d.get('delta-pro-ultra'), x = d.get('titan-battery'), y = d.get('delta-pro-ultra-eb'); return a?.price && b?.price && x?.price && y?.price ? `The TITAN costs ${usd(b.price - a.price)} less to start, but its batteries cost more: ${per(x)} per kWh against ${per(y)}. The more storage you plan to add, the better the DELTA Pro Ultra looks.` : 'The TITAN is cheaper to start. The DELTA Pro Ultra is cheaper to expand.'; },
    bottom: [
      ['Choose the TITAN 5000 if', '10 kWh or so is enough. It gives you the same 7,200 W and 240V for less money up front.'],
      ['Choose the DELTA Pro Ultra if', 'you may want more than 30 kWh, or you\'d like batteries that also fit the larger Ultra X.'],
      ['Check the ship date', 'The TITAN is new, and EcoFlow has been taking orders ahead of shipping. Don\'t count on it for this month\'s storm until you have a delivery date.'],
    ],
    related: ['titan-5000', 'titan-5000-10', 'titan-5000-10-panel', 'titan-battery', 'delta-pro-ultra', 'delta-pro-ultra-12', 'delta-pro-ultra-panel', 'delta-pro-ultra-eb'],
  },
  {
    path: '/compare/titan-5000-vs-plus-vs-classic/', crumb: 'TITAN 5000 vs Plus vs Classic', h1: 'EcoFlow TITAN 5000 vs Plus vs Classic',
    title: 'EcoFlow TITAN 5000 vs Plus vs Classic: What\'s Different',
    description: 'The three TITAN 5000 versions compared by output, 240V, price and price per kWh. The Classic is cheapest but runs 120V only.',
    cols: [['Classic', 'titan-5000-classic', 'titan-battery'], ['TITAN 5000', 'titan-5000', 'titan-battery'], ['Plus', 'titan-5000-plus', 'titan-battery']],
    rows: [['Continuous output', '4,000 W', '7,200 W', '7,200 to 10,000 W'], ['Voltage', '120V only', '120V and 240V', '120V and 240V'], ['Grows to', '30 kWh', '30 kWh', '30 kWh'], ['Smart panel', 'Smart Home Panel 10 (120V)', 'Smart Home Panel 10 (240V)', 'Smart Home Panel 10 (240V)']],
    lede: (d) => { const c = d.get('titan-5000-classic'), t = d.get('titan-5000'), p = d.get('titan-5000-plus'); return c?.price && t?.price && p?.price ? `All three store 5 kWh and take the same batteries. The Classic costs ${usd(c.price)}, the standard TITAN ${usd(t.price)} and the Plus ${usd(p.price)}. What you pay for is 240V and more watts.` : 'All three store 5 kWh and take the same batteries. The difference is 240V and output.'; },
    bottom: [
      ['Choose the Classic if', 'nothing you need to back up uses 240V. A fridge, gas furnace, lights, internet and outlets are all 120V. It can\'t run central air, a well pump or an electric water heater.'],
      ['Choose the TITAN 5000 if', 'you have a well pump, central air or another 240V load. This is the version most whole-house setups need.'],
      ['Choose the Plus if', 'you need more than 7,200 W at once. Check on EcoFlow\'s page how many batteries it takes to reach the higher output.'],
    ],
    related: ['titan-5000-classic', 'titan-5000-classic-10', 'titan-5000', 'titan-5000-10', 'titan-5000-10-panel', 'titan-5000-plus', 'titan-5000-plus-10', 'titan-battery'],
  },
  {
    path: '/compare/apex-300-vs-delta-pro-3/', crumb: 'Apex 300 vs DELTA Pro 3', h1: 'Bluetti Apex 300 vs EcoFlow DELTA Pro 3',
    title: 'Bluetti Apex 300 vs EcoFlow DELTA Pro 3: Price and 240V',
    description: 'Two single-box power stations with 240V. The Apex 300 can run 120V and 240V at the same time; the DELTA Pro 3 stores more. Prices checked daily.',
    cols: [['Apex 300', 'apex-300', 'b300k-apex'], ['DELTA Pro 3', 'delta-pro-3', 'delta-pro-3-eb']],
    rows: [['Continuous output', '3,840 W', '4,000 W'], ['120V and 240V at once?', 'Yes', 'No, one or the other'], ['Most batteries per unit', '6', '2'], ['Weight', '83.8 lb', 'See EcoFlow\'s spec sheet'], ['Measured at the outlets', 'No test found', '3,790 of 4,096 Wh (93%)'], ['Warranty', '5 years', '5 years']],
    lede: (d) => { const a = d.get('apex-300'), b = d.get('delta-pro-3'); return a?.price && b?.price ? `The Apex 300 costs ${usd(a.price)} for ${size(a)}, and the DELTA Pro 3 costs ${usd(b.price)} for ${size(b)}: ${per(a)} against ${per(b)} per kWh.${a.stock === 'out' && b.stock === 'out' ? ' Both are sold out at their makers\' stores today.' : ''}` : 'Both put 240V in one box. They differ in how they use it.'; },
    bottom: [
      ['Choose the Apex 300 if', 'you\'ll feed a transfer switch with a mix of 120V and 240V circuits. Bluetti says it runs both at the same time. EcoFlow says the DELTA Pro 3 can\'t.'],
      ['Choose the DELTA Pro 3 if', 'you want more storage in one box and mostly run 120V, with 240V now and then. In OutdoorGearLab\'s tests it also delivered more of its rated storage than any of the other 13 units.'],
      ['If both are sold out', 'Bluetti points buyers to the Apex 200, which has a similar size but only 120V on its own. EcoFlow\'s TITAN 5000 has 240V and more output.'],
    ],
    related: ['apex-300', 'apex-300-b300k', 'apex-300-b500k', 'apex-200', 'apex-200-b300k', 'b300k-apex', 'delta-pro-3', 'delta-pro-3-8', 'delta-pro-3-eb', 'titan-5000'],
  },
  {
    path: '/compare/b300k-vs-b500k/', crumb: 'B300K vs B500K', h1: 'Bluetti B300K vs B500K',
    title: 'Bluetti B300K vs B500K: Price per kWh and What Fits',
    description: 'Bluetti\'s two current expansion batteries compared by price per kWh and compatibility with the Apex 300, Apex 200, AC200L, AC300 and AC500.',
    cols: [['B300K', 'b300k-ac', null], ['B500K', 'b500k-ac', null]],
    rows: [['Storage', '2.76 kWh', '5.12 kWh'], ['For the Apex 300 and 200', 'Sold singly', 'Sold in pairs'], ['For the AC200L and AC300', 'Yes, own version', 'Yes, own version'], ['For the AC500', 'Yes, own version', 'Yes, own version']],
    lede: (d) => { const a = d.get('b300k-ac'), b = d.get('b500k-ac'); return a?.perKwh && b?.perKwh ? `The B500K costs ${per(b)} per kWh and the B300K costs ${per(a)}, so the bigger battery is ${Math.abs(Math.round((1 - b.perKwh / a.perKwh) * 100))}% ${b.perKwh < a.perKwh ? 'cheaper' : 'dearer'} for the same storage.` : 'The B500K holds nearly twice as much as the B300K.'; },
    bottom: [
      ['Choose the B300K if', 'you want a smaller step, or you have an Apex and don\'t need two big batteries at once. Two B300Ks hold 5.5 kWh, slightly more than one B500K.'],
      ['Choose the B500K if', 'you need 5 kWh or more. One box takes less floor space than two, and leaves more of your unit\'s battery limit free.'],
      ['Order the right version', 'Bluetti lists each battery separately for the Apex, the AC200L and AC300, and the AC500. The names look the same in search results, so check the compatibility line on the page.'],
    ],
    related: ['b300k-apex', 'b300k-ac', 'b300k-ac500', 'b500k-apex-2', 'b500k-ac', 'b500k-ac500'],
  },
];

export function comparePages(d) {
  return Object.fromEntries(PAGES.map((p) => {
    const main = p.cols.map(([, id]) => d.get(id)), adds = p.cols.map(([, , id]) => (id ? d.get(id) : null));
    const related = p.related.map((id) => d.get(id));
    const now = [
      ['Price today', ...main.map((x) => (x?.price ? usd(x.price) : dash))],
      ...(main.some((x) => x?.kind !== 'addon') ? [['Storage included', ...main.map((x) => size(x))]] : []),
      ['Price per kWh', ...main.map((x) => `<b>${per(x)}</b>`)],
      ...(adds.some(Boolean) && new Set(adds).size > 1 ? [['Adding more storage', ...adds.map((x) => `${per(x)} per kWh<span class="sub">${x?.price ? `${usd(x.price)} for ${size(x)}` : ''}</span>`)]] : []),
      ['Stock', ...main.map(chip)],
    ];
    const body = `<div class="wrap">
<h1>${p.h1}</h1>
${live(related, `<p class="lede">${p.lede(d)}</p>`) || `<p class="lede">${p.lede(d)}</p>`}
${checked(related)}
${live(related, simpleTable(['', ...p.cols.map(([n]) => n)], now, { cls: 'versus' }))}
${simpleTable(['Specs', ...p.cols.map(([n]) => n)], [...p.rows, ['', ...main.map((x) => buyLink(x))]], { cls: 'versus' })}
<h2>Which one to buy</h2>
<dl class="notes">${p.bottom.map(([t, x]) => `<dt>${t}</dt><dd>${x}</dd>`).join('')}</dl>
<h2>Every version and kit, by price per kWh</h2>
${offerTable(rank(related), { detail: related[0].kind === 'addon' ? 'fits' : 'power' })}
<p class="hint">Specs are from the makers' product pages, read in December 2026. We haven't tested either product ourselves.</p>
<h2>More comparisons</h2>
${cards(PAGES.filter((o) => o !== p).slice(0, 5).map((o) => [o.path, o.crumb, o.cols.map(([, id]) => { const x = d.get(id); return x?.perKwh ? `${round(x.perKwh)}` : dash; }).join(' vs ') + ' per kWh']))}
</div>`;
    return [p.path, page({ path: p.path, body, title: p.title, description: p.description, crumbs: [['Whole-home kits', '/whole-home-battery-backup/'], [p.crumb, p.path]], headline: p.h1 })];
  }));
}
