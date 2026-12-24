// What stars open, in order. Pure data, so it also loads in Node. need is the star total that opens it.
export const PRIZES = [
  ['ball', 'catseye', 'Cat’s eye', 3], ['trail', 'stardust', 'Stardust', 7], ['ball', 'melon', 'Little watermelon', 12], ['trail', 'bubbles', 'Soap bubbles', 18],
  ['ball', 'earth', 'Tiny planet', 25], ['room', 'candy', 'Sweet shop', 33], ['ball', 'eye', 'Peeping eyeball', 42], ['trail', 'notes', 'Humming tune', 51],
  ['ball', 'galaxy', 'Pocket galaxy', 61], ['trail', 'comet', 'Comet tail', 72], ['ball', 'lava', 'Molten core', 84], ['room', 'moon', 'Moon base', 97],
  ['ball', 'disco', 'Mirror ball', 111], ['trail', 'rainbow', 'Rainbow ribbon', 125], ['ball', 'gold', 'Solid gold', 140],
].map(([kind, key, n, need]) => ({ kind, key, n, need }));
/* true when the prize is open; things that are not prizes are always open */
export const has = (t, kind, key) => { const p = PRIZES.find(q => q.kind === kind && q.key === key); return !p || t >= p.need; };
export const nextPrize = t => PRIZES.find(p => p.need > t) || null;
export const wonBetween = (a, b) => PRIZES.filter(p => p.need > a && p.need <= b);
