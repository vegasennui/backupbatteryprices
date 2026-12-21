import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProducts, readAll, readProducts } from '../src/rakuten.js';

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

test('overlapping pages are read again in another order until nothing is missing', async () => {
  const one = (sku) => item('10', '').replace('<sku>A1<', `<sku>${sku}<`);
  const page = (...skus) => `<result><TotalMatches>4</TotalMatches><TotalPages>2</TotalPages>${skus.map(one).join('')}</result>`;
  const asked = [];
  const { products, total } = await readAll(async (order, n) => { asked.push(order); return asked.length <= 2 ? [page('A', 'B'), page('B', 'C')][n - 1] : [page('D', 'C'), page('B', 'A')][n - 1]; });
  assert.deepEqual(products.map((p) => p.sku).sort(), ['A', 'B', 'C', 'D']);
  assert.deepEqual([total, asked.length, new Set(asked).size], [4, 4, 2]);
});

test('a complete first read is enough, and a short list still ends', async () => {
  let calls = 0;
  await readAll(async () => { calls++; return xml(item('10', ''), item('10', '').replace('<sku>A1<', '<sku>A2<')); });
  assert.equal(calls, 1);
  calls = 0;
  const { products } = await readAll(async () => { calls++; return xml(item('10', '')); });
  assert.deepEqual([products.length, calls], [1, 4]);
});

test('nothing is requested without the secrets', async () => {
  await assert.rejects(readProducts(53552, {}), /not set/);
});
