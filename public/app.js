const MAX_AGE = 72 * 36e5;
const isStale = (iso) => Date.now() - Date.parse(iso) > MAX_AGE;
const usd = (n) => `$${n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})}`;
const el = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const STOCK = { now: 'Can order', later: 'Ships later', ask: 'Check stock', out: 'Sold out' };
const stockChip = (key) => el('span', STOCK[key], { className: `stock stock-${key}` });
const storeLink = (text, { url, store, id }) => {
  const a = el('a', text, { href: url, target: '_blank', rel: 'sponsored nofollow noopener' });
  a.dataset.store = store; a.dataset.product = id;
  return a;
};

// Safety net: if the site hasn't been rebuilt for three days, hide old prices in the browser.
document.querySelectorAll('[data-checked]').forEach((n) => { if (isStale(n.dataset.checked)) n.remove(); });
document.querySelectorAll('.offers').forEach((t) => {
  if (t.tBodies[0].rows.length) return;
  t.closest('.table-wrap').replaceWith(el('p', 'These prices are more than 72 hours old, so we have hidden them. Please check back soon.', { className: 'empty' }));
});

// Filter buttons above a price table.
document.querySelectorAll('.tabs').forEach((bar) => {
  const table = bar.nextElementSibling?.querySelector('.offers');
  if (!table) { bar.remove(); return; }
  const rows = [...table.tBodies[0].rows];
  const has = (r, f) => f === 'all' || r.dataset.tags.split(' ').includes(f);
  const buttons = [...bar.querySelectorAll('button')];
  const show = (f) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
    rows.forEach((r) => { r.hidden = !has(r, f); });
    // The badge belongs to the first row you can order in the current view.
    table.querySelectorAll('[data-best]').forEach((b) => b.remove());
    const best = rows.find((r) => !r.hidden && has(r, 'order'));
    if (best) { const badge = el('span', 'Lowest per kWh you can order', { className: 'badge' }); badge.dataset.best = ''; best.querySelector('.c-name').prepend(badge); }
  };
  buttons.forEach((b) => {
    const n = rows.filter((r) => has(r, b.dataset.filter)).length;
    b.querySelector('[data-count]').textContent = n;
    b.hidden = !n;
  });
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.filter); });
});

// Which battery fits?
document.querySelectorAll('[data-fit]').forEach((form) => {
  const units = JSON.parse(form.dataset.units);
  const out = form.querySelector('[data-out]');
  const run = () => {
    const u = units[form.elements.unit.value];
    if (form.elements.unit.value === '' || !u) { out.replaceChildren(); return; }
    const list = el('ul', '', { className: 'fits' });
    for (const x of u.fits) {
      const fresh = x.checkedAt && !isStale(x.checkedAt);
      const li = el('li');
      li.append(el('b', x.name), el('span', ` ${x.size}${fresh ? `, ${x.price}${x.per ? ` (${x.per} per kWh)` : ''}` : ''} `));
      if (fresh) li.append(stockChip(x.stock));
      li.append(storeLink(`See at ${x.store}`, x));
      if (x.need) li.append(el('span', `Needs ${x.need}.`, { className: 'sub' }));
      if (x.warn) li.append(el('span', x.warn, { className: 'sub' }));
      list.append(li);
    }
    const n = u.fits.length;
    const most = u.add === 1 ? 'one extra battery' : `up to ${u.add} extra batteries`;
    const parts = [el('p', u.add ? `The ${u.unit} takes ${most}${u.most ? `, for ${u.most} in all` : ''}.${u.addNote ? ` ${u.addNote}.` : ''}` : `Check the store page for how many batteries the ${u.unit} takes.`)];
    if (n) parts.push(el('p', n === 1 ? 'This one works with it:' : 'These work with it:', { className: 'sub-head' }), list);
    if (u.older) parts.push(el('p', `It ${n ? 'also ' : ''}works with ${u.older}. ${u.brand}'s US store no longer sells ${/ and /.test(u.older) ? 'them' : 'it'} new.`));
    out.replaceChildren(...parts);
  };
  form.addEventListener('change', run);
  run();
});

// Size calculator: energy from watts x hours, then the cheapest units that cover it.
document.querySelectorAll('[data-sizer]').forEach((form) => {
  const pool = JSON.parse(form.dataset.pool), usable = Number(form.dataset.usable);
  const out = form.querySelector('[data-out]');
  const fresh = Boolean(document.querySelector('.checked time')) && !isStale(document.querySelector('.checked time').dateTime);
  const run = () => {
    let wh = 0, watts = 0, v240 = false;
    const on = [...form.querySelectorAll('[name=on]:checked')];
    for (const c of on) {
      const w = Number(form.elements[`w${c.value}`].value) || 0, h = Math.min(24, Number(form.elements[`h${c.value}`].value) || 0);
      wh += w * h; watts += w;
      if ('v240' in c.dataset) v240 = true;
    }
    form.querySelectorAll('.app-row').forEach((r) => r.classList.toggle('is-on', r.querySelector('[name=on]').checked));
    if (!wh) { out.replaceChildren(el('p', 'Tick at least one appliance.')); return; }
    const need = wh * Number(form.elements.days.value) / usable;
    const parts = [
      el('p', `${(Math.round(need / 100) / 10).toLocaleString('en-US')} kWh of rated storage`, { className: 'answer' }),
      el('p', `You'd use about ${(Math.round(wh / 100) / 10).toLocaleString('en-US')} kWh a day, and need up to ${watts.toLocaleString('en-US')} W if everything runs at once${v240 ? ', with 240V' : ''}.`),
    ];
    const fits = pool.filter((x) => x.wh >= need * 0.98 && x.w >= watts && (!v240 || x.v) && x.s !== 'out').sort((a, b) => a.p - b.p);
    if (!fresh) parts.push(el('p', 'Prices are being refreshed, so we can\'t suggest units right now.'));
    else if (!fits.length) parts.push(el('p', 'No single kit we track covers that without being sold out. Try fewer hours, leave out the biggest item, or add a generator to recharge.'));
    else {
      const list = el('ol');
      for (const x of fits.slice(0, 3)) {
        const li = el('li');
        li.append(el('b', x.n), el('span', `: ${usd(x.p)}, ${(Math.round(x.wh / 10) / 100).toLocaleString('en-US')} kWh, ${x.w.toLocaleString('en-US')} W. `), storeLink(`See at ${x.b}`, { url: x.u, store: x.b, id: x.id }), ' ');
        if (x.s !== 'now') li.append(stockChip(x.s));
        list.append(li);
      }
      parts.push(el('p', fits.length === 1 ? 'One unit covers it:' : 'Cheapest units that cover it:', { className: 'sub-head' }), list);
    }
    out.replaceChildren(...parts);
  };
  // Typing in a row's numbers means you want it counted.
  form.addEventListener('input', (e) => { if (e.target.type === 'number') e.target.closest('.app-row').querySelector('[name=on]').checked = true; run(); });
  form.addEventListener('change', run);
  run();
});

// "Checked 3 h ago" from the exact time.
document.querySelectorAll('time[data-ago]').forEach((t) => {
  const h = (Date.now() - new Date(t.dateTime)) / 36e5;
  if (h < 0 || Number.isNaN(h)) return;
  t.textContent = h < 1 ? 'under an hour ago' : h < 24 ? `${Math.round(h)} h ago` : `${Math.round(h / 24)} d ago`;
  t.title = new Date(t.dateTime).toLocaleString();
});

// Count clicks through to stores (no-op without analytics).
document.addEventListener('click', (e) => {
  const link = e.target.closest?.('a[data-store]');
  if (link && window.gtag) gtag('event', 'store_click', { store: link.dataset.store, product: link.dataset.product });
});
