# backupbatteryprices.com

Static site that ranks home backup batteries by price per kWh. Node 20+, no dependencies.

```
npm run collect   # read prices from the stores (about ten requests)
npm run build     # write the site to dist/
npm run serve     # preview at http://localhost:4322
npm test
```

GitHub Actions reads prices and publishes every morning, and publishes on every push to `main`.

| To change | Edit |
|---|---|
| Products, specs, what fits what | `src/catalog.js` (battery limits belong to the power station: `UNITS`) |
| Compatibility chart and finder | `src/fit.js` |
| Photos (AI illustrations, no real products) | `public/photos/`, share image source `design/og.html` |
| Stores that pay us | `src/affiliates.js` |
| Contact address, Analytics ID | `src/site.js` |
| Page text | `src/pages.js`, `src/guides.js`, `src/compare.js`, `src/info.js` |

Rules the code keeps:

- Prices older than 72 hours are hidden, by the build and again in the browser.
- The order is stock first, then price per kWh. Commission plays no part.
- Only stores whose robots.txt allows it are read. If a store refuses us, we stop reading it.
- Anker SOLIX prices come from Rakuten's Product Search API (`src/rakuten.js`), never from its
  store. It has no stock data, so those items say "Check stock" and are never called orderable.
