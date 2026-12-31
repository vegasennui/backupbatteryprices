// What we track. Prices are never written here: src/collect.js reads them daily.
//
// Each item is found in its store's public product list by handle, then by SKU. Stores with a
// `rakuten` number share their prices through Rakuten Advertising instead (src/rakuten.js).
//   wh       storage as the maker rates it, in watt-hours
//   watts    continuous AC output; v240: one box puts out 120V and 240V
//   fits     for add-on batteries: the power stations the maker says it works with
//   adapter  power stations it also works with, and the extra part each one needs
//   rounded  the maker only publishes a rounded size
// Specs were read on the makers' own product pages on December 19, 2026.

export const STORES = {
  ecoflow: { name: 'EcoFlow', host: 'us.ecoflow.com', pages: 2 },
  jackery: { name: 'Jackery', host: 'www.jackery.com', pages: 1 },
  bluetti: { name: 'Bluetti', host: 'www.bluettipower.com', pages: 2 },
  goalzero: { name: 'Goal Zero', host: 'goalzero.com', pages: 2 },
  litime: { name: 'LiTime', host: 'www.litime.com', pages: 2 },
  redodo: { name: 'Redodo', host: 'www.redodopower.com', pages: 1 },
  anker: { name: 'Anker SOLIX', host: 'www.ankersolix.com', rakuten: 53552 },
};

const add = (store, id, name, wh, handle, sku, fits, more = {}) => ({ kind: 'addon', store, id, name, wh, handle, sku, fits, ...more });
const sys = (store, id, name, wh, watts, v240, handle, sku, more = {}) => ({ kind: 'system', store, id, name, wh, watts, v240, handle, sku, ...more });
const one = (store, id, name, wh, watts, handle, sku, more = {}) => ({ kind: 'station', store, id, name, wh, watts, handle, sku, ...more });
const diy = (store, id, name, volts, ah, handle, sku, more = {}) => ({ kind: 'diy', store, id, name, volts, ah, wh: Math.round(volts * ah), handle, sku, ...more });

// ---- Add-on (expansion) batteries: no inverter, they plug into a power station.
const SMART = "EcoFlow's Smart Generator Adapter, sold separately";
const XT150 = "the XT150 output cable from EcoFlow's Alternator Charger";
export const ADDONS = [
  add('ecoflow', 'river-3-plus-eb300', 'RIVER 3 Plus Extra Battery 300', 286, 'river-3-plus-smart-extra-battery', 'EFEB300', ['RIVER 3 Plus'], { max: 1 }),
  add('ecoflow', 'river-3-plus-eb600', 'RIVER 3 Plus Extra Battery 600', 572, 'river-3-plus-smart-extra-battery', 'EFEB600', ['RIVER 3 Plus'], { max: 1 }),
  add('ecoflow', 'delta-3-eb', 'DELTA 3 Series Extra Battery', 1024, 'delta-3-series-smart-extra-battery', 'EFDELTA3P-EB', ['DELTA 3', 'DELTA 3 Plus'], { adapter: { 'DELTA 3 Max Plus': SMART, 'DELTA 3 Ultra Plus': SMART } }),
  add('ecoflow', 'delta-3-max-plus-eb', 'DELTA 3 Max Plus Extra Battery', 2048, 'delta-3-max-plus-smart-extra-battery', 'EFD3MP-EB', ['DELTA 3 Max Plus', 'DELTA 3 Ultra Plus', 'DELTA 3800 Gen4']),
  add('ecoflow', 'delta-2-max-eb', 'DELTA 2 Max Extra Battery', 2048, 'delta-2-max-smart-extra-battery', 'EFDELTA2MaxEB', ['DELTA 2 Max', 'DELTA 2', 'DELTA Max', 'DELTA 3', 'DELTA 3 Plus'], { adapter: { 'DELTA 3 Max Plus': SMART, 'DELTA 3 Ultra Plus': SMART } }),
  add('ecoflow', 'delta-pro-3-eb', 'DELTA Pro 3 Extra Battery', 4096, 'delta-pro-3-extra-battery', 'EFDELTAPRO3EB', ['DELTA Pro 3', 'DELTA 3800 Gen4', 'DELTA 3 Max Plus', 'DELTA 3 Ultra Plus'], { adapter: { 'DELTA 3': XT150, 'DELTA 3 Plus': XT150 } }),
  add('ecoflow', 'delta-pro-ultra-eb', 'DELTA Pro Ultra Series Extra Battery', 6144, 'delta-pro-ultra-x-smart-extra-battery', 'EFDELTAPROUXEB', ['DELTA Pro Ultra', 'DELTA Pro Ultra X']),
  add('ecoflow', 'titan-battery', 'TITAN Battery 5kWh', 5000, 'titan-extra-battery', 'EFTITANEB5kWh-US', ['TITAN 5000', 'TITAN 5000 Plus', 'TITAN 5000 Classic'], { rounded: true, max: 5 }),
  add('jackery', 'battery-pack-1000-plus', 'Battery Pack 1000 Plus', 1264, 'jackery-battery-pack-1000-plus', '21-0008-000001', ['Explorer 1000 Plus'], { warn: 'Does not fit the HomePower 1000 Plus v2.' }),
  add('jackery', 'battery-pack-2000-plus-v2', 'Battery Pack 2000 Plus v2', 2048, 'jackery-battery-pack-homepower-2000-plus-v2', '21-0008-000050', ['HomePower 2000 Plus v2', 'HomePower 1000 Plus v2'], { max: 5 }),
  add('jackery', 'battery-pack-3600-plus', 'Battery Pack 3600 Plus', 3584, 'jackery-battery-pack-3600', '21-0008-000034', ['HomePower 3600 Plus', 'HomePower 3600 Pro Max'], { max: 5 }),
  add('jackery', 'battery-pack-5000-plus', 'Battery Pack 5000 Plus', 5040, 'jackery-battery-pack-5000-plus', '21-0008-000024', ['Explorer 5000 Plus'], { max: 5 }),
  add('bluetti', 'b300k-apex', 'B300K for Apex 300/200', 2764.8, 'apex-300-b300k-expansion-battery', 'B300K2-UN-GY-BL-SPFUS-00', ['Apex 300', 'Apex 200'], { max: 6 }),
  add('bluetti', 'b300k-ac', 'B300K for AC200L/AC300', 2764.8, 'b300k', null, ['AC200L', 'AC200MAX', 'AC300']),
  add('bluetti', 'b300k-ac500', 'B300K for AC500', 2764.8, 'bluetti-b300k-expansion-battery-2-764-8wh-for-ac500', 'B300K-2-05-SPFUS-00', ['AC500']),
  add('bluetti', 'b500k-apex-2', '2 × B500K for Apex 300/200', 10240, 'b500k-2-for-apex-300', 'B500K2-2-07-SPFUS-00', ['Apex 300', 'Apex 200'], { units: 2, max: 6 }),
  add('bluetti', 'b500k-ac', 'B500K for AC300/AC200L', 5120, 'b500k-for-ac300-ac200l', 'B500K1-UN-GY-SPFUS-00', ['AC200L', 'AC200MAX', 'AC300']),
  add('bluetti', 'b500k-ac500', 'B500K for AC500', 5120, 'b500k-for-ac500', 'B500K1-2-01-SPFUS-00', ['AC500']),
  add('bluetti', 'bc200', 'BC200 (BlueCell 200)', 2016, 'bluetti-bluecell-200-battery', 'BLC200-UA-GW-ID-SPFUS-00', ['FridgePower'], { max: 3 }),
  add('goalzero', 'tank-pro-4000', 'Tank PRO 4000', 3994, 'tank-pro-4000-lifepo4-battery', '23110', ['Yeti PRO 4000'], { max: 4 }),
  add('goalzero', 'yeti-tank-v3', 'Yeti Tank V3 (lead-acid)', 1200, 'yeti-tank-expansion-battery-v3', '23106', ['Yeti X series', 'Yeti Lithium'], { leadAcid: true, warn: 'Needs the Yeti Link module, sold separately. Does not fit the Yeti 1000X.' }),
  add('anker', 'bp2000-gen2', 'BP2000 Expansion Battery (Gen 2)', 2048, 'c2000-gen2-expansion-battery', 'A17831A1-85', ['C2000 Gen 2'], { max: 1, warn: 'Does not fit the F2000.' }),
  add('anker', 'bp3800', 'BP3800 Expansion Battery', 3840, 'bp3800-expansion-battery', 'A1790111-85', ['F3800', 'F3800 Plus'], { max: 6 }),
  add('anker', 'bp5000', 'BP5000 Expansion Battery', 5024, 'expansion-battery-for-s5000', 'AS5101A1-85', ['S5000'], { max: 5 }),
  add('anker', 'b6000', 'B6000 Battery Module', 6144, 'b6000-battery-module', 'A17E1141-85', ['E10']),
];

// ---- What each power station takes. The limit belongs to the power station, not the battery:
// the same DELTA 2 Max battery goes one to a DELTA 2 and two to a DELTA 2 Max.
//   wh       storage built in
//   add      most extra batteries it takes, on top of what it comes with
//   most     most storage in all, where it isn't wh + add x its largest battery
//   older    batteries that also work but the maker no longer sells new (see OLDER)
// EcoFlow's were read on its compatibility, support and product pages on December 30, 2026,
// Bluetti's the same day in the questions on its B500K page and on the Apex 200 page.
// Leave a figure out if the maker doesn't state it.
const TWO = 'A second one needs the Extra Battery Expansion Adapter';
export const UNITS = {
  ecoflow: {
    'RIVER 3 Plus': { wh: 286, add: 1 },
    'DELTA 2': { wh: 1024, add: 1, older: ['delta-2', 'delta-max'] },
    'DELTA 2 Max': { wh: 2048, add: 2, older: ['delta-max'] },
    'DELTA Max': { add: 2, older: ['delta-max'] },
    'DELTA 3': { wh: 1024, add: 1, older: ['delta-2'] },
    'DELTA 3 Plus': { wh: 1024, add: 1, older: ['delta-2'] },
    'DELTA 3 Max Plus': { wh: 2048, add: 2, addNote: TWO },
    'DELTA 3 Ultra Plus': { wh: 3072, add: 2, addNote: TWO },
    'DELTA 3800 Gen4': { wh: 3763, add: 2, addNote: TWO },
    'DELTA Pro': { wh: 3600, add: 2, most: 10800, older: ['delta-pro'] },
    'DELTA Pro 3': { wh: 4096, add: 2, older: ['delta-pro'] },
    'DELTA Pro Ultra': { wh: 6144, add: 4, addNote: 'That makes 5, counting the one it comes with' },
    'DELTA Pro Ultra X': { wh: 12288, add: 8, addNote: 'That makes 10, counting the two it comes with' },
    'TITAN 5000': { wh: 5000, add: 5, rounded: true },
    'TITAN 5000 Plus': { wh: 5000, add: 5, rounded: true },
    'TITAN 5000 Classic': { wh: 5000, add: 5, rounded: true },
  },
  jackery: {
    'Explorer 1000 Plus': { wh: 1264, add: 3 }, 'Explorer 2000 Plus': { wh: 2042.8, add: 5, most: 12256.8, older: ['jackery-2000-plus'] },
    'Explorer 5000 Plus': { wh: 5040 }, 'HomePower 1000 Plus v2': { wh: 1024 }, 'HomePower 2000 Plus v2': { wh: 2048 },
    'HomePower 3600 Plus': { wh: 3584 }, 'HomePower 3600 Pro Max': { wh: 3584 },
  },
  bluetti: {
    'Apex 300': { wh: 2764.8, add: 6 }, 'Apex 200': { wh: 2560, add: 6 }, FridgePower: { wh: 2016 },
    AC200L: { wh: 2048, add: 2 }, AC200MAX: { wh: 2048, add: 2 },
    AC300: { wh: 0, add: 4, addNote: 'It needs at least one to work' }, AC500: { wh: 0, add: 6, addNote: 'It needs at least one to work' },
  },
  goalzero: { 'Yeti PRO 4000': { wh: 3994 } },
  anker: {
    'C2000 Gen 2': { wh: 2048 }, F3800: { wh: 3840 }, 'F3800 Plus': { wh: 3840 }, S5000: { wh: 5024 },
    E10: { wh: 6144, add: 4, addNote: 'That makes 5, counting the one it comes with' },
  },
};
export const OLDER = {
  'delta-2': 'the DELTA 2 Extra Battery (1 kWh)', 'delta-max': 'the DELTA Max Extra Battery (2 kWh)', 'delta-pro': 'the DELTA Pro Extra Battery (3.6 kWh)',
  'jackery-2000-plus': 'the Battery Pack 2000 Plus (2.04 kWh)',
};

// ---- Home backup systems: inverter plus battery, sold as one kit.
export const SYSTEMS = [
  sys('ecoflow', 'titan-5000-classic', 'TITAN 5000 Classic', 5000, 4000, false, 'ecoflow-titan-5000-classic', 'EFTITANC-US', { rounded: true }),
  sys('ecoflow', 'titan-5000-classic-10', 'TITAN 5000 Classic + 1 battery', 10000, 4000, false, 'ecoflow-titan-5000-classic', 'TTC-EB', { rounded: true }),
  sys('ecoflow', 'titan-5000', 'TITAN 5000', 5000, 7200, true, 'ecoflow-titan-5000', 'EFTITAN-US', { rounded: true }),
  sys('ecoflow', 'titan-5000-10', 'TITAN 5000 + 1 battery', 10000, 7200, true, 'ecoflow-titan-5000', 'TT-EB', { rounded: true }),
  sys('ecoflow', 'titan-5000-10-panel', 'TITAN 5000 + 1 battery + Smart Home Panel 10', 10000, 7200, true, 'ecoflow-titan-5000', 'TT-EB-SHP10-240', { rounded: true, panel: true }),
  sys('ecoflow', 'titan-5000-plus', 'TITAN 5000 Plus', 5000, 7200, true, 'ecoflow-titan-5000-plus', 'EFTITANP-US', { rounded: true }),
  sys('ecoflow', 'titan-5000-plus-10', 'TITAN 5000 Plus + 1 battery', 10000, 7200, true, 'ecoflow-titan-5000-plus', 'TTP-EB', { rounded: true }),
  sys('ecoflow', 'delta-pro-ultra', 'DELTA Pro Ultra', 6144, 7200, true, 'delta-pro-ultra', 'DPU-US'),
  sys('ecoflow', 'delta-pro-ultra-12', 'DELTA Pro Ultra + 1 battery', 12288, 7200, true, 'delta-pro-ultra', 'DPU-EB'),
  sys('ecoflow', 'delta-pro-ultra-panel', 'DELTA Pro Ultra + Smart Home Panel 2', 6144, 7200, true, 'delta-pro-ultra', 'SHP2-DPU', { panel: true }),
  sys('ecoflow', 'delta-pro-ultra-x', 'DELTA Pro Ultra X', 12288, 12000, true, 'delta-pro-ultra-x', 'DPUX-US'),
  sys('ecoflow', 'delta-pro-ultra-x-panel', 'DELTA Pro Ultra X + Smart Home Panel 3', 12288, 12000, true, 'delta-pro-ultra-x', 'DPUX-SHP3', { panel: true }),
  sys('ecoflow', 'delta-pro-ultra-x-24-panel', 'DELTA Pro Ultra X + 2 batteries + Smart Home Panel 3', 24576, 12000, true, 'delta-pro-ultra-x', 'DPUX-2EB-SHP3', { panel: true }),
  sys('ecoflow', 'delta-pro-3', 'DELTA Pro 3', 4096, 4000, true, 'delta-pro-3-portable-power-station', 'EFDELTAPRO3-US'),
  sys('ecoflow', 'delta-pro-3-8', 'DELTA Pro 3 + 1 battery', 8192, 4000, true, 'delta-pro-3-portable-power-station', 'DP3+EB'),
  sys('jackery', 'explorer-5000-plus', 'Explorer 5000 Plus', 5040, 7200, true, 'jackery-explorer-5000-plus-series', '21-0001-000550'),
  sys('jackery', 'explorer-5000-plus-10', 'Explorer 5000 Plus + 1 battery', 10080, 7200, true, 'jackery-explorer-5000-plus-series', '60-505000-AU00012'),
  sys('jackery', 'explorer-5000-plus-20', '2 × Explorer 5000 Plus + 2 batteries + Smart Transfer Switch', 20160, 14400, true, 'jackery-explorer-5000-plus-series', '60-505000-US00057', { panel: true }),
  sys('jackery', 'homepower-3600-pro-max', 'HomePower 3600 Pro Max', 3584, 4000, true, 'homepower-3600-pro-max', '21-0001-000430'),
  sys('jackery', 'homepower-3600-pro-max-7', 'HomePower 3600 Pro Max + 1 battery', 7168, 4000, true, 'homepower-3600-pro-max', '60-363600-US00473'),
  sys('jackery', 'homepower-3600-plus', 'HomePower 3600 Plus', 3584, 3600, false, 'homepower-3600-plus', '21-0001-000553'),
  sys('jackery', 'homepower-3600-plus-7', 'HomePower 3600 Plus + 1 battery', 7168, 3600, false, 'homepower-3600-plus', '60-363600-US00077'),
  sys('jackery', 'homepower-2000-plus-v2', 'HomePower 2000 Plus v2', 2048, 2400, false, 'homepower-2000-plus-v2', '21-0001-000402'),
  sys('jackery', 'homepower-2000-plus-v2-4', 'HomePower 2000 Plus v2 + 1 battery', 4096, 2400, false, 'homepower-2000-plus-v2', '60-202000-US00479'),
  sys('bluetti', 'apex-300', 'Apex 300', 2764.8, 3840, true, 'apex-300-home-battery-backup', null),
  sys('bluetti', 'apex-300-b300k', 'Apex 300 + B300K', 5529.6, 3840, true, 'apex-300-b300k', null),
  sys('bluetti', 'apex-300-b500k', 'Apex 300 + B500K', 7884.8, 3840, true, 'b500k2-apex-300', null),
  sys('bluetti', 'apex-200', 'Apex 200', 2560, 3200, false, 'apex-200-expandable-power-station', 'APEX200-US-GY-SPFUS-00'),
  sys('bluetti', 'apex-200-b300k', 'Apex 200 + B300K', 5324.8, 3200, false, 'apex-200-b300k', 'APEX200-2-01-SPFUS-00'),
  sys('bluetti', 'apex-200-2b300k', 'Apex 200 + 2 × B300K', 8089.6, 3200, false, 'apex-200-2-b300k', 'APEX200-3-01-SPFUS-00'),
  sys('bluetti', 'fridgepower', 'FridgePower', 2016, 1800, false, 'fridgepower-battery-backup', null),
  sys('bluetti', 'fridgepower-bc200', 'FridgePower + BC200', 4032, 1800, false, 'fridgepower-bc200', null),
  sys('bluetti', 'fridgepower-3bc200', 'FridgePower + 3 × BC200', 8064, 1800, false, 'fridgepower-3-bc200', null),
  sys('bluetti', 'energypro-6k', 'EnergyPro 6K + AT1 panel', 7680, 5760, true, 'energypro-6k-home-battery-system', null, { panel: true, installer: true }),
  sys('bluetti', 'energypro-6k-2', '2 × EnergyPro 6K + AT1 panel', 15360, 11520, true, '2-energypro-6k-at1', null, { panel: true, installer: true }),
  sys('bluetti', 'energypro-13k-2', 'EnergyPro 13K + 2 EnergyPack 500', 9600, 13200, true, 'energypro-13k-home-energy-storage-system', 'EP13K-3-01-SPFUS-00', { installer: true }),
  sys('bluetti', 'energypro-13k-4', 'EnergyPro 13K + 4 EnergyPack 500', 19200, 13200, true, 'energypro-13k-4-energypack-500', 'EP13K-5-02-SPFUS-00', { installer: true }),
  sys('goalzero', 'yeti-pro-4000', 'Yeti PRO 4000', 3994, 3600, false, 'yeti-pro-4000-power-station', null),
  sys('goalzero', 'yeti-pro-8000', 'Yeti PRO 4000 + 1 Tank PRO', 7988, 3600, false, 'yeti-pro-4000-tank-pro-4000-lifepo4-battery', '44571'),
  sys('goalzero', 'haven-8', 'Yeti PRO 4000 + 1 Tank PRO + Haven 10 switch', 7988, 3600, false, '8kwh-haven-home-battery-backup', null, { panel: true }),
  sys('goalzero', 'haven-20', 'Yeti PRO 4000 + 4 Tank PRO + Haven 10 switch', 19970, 3600, false, '20kwh-haven-home-battery-backup', null, { panel: true }),
  sys('anker', 'e10', 'E10', 6144, 7600, true, 'e10', 'B17E1141'),
  sys('anker', 'e10-12', 'E10 + 1 battery', 12288, 7600, true, 'e10-battery-2', 'B17E1144'),
  sys('anker', 'e10-18', 'E10 + 2 batteries', 18432, 7600, true, 'e10-pack-3', 'B17E1146'),
  sys('anker', 'e10-30', 'E10 + 4 batteries', 30720, 7600, true, 'e10-pack-5', 'B17E1148'),
  sys('anker', 'e10-dock', 'E10 + Power Dock', 6144, 7600, true, 'e10-battery-1-power-dock', 'G17E1144', { panel: true, installer: true }),
  sys('anker', 'e10-12-dock', 'E10 + 1 battery + Power Dock', 12288, 7600, true, 'e10-power-module-battery-2-power-dock', 'B17E114A', { panel: true, installer: true }),
  sys('anker', 'e10-18-dock', 'E10 + 2 batteries + Power Dock', 18432, 7600, true, 'e10-power-module-3-battery-power-dock', 'B17E11411', { panel: true, installer: true }),
  sys('anker', 'e10-2x-dock', '2 × E10 + 2 batteries + Power Dock', 24576, 15200, true, 'e10-2-battery-4-power-dock', 'B17E114D', { panel: true, installer: true }),
  sys('anker', 's5000', 'S5000', 5024, 4500, true, 's5000-portable-power-station', 'AS5101A1'),
  sys('anker', 's5000-10', 'S5000 + 1 battery', 10048, 4500, true, 's5000-expansion-battery', 'BS5101A2'),
  sys('anker', 's5000-15', 'S5000 + 2 batteries', 15072, 4500, true, 's5000-expansion-battery-2', 'BS5101A4'),
  sys('anker', 's5000-10-switch', 'S5000 + 1 battery + Transfer Switch', 10048, 4500, true, 's5000-expansion-battery-transfer-switch', 'BS5101A9', { panel: true }),
  sys('anker', 'f3800-plus', 'F3800 Plus', 3840, 6000, true, 'f3800-plus', 'A1790112'),
  sys('anker', 'f3800-plus-panel', 'F3800 Plus + Smart Home Power Kit', 3840, 6000, true, 'f3800-plus-smart-home-power-kit', 'B1790112P', { panel: true }),
];

// ---- Single power stations, for "add a battery or buy a second unit?"
export const STATIONS = [
  one('ecoflow', 'delta-3-classic', 'DELTA 3 Classic', 1024, 1800, 'delta-3-classic-portable-power-station', 'EFDELTA3C-US-L'),
  one('ecoflow', 'delta-3', 'DELTA 3', 1024, 1800, 'ecoflow-delta-3-solar-kit', 'EFDELTA3-US', { expandable: true }),
  one('ecoflow', 'delta-3-plus', 'DELTA 3 Plus', 1024, 1800, 'delta-3-plus-portable-power-station', 'EFDELTA3P-US', { expandable: true }),
  one('ecoflow', 'delta-3-max', 'DELTA 3 Max', 2048, 2400, 'ecoflow-delta-3-max-portable-power-station-2048wh', 'EFD3M-G-US'),
  one('ecoflow', 'delta-3-max-plus', 'DELTA 3 Max Plus', 2048, 3000, 'ecoflow-delta-3-max-plus-portable-power-station-2048wh', 'EFD3MP-US', { expandable: true }),
  one('ecoflow', 'delta-3-ultra', 'DELTA 3 Ultra', 3072, 3600, 'ecoflow-delta-3-ultra-portable-power-station-3072wh', 'EFDELTA3U-US'),
  one('ecoflow', 'delta-3-ultra-plus', 'DELTA 3 Ultra Plus', 3072, 3600, 'ecoflow-delta-3-ultra-plus-portable-power-station-3072wh', 'EFDELTA3UPLUS-US', { expandable: true }),
  one('ecoflow', 'delta-2-max', 'DELTA 2 Max', 2048, 2400, 'delta-2-max-portable-power-station', 'EFDELTA2Max-US', { expandable: true }),
  one('jackery', 'explorer-2000-v2', 'Explorer 2000 v2', 2042, 2200, 'explorer-2000-v2-portable-power-station', '21-0001-000266'),
  one('jackery', 'homepower-1000-plus-v2', 'HomePower 1000 Plus v2', 1024, 1800, 'jackery-homepower-1000-plus-v2', '21-0001-000449', { expandable: true, hideSize: true }),
  one('jackery', 'homepower-3000', 'HomePower 3000', 3072, 3600, 'solar-generator-homepower-3000', '21-0001-000552'),
  one('bluetti', 'elite-100-mini', 'Elite 100 mini', 1004, 700, 'elite-100-mini-portable-power-station', 'EL100M-US-GY-SPFUS-00'),
  one('bluetti', 'elite-200-mini', 'Elite 200 mini', 2009.6, 1500, 'elite-200-mini-portable-power-station', 'EL200M-US-GY-SPFUS-00'),
  one('bluetti', 'elite-300', 'Elite 300', 3014, 2400, 'elite-300-portable-power-station', 'EL300-US-GY-ID-SPFUS-00'),
  one('bluetti', 'elite-400', 'Elite 400', 3840, 2600, 'elite-400-portable-power-station', 'EL400-US-GY-SPFUS-00'),
  one('goalzero', 'yeti-1500', 'Yeti 1500', 1505, 2000, 'yeti-1500-portable-power-station-lifepo4-battery', null),
  one('anker', 'c1000-gen2', 'C1000 Gen 2', 1024, 2000, 'c1000-gen2', 'A17631A1'),
  one('anker', 's2000', 'S2000', 2010, 1500, 's2000-portable-power-station', 'AS220111'),
  one('anker', 'c2000-gen2', 'C2000 Gen 2', 2048, 2400, 'c2000-gen2', 'A17831A1', { expandable: true }),
  one('anker', 'f3000', 'F3000', 3072, 3600, 'f3000', 'A1782112', { expandable: true }),
];

// ---- Bare LiFePO4 batteries for people building their own system.
export const DIY = [
  diy('litime', 'lt-12-100', '12V 100Ah', 12.8, 100, 'litime-12v-100ah-lithium-lifepo4-battery', 'L12V100-100-Basic-4-A100'),
  diy('litime', 'lt-12-100-g24', '12V 100Ah Group 24', 12.8, 100, '12v-100ah-group-24-lithium-battery', 'L12V100-100-GROUP24-4-A70'),
  diy('litime', 'lt-12-100-g24-bt', '12V 100Ah Group 24 Bluetooth', 12.8, 100, '12v-100ah-group-24-smart-bluetooth', 'L12V100-100-GROUP24-BT-4-A70', { bluetooth: true }),
  diy('redodo', 'rd-12-100', '12V 100Ah', 12.8, 100, '12v-100ah-lithium-battery', 'R12V100-100-BASIC-4-A100N'),
  diy('redodo', 'rd-12-100-low', '12V 100Ah, low-temperature cutoff', 12.8, 100, 'redodo-12v-100ah-lithium-marine-batteries', 'R12V100-100-LOW-TEMP-4-A100N'),
  diy('redodo', 'rd-12-100-g24', '12V 100Ah Group 24', 12.8, 100, 'redodo-12v-100ah-group-24-deep-cycle-battery', 'R12V100-100-RG24-4-A70N'),
  diy('redodo', 'rd-12-100-g24-bt', '12V 100Ah Group 24 Bluetooth', 12.8, 100, '12v-100ah-group-24-battery-with-bluetooth', 'R12V100-100-RG24-BT-4-A70N', { bluetooth: true }),
  diy('redodo', 'rd-12-100-heat', '12V 100Ah self-heating', 12.8, 100, 'self-heating-redodo-12v-100ah-lithium-battery', 'R12V100-100-HEAT-HE-4-A100N', { heat: true }),
  diy('redodo', 'rd-12-100-4', '4 × 12V 100Ah pack', 12.8, 400, '12v-100ah-lithium-battery', 'R12V100-100-BASIC-4-A100N-Pack4', { pack: 4, each: 100 }),
  diy('litime', 'lt-12-100-4', '4 × 12V 100Ah pack', 12.8, 400, 'litime-12v-100ah-lithium-lifepo4-battery', 'L12V100-100-Basic-4-A100-Pack4', { pack: 4, each: 100 }),
  diy('litime', 'lt-12-200-bt', '12V 200Ah Bluetooth', 12.8, 200, '12v-200ah-bluetooth-lithium-battery', 'L12V200-100-LTCP-BT-8-A160', { bluetooth: true }),
  diy('litime', 'lt-12-230', '12V 230Ah Plus', 12.8, 230, '12v-230ah-plus-lifepo4-battery', 'L12V230-200-LTCP-4-A150'),
  diy('litime', 'lt-12-300', '12V 300Ah', 12.8, 300, 'litime-12v-300ah-lifepo4-lithium-battery', 'L12V300-200-Basic-4-A200'),
  diy('litime', 'lt-12-320', '12V 320Ah Mini Bluetooth', 12.8, 320, '12v-320ah-mini-bluetooth-lithium-battery', 'L12V320-200-BT-4-W190', { bluetooth: true }),
  diy('litime', 'lt-12-460', '12V 460Ah Group 8D', 12.8, 460, '12v-460ah-lithium-battery', 'L12V460-250-PLUS-8-A250'),
  diy('redodo', 'rd-12-200', '12V 200Ah Plus', 12.8, 200, '12v-200ah-plus-deep-cycle-lithium-battery', 'R12V200-200-Plus-8-A160N'),
  diy('redodo', 'rd-12-200-mini', '12V 200Ah Ultra Mini Bluetooth', 12.8, 200, 'redodo-12v-200ah-ultra-mini-bluetooth-lithium-battery', 'R12V200-200-BT-8-A105', { bluetooth: true }),
  diy('redodo', 'rd-12-300', '12V 300Ah', 12.8, 300, '12v-300ah-lithium-battery', 'R12V300-200-BASIC-4-A200N'),
  diy('redodo', 'rd-12-320', '12V 320Ah Mini Bluetooth', 12.8, 320, 'redodo-12v-320ah-mini-bluetooth-lithium-battery', 'R12V320-200-BT-4-W190', { bluetooth: true }),
  diy('redodo', 'rd-12-410', '12V 410Ah Group 8D', 12.8, 410, '12v-400ah-lithium-battery', 'R12V410-250-BASIC-16-A250'),
  diy('litime', 'lt-24-100', '24V 100Ah', 25.6, 100, 'litime-24v-100ah-lifepo4-lithium-battery', 'L24V100-100-BASIC-8-A160'),
  diy('litime', 'lt-24-230', '24V 230Ah Group 8D', 25.6, 230, '24v-230ah-lithium-battery', 'L24V230-200-BASIC-8-A250'),
  diy('redodo', 'rd-24-100', '24V 100Ah', 25.6, 100, '24v-100ah-lifepo4-battery', 'R24V100-100-BASIC-8-A160N'),
  diy('redodo', 'rd-24-200', '24V 200Ah', 25.6, 200, 'redodo-24v-200ah-lifepo4-battery-5-12kwh-5-12kw', 'R24V200-200-BASIC-16-A250N'),
  diy('litime', 'lt-48-100', '48V (51.2V) 100Ah Group 8D', 51.2, 100, '48v-100ah-8d-lithium-battery', 'L51.2V100-100-BASIC-16-A250'),
  diy('litime', 'lt-48-100-rack', '48V (51.2V) 100Ah server rack', 51.2, 100, '48v-100ah-lithium-home-storage-battery', 'L51.2V100-100-COM-16-S3U', { rack: true }),
  diy('litime', 'lt-48-100-com', '48V (51.2V) 100Ah ComFlex', 51.2, 100, 'litime-48v-100ah-smart-comflex-lithium-battery', 'L51.2V100-200-COM-BT-16-SGC100', { bluetooth: true }),
  diy('redodo', 'rd-48-100', '48V (51.2V) 100Ah', 51.2, 100, 'redodo-51-2v-100ah-lithium-solar-battery', 'R51.2V100-200-GC-BT1-16-A250', { bluetooth: true }),
  diy('redodo', 'rd-48-100-2', '2 × 48V (51.2V) 100Ah pack', 51.2, 200, 'redodo-51-2v-100ah-lithium-solar-battery', 'R51.2V100-200-GC-BT1-16-A250-Pack2', { pack: 2, each: 100, bluetooth: true }),
];

// ---- Kits sold as one item, priced against the same parts bought separately.
// base and battery are ids above; count is how many add-on batteries the kit holds.
export const BUNDLES = [
  { kit: 'titan-5000-10', base: 'titan-5000', battery: 'titan-battery', count: 1 },
  { kit: 'titan-5000-plus-10', base: 'titan-5000-plus', battery: 'titan-battery', count: 1 },
  { kit: 'titan-5000-classic-10', base: 'titan-5000-classic', battery: 'titan-battery', count: 1 },
  { kit: 'delta-pro-ultra-12', base: 'delta-pro-ultra', battery: 'delta-pro-ultra-eb', count: 1 },
  { kit: 'delta-pro-3-8', base: 'delta-pro-3', battery: 'delta-pro-3-eb', count: 1 },
  { kit: 'kit-delta-3-ultra-plus', base: 'delta-3-ultra-plus', battery: 'delta-3-max-plus-eb', count: 1 },
  { kit: 'kit-delta-3-max-plus', base: 'delta-3-max-plus', battery: 'delta-3-max-plus-eb', count: 1 },
  { kit: 'kit-delta-2-max', base: 'delta-2-max', battery: 'delta-2-max-eb', count: 1 },
  { kit: 'kit-delta-3-plus', base: 'delta-3-plus', battery: 'delta-3-eb', count: 1 },
  { kit: 'kit-delta-3', base: 'delta-3', battery: 'delta-3-eb', count: 1 },
  { kit: 'explorer-5000-plus-10', base: 'explorer-5000-plus', battery: 'battery-pack-5000-plus', count: 1 },
  { kit: 'homepower-3600-pro-max-7', base: 'homepower-3600-pro-max', battery: 'battery-pack-3600-plus', count: 1 },
  { kit: 'homepower-3600-plus-7', base: 'homepower-3600-plus', battery: 'battery-pack-3600-plus', count: 1 },
  { kit: 'homepower-2000-plus-v2-4', base: 'homepower-2000-plus-v2', battery: 'battery-pack-2000-plus-v2', count: 1 },
  { kit: 'kit-homepower-1000-plus-v2', base: 'homepower-1000-plus-v2', battery: 'battery-pack-2000-plus-v2', count: 1 },
  { kit: 'apex-300-b300k', base: 'apex-300', battery: 'b300k-apex', count: 1 },
  { kit: 'apex-200-b300k', base: 'apex-200', battery: 'b300k-apex', count: 1 },
  { kit: 'apex-200-2b300k', base: 'apex-200', battery: 'b300k-apex', count: 2 },
  { kit: 'fridgepower-bc200', base: 'fridgepower', battery: 'bc200', count: 1 },
  { kit: 'fridgepower-3bc200', base: 'fridgepower', battery: 'bc200', count: 3 },
  { kit: 'yeti-pro-8000', base: 'yeti-pro-4000', battery: 'tank-pro-4000', count: 1 },
  { kit: 'e10-12', base: 'e10', battery: 'b6000', count: 1 },
  { kit: 'e10-18', base: 'e10', battery: 'b6000', count: 2 },
  { kit: 'e10-30', base: 'e10', battery: 'b6000', count: 4 },
  { kit: 's5000-10', base: 's5000', battery: 'bp5000', count: 1 },
  { kit: 's5000-15', base: 's5000', battery: 'bp5000', count: 2 },
  { kit: 'kit-c2000-gen2', base: 'c2000-gen2', battery: 'bp2000-gen2', count: 1 },
];

// Kits that only appear in the bundle comparison.
const kit = (store, id, name, wh, handle, sku) => ({ kind: 'kit', store, id, name, wh, handle, sku });
export const KITS = [
  kit('ecoflow', 'kit-delta-3-ultra-plus', 'DELTA 3 Ultra Plus + 1 battery', 5120, 'ecoflow-delta-3-ultra-plus-portable-power-station-3072wh', 'D3UP-D3MPEB'),
  kit('ecoflow', 'kit-delta-3-max-plus', 'DELTA 3 Max Plus + 1 battery', 4096, 'ecoflow-delta-3-max-plus-portable-power-station-2048wh', 'D3MP-D3MPEB'),
  kit('ecoflow', 'kit-delta-2-max', 'DELTA 2 Max + 1 battery', 4096, 'delta-2-max-smart-extra-battery', 'D2M-EB-Bundle'),
  kit('ecoflow', 'kit-delta-3-plus', 'DELTA 3 Plus + 1 battery', 2048, 'delta-3-plus-portable-power-station', 'D3P-EB'),
  kit('ecoflow', 'kit-delta-3', 'DELTA 3 + 1 battery', 2048, 'delta-3-series-smart-extra-battery', 'D3-EB'),
  kit('jackery', 'kit-homepower-1000-plus-v2', 'HomePower 1000 Plus v2 + Battery Pack 2000 Plus v2', 3072, 'jackery-homepower-1000-plus-v2', '60-102000-US00656'),
  kit('anker', 'kit-c2000-gen2', 'C2000 Gen 2 + 1 battery', 4096, 'c2000-gen2-with-expansion-battery', 'B17831A1'),
];

export const ALL = [...ADDONS, ...SYSTEMS, ...STATIONS, ...DIY, ...KITS];

// Share of rated storage that reached the wall outlets in OutdoorGearLab's tests of 14
// power stations (read December 19, 2026). The middle result was 85%.
export const USABLE = 0.85;
export const TESTED = [
  ['EcoFlow DELTA Pro 3', 4096, 3790], ['EcoFlow DELTA Pro', 3600, 2950], ['Jackery Explorer 2000 v2', 2042, 1710],
  ['Goal Zero Yeti 1500', 1505, 1320], ['Jackery Explorer 1000 v2', 1070, 910], ['Anker SOLIX C1000 Gen 2', 1024, 890],
  ['DJI Power 1000 V2', 1024, 880], ['Bluetti Elite 100 V2', 1024, 890], ['EcoFlow DELTA 3', 1024, 870],
  ['EcoFlow RIVER 2 Pro', 768, 620], ['Goal Zero Yeti 700', 677, 560], ['Jackery Explorer 300', 293, 260],
  ['Anker SOLIX C300', 288, 230], ['Anker 521', 256, 192],
];

// Installed home batteries: EnergySage marketplace averages, first half of 2026.
export const INSTALLED = [
  ['Tesla (Powerwall)', 967, 13.5], ['Enphase', 1429, 10], ['FranklinWH', 1232, 15], ['EG4', 1149, 12.9], ['Sigenergy', 1028, 15.4],
  ['EcoFlow (installed line)', 1365, 9.5], ['Fox ESS', 782, 14.3], ['Canadian Solar', 654, 10], ['MidNite Solar', 342, 16], ['APsystems', 1648, 10.2],
];

export const SOURCES = {
  fitPages: 'https://www.ecoflow.com/us/delta-3-max-plus-portable-power-station/compatibility',
  fitUltra: 'https://www.ecoflow.com/us/delta-3-ultra-plus-portable-power-station/compatibility',
  fitFaq: 'https://www.ecoflow.com/us/support/faq?category=ecoflow-delta-3-plus',
  fitGuide: 'https://us.ecoflow.com/pages/smart-extra-batteries',
  fitBluetti: 'https://www.bluettipower.com/products/b500k-for-ac300-ac200l',
  fitJackery: 'https://faq.jackery.com/hc/en-us/articles/57564469172251-Jackery-Battery-Pack-2000-Plus',
  usable: 'https://www.outdoorgearlab.com/topics/camping-and-hiking/best-power-station',
  installed: 'https://www.energysage.com/energy-storage/how-much-do-batteries-cost/',
  irs: 'https://www.irs.gov/newsroom/faqs-for-modification-of-sections-25c-25d-25e-30c-30d-45l-45w-and-179d-under-public-law-119-21-139-stat-72-july-4-2025-commonly-known-as-the-one-big-beautiful-bill-obbb',
  use: 'https://www.eia.gov/tools/faqs/faq.php?id=97&t=3',
  outages: 'https://www.eia.gov/todayinenergy/detail.php?id=66744',
};
