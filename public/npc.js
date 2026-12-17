// Local Monte Carlo risk model. Estimate liquidity needs over the next two throws.
const strategy = [
  { reserve: 700, risk: 0.23, trend: 0.15 },
  { reserve: 350, risk: 0.36, trend: 1 },
  { reserve: 1900, risk: 0.12, trend: 0 },
  { reserve: 950, risk: 0.27, trend: -1 },
];
export function decide(g, p, quote, tiles) {
  const { reserve, risk, trend } = strategy[p.id];
  const losses = [];
  for (let n = 0; n < 96; n++) {
    let pos = p.pos,
      loss = 0,
      shield = p.shield;
    for (let k = 0; k < Math.min(2, g.limit - g.round + 1); k++) {
      pos += Math.floor(Math.random() * 6) + 1;
      if (pos >= tiles.length) {
        pos -= tiles.length;
        loss -= 2000;
      }
      const lot = g.land[pos];
      if (lot && lot.owner !== p.id) {
        if (shield) shield--;
        else loss += tiles[pos].price * [0, 0.42, 0.88, 1.5][lot.level];
      }
    }
    losses.push(loss);
  }
  const needed =
    Math.max(0, losses.sort((a, b) => a - b)[Math.floor(96 * (1 - risk))]) +
    reserve;
  if (g.phase === "offer") {
    return (
      p.cash >= quote && (p.cash >= quote + needed * 0.6 || g.round === g.limit)
    );
  }
  const ranked = g.stocks
    .map(({ h }, i) => {
      const value = h.at(-1),
        momentum = value / h.at(-2) - 1;
      return {
        i,
        value,
        score:
          trend * momentum +
          Math.random() * 0.055 -
          (p.shares[i] * value) / 130000,
      };
    })
    .sort((a, b) => b.score - a.score);
  const sell = ranked.findLast((x) => p.shares[x.i] > 0);
  if (sell && (p.cash < needed + 1600 || sell.score < -0.06))
    return { i: sell.i, q: -p.shares[sell.i] };
  const best = ranked[0],
    q = Math.floor(((p.cash - needed - 1700) * risk) / best.value);
  if (q > 0 && g.round < g.limit) return { i: best.i, q };
}

// A card is valuable when a forced stop or a large rent bill is ahead.
export function chooseDie(g, p, tiles) {
  if (!(p.remote ?? 1)) return null;
  const { risk, reserve } = strategy[p.id];
  let danger = 0,
    best = -Infinity,
    chosen = null;
  for (let i = 1; i <= 6; i++) {
    const pos = (p.pos + i) % tiles.length,
      t = tiles[pos],
      lot = g.land[pos];
    const due =
      lot && lot.owner !== p.id && !p.shield
        ? t.price * [0, 0.42, 0.88, 1.5][lot.level]
        : 0;
    const blocked = g.round < g.limit && ["jail", "hospital"].includes(t.type);
    if (blocked || due > p.cash * risk) danger++;
    const upside =
      lot?.owner === p.id && lot.level < 3 && p.cash > t.price / 2 + reserve
        ? t.price * 0.5
        : !lot && t.price && p.cash > t.price + reserve
          ? t.price * risk
          : ({ gift: 730, rest: 600, bull: 650, luck: 50, warp: -150 }[
              t.type
            ] ?? 0);
    const score =
      (pos < p.pos ? 2000 : 0) + upside - due - (blocked ? 2000 : 0);
    if (score > best) {
      best = score;
      chosen = i;
    }
  }
  return danger || g.round === g.limit || p.remote === 2 ? chosen : null;
}
export function shouldPay(p, cost, g) {
  const { reserve, risk } = strategy[p.id];
  return (
    p.cash >= cost + reserve &&
    (g.round + 1 < g.limit || cost <= p.cash * risk * 0.65)
  );
}
