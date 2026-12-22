// Stores that pay us, by store name. {url} is replaced with the product page address.
// Add a line only after the store approves us. The disclosure page lists these stores by
// itself. Awin publisher ID: 3192389.
//
// Example, once LiTime approves:
//   LiTime: 'https://www.awin1.com/cread.php?awinmid=71451&awinaffid=3192389&ued={url}',
//
// Redodo (Awin 97969) turned us down on Dec 22, 2026. It stays listed, without a tracking
// link, because the LiFePO4 pages need more than one brand to be a comparison.
export const AFFILIATE_LINKS = {
  'Anker SOLIX': 'https://click.linksynergy.com/deeplink?id=dxqeJkx6vPY&mid=53552&murl={url}', // Rakuten, approved Dec 20, 2026
  EcoFlow: 'https://www.awin1.com/cread.php?awinmid=59181&awinaffid=3192389&ued={url}', // Awin, approved Dec 20, 2026
  Bluetti: 'https://www.awin1.com/cread.php?awinmid=59271&awinaffid=3192389&ued={url}', // Awin, approved Dec 21, 2026
};

export function storeLink(store, url) {
  const template = AFFILIATE_LINKS[store];
  return template ? template.replace('{url}', encodeURIComponent(url)) : url;
}
