import test from "node:test";
import assert from "node:assert/strict";
import {
  start,
  act,
  auto,
  current,
  worth,
  price,
  tiles,
  change,
} from "../public/game.js";
import { handle } from "../rooms.js";

test("trades, cost basis and phase guards", () => {
  const g = start(),
    p = current(g),
    order = { type: "trade", i: 0, q: 5 };
  assert.throws(() => act(g, 1, order));
  for (const q of [-1, 0, 1.2, 50000])
    assert.throws(() => act(g, 0, { ...order, q }));
  act(g, 0, order);
  assert.equal(worth(g, p), 15000);
  assert.equal(p.cash, 15000 - price(g.stocks[0]) * 5);
  act(g, 0, { ...order, q: -3 });
  assert.equal(p.cost[0], 2 * price(g.stocks[0]));
  act(g, 0, { type: "roll" });
  assert.throws(() => act(g, 0, order));
  assert.throws(() => act(g, 0, { type: "roll" }));
});
test("deed, upgrade, rent, shield and forced liquidation", (t) => {
  t.mock.method(Math, "random", () => 0);
  const g = start(["a", "b"], 2);
  function land(id) {
    g.turn = id;
    g.players[id].pos = 0;
    g.phase = "roll";
    act(g, id, { type: "roll" });
  }
  for (let i = 1; i <= 3; i++) {
    land(0);
    act(g, 0, { type: "buy" });
    assert.equal(g.land[1].level, i);
    assert.equal(worth(g, g.players[0]), 15000);
  }
  land(0);
  assert.equal(g.phase, "end");
  const p = g.players[1];
  p.shield = 1;
  land(1);
  assert.equal(p.cash, 15000);
  land(1);
  assert.equal(p.cash, 13800);
  p.cash = 0;
  p.shares[0] = 15;
  land(1);
  assert.equal(p.cash, 60);
  g.land[27] = { owner: 1, level: 1 };
  land(1);
  assert.equal(p.cash, 1100);
  assert.equal(g.land[27], undefined);
  p.cash = 5;
  land(1);
  assert.equal(p.out, true);
  assert.equal(g.phase, "over");
});
test("100 complete games preserve balances, ownership and news direction", () => {
  for (let n = 0; n < 100; n++) {
    const g = start([], 2 + (n % 3), 10 + (n % 3) * 10);
    let actions = 0;
    while (g.phase !== "over") {
      assert.ok(actions++ < 400);
      auto(g);
      for (const p of g.players) {
        assert.ok(p.cash >= 0 && Number.isSafeInteger(p.cash));
        assert.ok(p.shares.every((x) => x >= 0));
        assert.ok(Number.isFinite(worth(g, p)));
      }
      for (const [i, l] of Object.entries(g.land))
        assert.ok(tiles[i].price && l.level <= 3 && !g.players[l.owner].out);
      assert.equal(g.headline.length, g.round);
      assert.equal(
        change(g.stocks[g.headline[0].i]).toFixed(1),
        g.headline[0].delta,
      );
    }
  }
});
test("room guards, competing joins, replay, reconnection and timeout", async () => {
  let r;
  const db = {
    read: () => structuredClone(r),
    save: (next, v) => {
      if ((r?.rev || 0) !== v) return false;
      r = structuredClone(next);
      return true;
    },
  };
  const call = (id, type, data = {}, now = 1) =>
    handle(
      db,
      {
        code: r?.code,
        rev: r?.rev,
        name: "p" + id,
        key: String(id).repeat(32),
        type,
        ...data,
      },
      now,
    );
  const first = await call(1, "create");
  assert.ok(!JSON.stringify(first).includes("key"));
  await Promise.all([call(2, "join"), call(3, "join")]);
  assert.equal(r.people.length, 3);
  const setting = { count: 3, limit: 10 };
  await assert.rejects(call(2, "start", setting));
  const a = await call(1, "start", setting);
  await assert.rejects(call(4, "join"));
  await assert.rejects(call(2, "roll"));
  const order = { q: 10, i: 0, rev: a.rev };
  const results = await Promise.allSettled([
    call(1, "trade", order),
    call(1, "trade", order),
  ]);
  assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal((await call(1, "join")).game.players[0].shares[0], 10);
  await call(2, "sync", {}, 100000);
  assert.equal(r.game.step, 1);
});

test("remote die records each journey, rejects reuse, and refills on completing a circuit", () => {
  const g = start(["a", "b"], 2),
    p = current(g);
  for (const i of [0, 7, 1.8, "4"])
    assert.throws(() => act(g, 0, { type: "remote", i }));
  act(g, 0, { type: "remote", i: 4 });
  assert.equal(p.pos, 4);
  assert.equal(p.remote, 0);
  assert.equal(g.journey.chosen, true);
  assert.equal(g.journey.die, 4);
  act(g, 0, { type: "end" });
  act(g, 1, { type: "remote", i: 1 });
  act(g, 1, { type: "end" });
  assert.throws(() => act(g, 0, { type: "remote", i: 4 }));
  p.pos = 27;
  delete p.remote;
  act(g, 0, { type: "remote", i: 2 });
  assert.equal(p.remote, 1);
  assert.equal(p.cash, 17000);
  assert.equal(g.journey.from, 27);
  assert.equal(g.journey.to, 1);
});
test("automatically sell multiple holdings when no one stock can cover the rent", () => {
  const g = start(["a", "b"], 2),
    p = current(g);
  p.cash = 0;
  p.shares = [1, 1, 1, 24];
  g.land[1] = { level: 3, owner: 1 };
  act(g, 0, { type: "remote", i: 1 });
  assert.equal(p.out, false);
  assert.equal(p.cash, 84 + 60 + 105 + 20 * 49 - 1200);
  assert.deepEqual(p.shares, [0, 0, 0, 4]);
  assert.equal(g.players[1].cash, 16200);
});
test("all 28 addresses are unique and do not occupy a walking tile", async () => {
  const { place } = await import("../scene/shapes.js");
  const { address } = await import("../scene/town.js");
  const cells = tiles.map((_, i) => place(i).slice(0, 2));
  const fronts = tiles.map((_, i) => address(i).slice(0, 2));
  assert.equal(
    new Set([...cells, ...fronts].map((v) => v.map(Math.round).join(","))).size,
    56,
  );
  for (let i = 0; i < 28; i++) {
    const [x, z] = cells[i],
      [u, v] = cells[(i + 1) % 28];
    assert.equal(Math.hypot(x - u, z - v), 3);
    assert.ok(fronts.every(([a, b]) => Math.hypot(a - x, b - z) > 2.5));
  }
});
