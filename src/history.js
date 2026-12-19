// Price history: { id: [["2026-12-19", 1199], ["2027-01-04", 999], ...] }.
// A line is added only when the price changes, so each entry is the day a price began.
export const KEEP_DAYS = 400;

export function record(history, items, date) {
  const next = structuredClone(history);
  for (const [id, { price }] of Object.entries(items)) {
    const days = (next[id] ??= []);
    const last = days.at(-1);
    if (last?.[0] === date) last[1] = price;
    else if (!last || last[1] !== price) days.push([date, price]);
    const cutoff = new Date(Date.parse(date) - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
    while (days.length > 1 && days[1][0] < cutoff) days.shift();
  }
  return next;
}

// What to say about today's price, once there are two weeks of history to go on.
export function verdict(days, price, today) {
  if (!days?.length || (Date.parse(today) - Date.parse(days[0][0])) / 864e5 < 14) return null;
  const all = days.map((d) => d[1]);
  const low = Math.min(...all), high = Math.max(...all);
  if (low === high) return { low, high, text: 'No change since we began tracking' };
  if (price <= low) return { low, high, text: 'Lowest price we have seen' };
  return { low, high, text: `Has been as low as $${low.toLocaleString('en-US')}` };
}
