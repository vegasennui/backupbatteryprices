import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProducts, readProducts } from '../src/rakuten.js';

const item = (price, sale) => `<item><mid>53552</mid><createdon>2026-12-20/05:30:32</createdon><sku>A1</sku><productname>Battery &amp; Cable (B6000)</productname>
<price currency="USD">${price}</price>${sale}<description><short>6,144Wh</short><long><![CDATA[Ships <b>Mid-Jan</b>]]></long></description>
<linkurl>https://click.linksynergy.com/link?id=x&amp;offerid=1&amp;type=15&amp;murl=https%3A%2F%2Fwww.ankersolix.com%2Fproducts%2Fb6000-battery-module%3Fvariant%3D61%26utm_source%3DRAN</linkurl></item>`;
const xml = (...items) => `<result><TotalMatches>2</TotalMatches><TotalPages>1</TotalPages>${items.join('')}</result>`;

test('a Rakuten product becomes a price, a product page and a variant', () => {
  const [p] = parseProducts(xml(item('2,499.00', '<saleprice currency="USD">2299.00</saleprice>')));
  assert.deepEqual([p.sku, p.name, p.currency, p.list, p.sale, p.price], ['A1', 'Battery & Cable (B6000)', 'USD', 2499, 2299, 2299]);
  assert.deepEqual([p.handle, p.variant], ['b6000-battery-module', '61']);
  assert.match(p.about, /6,144Wh Ships/);
});

test('a missing or zero sale price means the normal price', () => {
  assert.equal(parseProducts(xml(item('2499', '')))[0].price, 2499);
  assert.equal(parseProducts(xml(item('2499', '<saleprice currency="USD">0.00</saleprice>')))[0].price, 2499);
  assert.deepEqual(parseProducts('<result><TotalMatches>0</TotalMatches></result>'), []);
});

test('nothing is requested without the secrets', async () => {
  await assert.rejects(readProducts(53552, {}), /not set/);
});
