// Stores that pay us, by store name. {url} is replaced with the product page address.
// Add a line only after the store approves us. The disclosure page lists these stores by
// itself. Awin publisher ID: 3192389.
//
// Example, once Bluetti approves:
//   Bluetti: 'https://www.awin1.com/cread.php?awinmid=59271&awinaffid=3192389&ued={url}',
export const AFFILIATE_LINKS = {
};

export function storeLink(store, url) {
  const template = AFFILIATE_LINKS[store];
  return template ? template.replace('{url}', encodeURIComponent(url)) : url;
}
