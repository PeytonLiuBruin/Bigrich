import {
  start,
  act,
  auto,
  check,
  current,
  openingDuration,
} from "./public/game.js";
import { idleDelay } from "./public/reactions.js";
import { randomInt, createHash } from "node:crypto";
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const expire = 24 * 3600 * 1000;
const safeName = (name) =>
  String(name || "")
    .replace(/[^\p{L}\p{N}_-]/gu, "")
    .slice(0, 8) || "富豪";
const view = (r, me, now) => ({
  code: r.code,
  rev: r.rev,
  me,
  people: r.people.map((p) => p.name),
  game: r.game,
  due: r.due,
  threw: r.thrown?.includes(me) ?? false,
  actionRev: r.actionRev ?? r.rev,
  openingMs: Math.max(0, (r.actedAt ?? now) - now),
  idleMs: Math.max(0, now - (r.actedAt ?? now)),
  tomatoes: (r.tomatoes ?? []).filter((t) => now - t.at < 8000),
});
function timer(r, now) {
  // Emoji reactions update storage, but only gameplay restarts the turn clock.
  r.actedAt = now;
  r.actionRev = r.rev + 1;
  r.thrown = [];
  const g = r.game;
  if (!g) r.tomatoes = [];
  if (!g || g.phase === "over") {
    r.due = 0;
    return;
  }
  const p = current(g);
  if (!p.bot) {
    r.due = now + 90000;
    return;
  }
  // A roll starts a new journey. Leave enough time for the slowest viewer to see it and read the result.
  const settled = g.phase === "end" && g.result !== g.journey?.note;
  const delay = g.phase === "roll" ? 2300 : settled ? 3300 : 5700 + g.die * 520;
  r.due = now + delay;
}
function add(r, key, name) {
  check(r.people.length < 4 && !r.game, "房间已满或已开局");
  let n = safeName(name);
  while (r.people.some((p) => p.name === n)) n += "2";
  r.people.push({ key, name: n });
}
export async function handle(db, b, now = Date.now()) {
  check(b && /^[a-f0-9]{32}$/.test(b.key), "身份无效");
  const key = createHash("sha256").update(b.key).digest("hex");
  const type = b.type;
  if (type === "create") {
    for (let tries = 0; tries < 4; tries++) {
      const code = Array.from(
        { length: 6 },
        () => alphabet[randomInt(alphabet.length)],
      ).join("");
      const r = { code, people: [], game: null, rev: 1, due: 0 };
      add(r, key, b.name);
      if (await db.save(r, 0, now + expire)) return view(r, 0, now);
    }
    check(false, "请重试");
  }
  check(/^[A-Z2-9]{6}$/.test(b.code), "请输入六位房间码");
  for (let n = 0; n < 5; n++) {
    const r = await db.read(b.code, now);
    check(r, "房间不存在或已过期");
    let me = r.people.findIndex((x) => x.key === key);
    if (type === "join") {
      if (me >= 0) return view(r, me, now);
      me = r.people.length;
      add(r, key, b.name);
    } else {
      check(me >= 0, "请重新加入房间");
      if (type === "leave" && !r.game) {
        r.people.splice(me, 1);
      } else if (type === "sync") {
        if (!r.due || now < r.due)
          return b.rev === r.rev ? { same: true } : view(r, me, now);
        auto(r.game);
        timer(r, now);
      } else {
        const fresh =
          b.rev === r.rev ||
          (r.game &&
            Number.isInteger(b.rev) &&
            b.rev >= r.actionRev &&
            b.rev < r.rev);
        check(fresh, "棋局已更新，请重试");
        if (type === "tomato") {
          check(
            r.game &&
              r.game.phase !== "over" &&
              me !== r.game.turn &&
              !r.game.players[me].out,
            "请在等待时丢番茄",
          );
          check(now - r.actedAt >= idleDelay && now < r.due, "对方还在行动");
          check(!r.thrown.includes(me), "这次已经催过啦");
          r.thrown.push(me);
          r.tomatoes = [
            ...(r.tomatoes ?? []).slice(-5),
            { id: r.rev + 1, from: me, to: r.game.turn, at: now },
          ];
        } else if (type === "start") {
          check(me === 0 && !r.game);
          check(
            Number.isInteger(b.count) &&
              b.count >= Math.max(r.people.length, 2) &&
              b.count <= 4,
          );
          check([10, 20, 30].includes(b.limit));
          r.game = start(
            r.people.map((p) => p.name),
            b.count,
            b.limit,
          );
        } else if (type === "again") {
          check(me === 0 && r.game?.phase === "over");
          r.game = null;
        } else {
          check(r.game && me === r.game.turn, "请等待你的回合");
          check(!(now < r.actedAt), "正在决定先后顺序");
          act(r.game, me, b);
        }
        if (type !== "tomato")
          timer(r, type === "start" ? now + openingDuration : now);
      }
    }
    const old = r.rev++;
    if (await db.save(r, old, now + expire))
      return type === "leave" ? { left: true } : view(r, me, now);
  }
  check(false, "房间忙，请重试");
}
export async function request(db, body) {
  try {
    if (body.length > 1024) throw Error("请求过长");
    return await handle(db, JSON.parse(body));
  } catch (e) {
    if (/^[\u4e00-\u9fff，]+$/.test(e.message)) return { error: e.message };
    console.error(e.name, e.code);
    return { error: "房间暂时不可用，请稍后重试" };
  }
}
