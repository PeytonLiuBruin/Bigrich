import test from "node:test";
import assert from "node:assert/strict";
import {
  start,
  openingDuration,
  turnOrder,
  act,
  auto,
  current,
  worth,
  price,
  tiles,
  change,
} from "../public/game.js";
import { handle } from "../rooms.js";

// Keep fixed seats for scenarios that refer to specific owners and balances.
function seatOrder(t) {
  t.mock.method(Math, "random", () => 0.99);
}

test("trades, cost basis and phase guards", (t) => {
  seatOrder(t);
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
test("room guards, competing joins, replay, reconnection and timeout", async (t) => {
  seatOrder(t);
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
      r?.game ? now + openingDuration : now,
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

test("remote die records each journey, rejects reuse, and refills on completing a circuit", (t) => {
  seatOrder(t);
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
test("automatically sell multiple holdings when no one stock can cover the rent", (t) => {
  seatOrder(t);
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

test("hospital and jail only charge on payment and enforce a single skip", (t) => {
  seatOrder(t);
  for (const [to, kind, fee] of [
    [11, "jail", 800],
    [25, "hospital", 500],
  ]) {
    const g = start(["a", "b"], 2),
      p = g.players[0],
      b = g.players[1];
    p.pos = to - 1;
    p.cash = fee - 1;
    act(g, 0, { type: "remote", i: 1 });
    assert.equal(tiles[p.pos].type, kind);
    assert.equal(g.phase, "stay");
    for (const type of ["pay", "roll", "buy", "end", "trade"])
      assert.throws(() => act(g, 0, { type }));
    assert.equal(p.cash, fee - 1);
    act(g, 0, { type: "wait" });
    assert.equal(p.stay, kind);
    act(g, 0, { type: "end" });
    b.pos = to - 1;
    act(g, 1, { type: "remote", i: 1 });
    act(g, 1, { type: "pay" });
    assert.equal(b.cash, 15000 - fee);
    assert.throws(() => act(g, 1, { type: "pay" }));
    act(g, 1, { type: "end" });
    assert.equal(g.round, 2);
    assert.equal(g.turn, 1);
    assert.equal(p.stay, null);
    assert.equal(g.skipped.length, 1);
    auto(g);
    while (g.turn === 1) auto(g);
    assert.equal(g.round, 3);
    assert.equal(g.turn, 0);
  }
});
test("unattended bots make their own decisions during forced stops", (t) => {
  seatOrder(t);
  for (const cash of [0, 15000]) {
    const g = start([], 2);
    g.players[0].pos = 10;
    g.players[0].cash = cash;
    act(g, 0, { type: "remote", i: 1 });
    auto(g);
    assert.equal(g.phase, "end");
    assert.equal(current(g).stay, cash === 0 ? "jail" : null);
    auto(g);
    assert.equal(g.turn, 1);
  }
  const g = start(["a"], 2, 1);
  current(g).pos = 24;
  act(g, 0, { type: "remote", i: 1 });
  assert.equal(g.phase, "end");
  assert.throws(() => act(g, 0, { type: "pay" }));
});
test("server rejects human actions on bot seats and auto-plays a complete turn", async (t) => {
  seatOrder(t);
  let room;
  const db = {
    read: () => structuredClone(room),
    save: (r) => {
      room = structuredClone(r);
      return true;
    },
  };
  const call = (type, data = {}, now = room?.game ? 1 + openingDuration : 1) =>
    handle(
      db,
      { code: room?.code, rev: room?.rev, key: "1".repeat(32), type, ...data },
      now,
    );
  await call("create");
  await call("start", { count: 2, limit: 10 });
  await call("remote", { i: 1 });
  await call("end");
  for (const type of ["advance", "roll", "remote", "buy", "wait", "end"])
    await assert.rejects(call(type, { i: 1 }));
  for (let j = 0; j < 3 && room.game.turn === 1; j++)
    await call("sync", {}, room.due);
  assert.equal(room.game.turn, 0);
  assert.equal(room.game.step, 2);
});
test("dice rotate even with reduced motion, fit phones and settle on every requested value", async () => {
  const { PerspectiveCamera, Vector3 } = await import("three");
  const { dice } = await import("../scene/cast.js");
  const parent = new PerspectiveCamera(36, 1, 0.1, 100);
  const roll = dice(parent),
    root = parent.children[0];
  const normals = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  for (const reduced of [true, false])
    for (let n = 1; n <= 6; n++) {
      roll(n, 0.22, 390, 844, reduced);
      const start = root.quaternion.clone();
      roll(n, 0.55, 390, 844, reduced);
      assert.ok(start.angleTo(root.quaternion) > 0.2);
      assert.ok((root.scale.x * 844) / (2 * 2.6 * Math.tan(Math.PI / 10)) < 51);
      roll(n, 0.83, 390, 844, reduced);
      assert.ok(
        new Vector3(...normals[n - 1]).applyQuaternion(root.quaternion).z >
          0.999,
      );
      roll(n, 1);
      assert.equal(root.visible, false);
    }
});

test("tomatoes are limited to idle opponents and never invalidate a concurrent move", async (t) => {
  seatOrder(t);
  let room;
  const db = {
    read: () => structuredClone(room),
    save: (r, rev) => {
      if ((room?.rev || 0) !== rev) return false;
      room = structuredClone(r);
      return true;
    },
  };
  const call = (id, type, now = 0, data = {}) =>
    handle(
      db,
      {
        key: String(id).repeat(32),
        code: room?.code,
        rev: room?.rev,
        type,
        ...data,
      },
      room?.game ? now + openingDuration : now,
    );
  await call(1, "create");
  await call(2, "join");
  await call(3, "join");
  await assert.rejects(call(2, "tomato", 5000));
  const initial = await call(1, "start", 100, { count: 3, limit: 10 });
  await assert.rejects(call(1, "roll", 99), /正在决定先后顺序/);
  await assert.rejects(call(2, "tomato", 5099));
  await assert.rejects(call(1, "tomato", 5100));
  const [a, b] = await Promise.all([
    call(2, "tomato", 5100),
    call(3, "tomato", 5100),
  ]);
  assert.ok(a.threw && b.threw);
  assert.equal(room.tomatoes.length, 2);
  assert.equal(room.due, initial.due);
  assert.deepEqual(room.game, initial.game);
  await assert.rejects(call(2, "tomato", 12000));
  const trade = { rev: initial.rev, i: 0, q: 1 };
  const updated = await call(1, "trade", 12000, trade);
  assert.equal(updated.idleMs, 0);
  await assert.rejects(call(1, "trade", 12001, trade));
  await assert.rejects(call(2, "tomato", 16999));
  await assert.rejects(call(2, "tomato", 17000, { rev: a.rev }));
  const again = await call(2, "tomato", 17000);
  assert.equal(again.tomatoes.length, 1);
  assert.equal(again.tomatoes[0].to, 0);
  await call(1, "remote", 17100, { rev: updated.rev, i: 1 });
  await call(1, "end", 17500);
  await assert.rejects(call(2, "tomato", 22500));
  assert.equal((await call(1, "tomato", 22500)).tomatoes.at(-1).to, 1);
});

test("each bot has a distinct audio pack and situational lines", async (t) => {
  seatOrder(t);
  const { actorLine } = await import("../public/reactions.js");
  const { lines } = await import("../public/lines.js");
  const g = start();
  assert.equal(actorLine(g), "");
  for (const id of [1, 2, 3]) {
    g.turn = id;
    const p = current(g);
    const spoken = new Set();
    function hear(phase, pos, result = "") {
      Object.assign(g, { phase, result });
      p.pos = pos;
      const line = actorLine(g);
      assert.equal(lines[line][3], "actor" + id);
      spoken.add(lines[line][2]);
    }
    for (g.round = 1; g.round <= 5; g.round++) {
      hear("roll", 0);
      hear("offer", 1);
      hear("end", 1, "买下奶茶街");
      hear("end", 1, "付给我 租金 300");
    }
    g.land[1] = { owner: id, level: 1 };
    hear("offer", 1);
    delete g.land[1];
    hear("end", 1, "升级奶茶街");
    hear("end", 1, "金牌免租");
    hear("stay", 11);
    hear("stay", 25);
    hear("end", 25, "加急治疗成功 −500");
    p.stay = "jail";
    hear("end", 11, "服刑");
    hear("end", 6, "红包 ＋100");
    hear("end", 3, "奇遇 −300");
    hear("end", 8, "送出 10 股");
    assert.equal(spoken.size, 22);
  }
});
test("a higher die wins, tied dice use a separate roll and keep stable seat IDs", (t) => {
  const draws = [0.01, 0.95, 0.36, 0.91, 0.02, 0.94];
  t.mock.method(Math, "random", () => draws.shift() ?? 0.3);
  const g = start(["A", "B", "C", "D"], 4, 2);
  assert.deepEqual(g.rolls, [[1], [6, 1], [3], [6, 6]]);
  assert.deepEqual(g.order, [3, 1, 2, 0]);
  assert.equal(g.turn, 3);
  assert.equal(g.step, 0);
  assert.equal(g.die, 0);
  assert.ok(
    g.players.every((p, i) => p.pos === 0 && p.remote === 1 && p.id === i),
  );
  assert.throws(() => act(g, 0, { type: "roll" }));
  for (const id of [3, 1, 2, 0]) {
    assert.equal(g.turn, id);
    assert.equal(g.round, 1);
    act(g, id, { type: "remote", i: 1 });
    act(g, id, { type: "end" });
  }
  assert.equal(g.turn, 3);
  assert.equal(g.round, 2);
  assert.equal(g.headline.length, 2);
  assert.equal(g.headline[0].round, 2);
});
test("out players and missed turns wrap once per dice order, including before the first seat", (t) => {
  t.mock.method(Math, "random", () => 0);
  const g = start(["A", "B", "C", "D"], 4, 2);
  assert.deepEqual(g.order, [3, 2, 1, 0]);
  assert.equal(new Set(g.rolls.map((r) => r[1])).size, 4);
  g.players[2].out = true;
  g.players[1].stay = "jail";
  act(g, 3, { type: "remote", i: 1 });
  act(g, 3, { type: "end" });
  assert.equal(g.turn, 0);
  assert.equal(g.round, 1);
  assert.equal(g.skipped.length, 1);
  g.players[3].stay = "hospital";
  act(g, 0, { type: "remote", i: 1 });
  act(g, 0, { type: "end" });
  assert.equal(g.turn, 1);
  assert.equal(g.round, 2);
  assert.equal(g.headline.length, 2);
  for (const id of [1, 0]) {
    act(g, id, { type: "roll" });
    act(g, id, { type: "end" });
  }
  assert.equal(g.phase, "over");
  assert.equal(g.round, 2);
  assert.equal(g.headline.length, 2);
  delete g.order;
  delete g.rolls;
  assert.deepEqual(turnOrder(g), [0, 1, 2, 3]);
});
test("server shares the opening result and starts the first bot clock after the reveal", async (t) => {
  t.mock.method(Math, "random", () => 0);
  let room;
  const db = {
    read: () => structuredClone(room),
    save: (r) => {
      room = structuredClone(r);
      return true;
    },
  };
  const call = (type, now = 100) =>
    handle(
      db,
      {
        type,
        key: "1".repeat(32),
        code: room?.code,
        rev: room?.rev,
        count: 2,
        limit: 10,
        order: [0, 1],
      },
      now,
    );
  await call("create");
  const view = await call("start");
  assert.deepEqual(view.game.order, [1, 0]);
  assert.equal(view.openingMs, openingDuration);
  assert.equal(view.due, 100 + openingDuration + 2300);
  const resume = await call("join", 1100);
  assert.deepEqual(resume.game.rolls, view.game.rolls);
  assert.equal(resume.openingMs, openingDuration - 1000);
  await call("sync", view.due);
  assert.equal(room.game.step, 1);
  assert.equal(room.game.journey.id, 1);
});
