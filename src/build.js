// Builds the static site into dist/ from the catalog and the saved prices: npm run build
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { SITE } from './site.js';
import { loadItems } from './data.js';
import { page } from './html.js';
import { homePage, addonsPage, systemsPage, stockPage, brandPages, diyPages } from './pages.js';
import { fitPage } from './fit.js';
import { guidePages } from './guides.js';
import { comparePages } from './compare.js';
import { infoPages, dataFiles } from './info.js';

const OUT = 'dist';
const today = new Date().toISOString().slice(0, 10);
const d = loadItems();

const pages = new Map(Object.entries({
  '/': homePage(d),
  '/expansion-batteries/': addonsPage(d),
  '/whole-home-battery-backup/': systemsPage(d),
  '/in-stock/': stockPage(d),
  '/battery-compatibility/': fitPage(d),
  ...brandPages(d), ...comparePages(d), ...guidePages(d), ...diyPages(d), ...infoPages(d),
}));

rmSync(OUT, { recursive: true, force: true });
const put = (path, text) => { const file = join(OUT, path); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };
for (const [path, html] of pages) put(join(path, 'index.html'), html);
put('404.html', page({
  path: '/404', title: 'Page not found | BackupBatteryPrices', description: 'Page not found.', noindex: true,
  body: '<div class="wrap"><h1>Page not found</h1><p>Try <a href="/expansion-batteries/">add-on batteries</a>, <a href="/whole-home-battery-backup/">whole-home kits</a> or the <a href="/battery-compatibility/">compatibility chart</a>.</p></div>',
}));
for (const [path, text] of Object.entries(dataFiles(d))) put(path, text);

// Sitemap dates must be honest or search engines ignore them, so a page's date moves only
// when its content does ("checked 3 h ago" times don't count).
const MODIFIED = 'data/lastmod.json';
const seen = existsSync(MODIFIED) ? JSON.parse(readFileSync(MODIFIED, 'utf8')) : {};
const modified = {};
for (const [path, html] of pages) {
  const main = html.slice(html.indexOf('<title>'), html.indexOf('</main>')).replace(/<time[^>]*>.*?<\/time>/g, '').replace(/ data-checked="[^"]*"/g, '').replace(/"(checked_at|valid_until)": ?"[^"]*"/g, '').replace(/&quot;(checked_at|valid_until)&quot;: &quot;[^&]*&quot;/g, '');
  const hash = createHash('sha256').update(main).digest('hex').slice(0, 16);
  modified[path] = seen[path]?.hash === hash ? seen[path] : { hash, date: today };
}
writeFileSync(MODIFIED, `${JSON.stringify(modified, null, 1)}\n`);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.keys()].map((p) => `<url><loc>${SITE.url}${p}</loc><lastmod>${modified[p].date}</lastmod></url>`).join('\n')}
</urlset>
`);
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
cpSync('public', OUT, { recursive: true });

const priced = d.all.filter((x) => x.price).length;
console.log(`Built ${pages.size} pages. ${priced} of ${d.all.length} items have a current price.`);
