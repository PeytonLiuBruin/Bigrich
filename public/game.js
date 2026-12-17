import { decide, chooseDie, shouldPay } from "./npc.js";

export const tiles = [
  ["起点", "start"],
  ["奶茶街", 800],
  ["面包坊", 950],
  ["奇遇", "luck"],
  ["樱花巷", 1100],
  ["猫咪町", 1250],
  ["红包", "gift"],
  ["甜甜圈", 1300],
  ["交易所", "bull"],
  ["椰子湾", 1400],
  ["冲浪店", 1500],
  ["监狱", "jail"],
  ["珊瑚岛", 1650],
  ["帆船港", 1800],
  ["度假村", "rest"],
  ["星光城", 2000],
  ["云端塔", 2150],
  ["红包", "gift"],
  ["彩虹桥", 2250],
  ["奇遇", "luck"],
  ["月亮湾", 2400],
  ["不夜城", 2600],
  ["传送门", "warp"],
  ["熊猫园", 2750],
  ["竹林街", 2850],
  ["医院", "hospital"],
  ["黄金港", 3000],
  ["首富路", 3200],
].map(([name, n], i) => ({
  name,
  price: Number(n) || 0,
  type: typeof n === "number" ? "land" : n,
  zone: i < 8 ? 0 : i < 14 ? 1 : i < 22 ? 2 : 3,
}));
export const stops = {
  jail: {
    name: "监狱",
    action: "保释",
    fee: 800,
    wait: "服刑",
    exit: "刑满释放",
  },
  hospital: {
    name: "医院",
    action: "加急治疗",
    fee: 500,
    wait: "住院",
    exit: "康复出院",
  },
};
export const names = ["小橘", "阿柴", "团团", "桃子"];
export const styles = ["机灵", "进取", "稳健", "逆向"];
const stocks = [
  ["喵喵科技", [70, 73, 72, 76, 73, 74, 79, 78, 80, 79, 84]],
  ["汪汪食品", [71, 69, 70, 65, 68, 66, 65, 62, 63, 62, 60]],
  ["星际航运", [90, 95, 91, 93, 99, 97, 101, 103, 100, 103, 105]],
  ["椰岛地产", [61, 60, 56, 57, 58, 54, 56, 53, 52, 53, 49]],
];
const news = [
  [
    "喵喵科技发布猫语翻译器，首批产品被铲屎官抢空！",
    "猫语翻译器只会说「加餐」，退货申请堆成山！",
    "程序猫踩出新算法，喵喵科技喜获专利！",
    "激光笔引发全员追光，喵喵科技宣布延期交货。",
  ],
  [
    "汪汪食品推出会唱歌的饼干，排队排到隔壁市！",
    "新品「空气薯片」真的只有空气，汪汪食品紧急召回。",
    "狗狗选出年度金骨头奖，汪汪食品包揽前三！",
    "试吃员把样品吃光，汪汪食品新品发布会取消。",
  ],
  [
    "星际航运开通月球外卖，第一单是两碗螺蛳粉！",
    "一只橘猫压住发射键，星际航运全线晚点。",
    "星际航运拿下火星快递大单，包邮区再扩大！",
    "导航把飞船带进洗车房，星际航运维修费暴涨。",
  ],
  [
    "椰岛地产推出海景树屋，松鼠连夜签约！",
    "椰岛地产样板间被螃蟹占领，看房请穿铁鞋。",
    "椰岛地产挖出天然温泉，房客带着鸭子来了！",
    "海景房涨潮变潜水房，椰岛地产被迫送泳圈。",
  ],
];
const gifts = [
  ["捡到财神爷的回头红包", 880],
  ["直播打呼噜，观众疯狂打赏", 760],
  ["靠发呆赢得冷静大赛", 650],
  ["奶茶店认你当吉祥物", 560],
  ["一张表情包收了版权费", 990],
  ["秃头海鸥送来假发代言费", 820],
  ["抽中锦鲤的年终奖", 1200],
  ["替外星人指路收到小费", 680],
];
const events = [
  ["冒充财神爷收过路费，被押到监狱", "jail"],
  ["骑购物车漂移翻车，送往医院", "hospital"],
  ["给鸽子办婚礼，随了份子钱", -400],
  ["被扫地机器人追尾，收到赔偿", 650],
  ["买了隐形雨伞，没找到伞", -350],
  ["参加反向跑步赛，倒着拿了冠军", 780],
  ["帮猫老板代班，被扣摸鱼费", -480],
  ["冰箱里的剩菜申请了专利", 920],
  ["手机掉进火锅，加了份维修套餐", -700],
  ["跟海豚对唱，拿下出场费", 880],
  ["上厕所忘关直播，紧急公关", -520],
  ["打喷嚏吹散乌云，获得晴天奖", 500],
  ["和影子吵架，付了调解费", -300],
  ["钱包长腿跑了，悬赏找回", -600],
  ["乌龟代驾迟到，平台送券", "shield"],
  ["吹牛吹出热气球，搭便车到起点", "home"],
  ["鸭子军团包场，送你免租金牌", "shield"],
  ["外星人把你传回起点", "home"],
  ["路演大获成功，获赠 10 股", "shares"],
  ["破解了猫爪保险箱，获赠 10 股", "shares"],
  ["财神打盹，多发一次分红", "bonus"],
  ["楼下奶茶爆火，名下地产收分红", "bonus"],
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const current = (g) => g.players[g.turn];
export const price = (s) => s.h.at(-1);
export const change = (s) => (price(s) / s.h.at(-2) - 1) * 100;
export const levelCost = (i) => Math.ceil(tiles[i].price / 2);
export const rent = (g, i) =>
  Math.round(tiles[i].price * [0, 0.42, 0.88, 1.5][g.land[i]?.level || 0]);
export const lots = (g, id) =>
  tiles.map((_, i) => i).filter((i) => g.land[i]?.owner === id);
export const portfolio = (g, p) =>
  p.shares.reduce((v, n, i) => v + n * price(g.stocks[i]), 0);
export function worth(g, p) {
  return (
    p.cash +
    portfolio(g, p) +
    lots(g, p.id).reduce(
      (v, i) => v + tiles[i].price + (g.land[i].level - 1) * levelCost(i),
      0,
    )
  );
}
export function player(id, name, bot = false) {
  return {
    id,
    name,
    bot,
    pos: 0,
    cash: 15000,
    shares: [0, 0, 0, 0],
    cost: [0, 0, 0, 0],
    shield: 0,
    remote: 1,
    stay: null,
    out: false,
  };
}
export const openingDuration = 4500;
export const turnOrder = (g) => g.order ?? g.players.map((p) => p.id);

function drawOrder(players) {
  const rolls = players.map(() => [1 + Math.floor(Math.random() * 6)]);
  for (let n = 1; n <= 6; n++) {
    const tied = rolls.filter((d) => d[0] === n);
    if (tied.length < 2) continue;
    // Redraw duplicate tie-breaks within each group. No seat wins by default.
    const faces = [1, 2, 3, 4, 5, 6];
    for (const dice of tied)
      dice.push(faces.splice(Math.floor(Math.random() * faces.length), 1)[0]);
  }
  const order = players
    .map((p) => p.id)
    .sort((a, b) => rolls[b][0] - rolls[a][0] || rolls[b][1] - rolls[a][1]);
  return { order, rolls };
}
export function start(humans = [names[0]], count = 4, limit = 20) {
  const players = Array.from({ length: count }, (_, i) =>
    player(i, humans[i] || names[i], i >= humans.length),
  );
  const { order, rolls } = drawOrder(players);
  const g = {
    players,
    order,
    rolls,
    round: 1,
    limit,
    turn: order[0],
    land: {},
    phase: "roll",
    die: 0,
    step: 0,
    headline: [],
    log: [],
    result: "",
    stocks: stocks.map(([name, h]) => ({ name, h: h.slice() })),
  };
  headline(g, 0, 0);
  log(g, "开局！每人获得 15,000 金币");
  return g;
}
function headline(g, i, j) {
  g.headline.unshift({
    round: g.round,
    text: news[i][j],
    i,
    delta: change(g.stocks[i]).toFixed(1),
  });
}
function open(g) {
  const i = pick([0, 1, 2, 3]),
    j = pick([0, 1, 2, 3]);
  g.stocks.forEach((s, k) => {
    const drift =
      i === k
        ? (j % 2 ? -1 : 1) * (0.08 + Math.random() * 0.14)
        : Math.random() * 0.16 - 0.08;
    s.h.push(Math.max(8, Math.round(price(s) * (1 + drift))));
    if (s.h.length > 24) s.h.shift();
  });
  headline(g, i, j);
  log(
    g,
    "股市开盘 · " +
      g.stocks[i].name +
      " " +
      (j % 2 ? "" : "＋") +
      g.headline[0].delta +
      "%",
  );
}
export function log(g, text) {
  g.log.unshift({ round: g.round, text });
  g.log.length = Math.min(g.log.length, 70);
}
export function check(ok, message = "操作无效") {
  if (!ok) throw new Error(message);
}
function finish(g) {
  g.phase = "over";
  log(g, "本局结束，按总资产排名");
}
function next(g) {
  g.skipped = [];
  const order = turnOrder(g);
  let i = order.indexOf(g.turn);
  while (true) {
    i = (i + 1) % order.length;
    g.turn = order[i];
    if (i === 0) {
      if (g.round >= g.limit) return finish(g);
      g.round++;
      open(g);
    }
    const p = current(g);
    if (p.out) continue;
    if (!p.stay) break;
    const stop = stops[p.stay];
    p.stay = null;
    const msg = p.name + " " + stop.wait + "停一回合，" + stop.exit;
    g.skipped.push(msg);
    log(g, msg);
  }
  g.phase = "roll";
  g.die = 0;
  g.result = "";
}
function trade(g, p, i, q) {
  check(
    Number.isInteger(i) &&
      i >= 0 &&
      i < 4 &&
      Number.isSafeInteger(q) &&
      q !== 0,
  );
  let total = price(g.stocks[i]) * q;
  check(q >= -p.shares[i] && (q < 0 || total <= p.cash), "现金或持仓不足");
  p.cost[i] =
    q > 0 ? p.cost[i] + total : (p.cost[i] * (p.shares[i] + q)) / p.shares[i];
  p.shares[i] += q;
  p.cash -= total;
  log(
    g,
    p.name +
      (q > 0 ? " 买入 " : " 卖出 ") +
      Math.abs(q) +
      " 股" +
      g.stocks[i].name,
  );
}
function liquidate(g, p) {
  for (let i = 0; i < 4 && p.cash < 0; i++) {
    let n = Math.min(p.shares[i], Math.ceil(-p.cash / price(g.stocks[i])));
    if (n) trade(g, p, i, -n);
  }
  for (const i of lots(g, p.id)) {
    if (p.cash >= 0) break;
    const cash = Math.floor(
      (tiles[i].price + (g.land[i].level - 1) * levelCost(i)) * 0.7,
    );
    log(g, p.name + " 变卖" + tiles[i].name + " ＋" + cash);
    delete g.land[i];
    p.cash += cash;
  }
  if (p.cash < 0) {
    p.cash = 0;
    p.out = true;
    log(g, p.name + " 破产离场");
    if (g.players.filter((x) => !x.out).length < 2) finish(g);
  }
}
function arrive(g, p, type) {
  const stop = stops[type];
  p.pos = tiles.findIndex((t) => t.type === type);
  if (g.round >= g.limit) return "最后一轮，免停留";
  g.phase = "stay";
  return stop.wait + "停一回合，或" + stop.fee + "金币" + stop.action;
}
function event(g, p, [text, value]) {
  if (stops[value]) return text + " · " + arrive(g, p, value);
  if (value === "bonus") value = 400 + lots(g, p.id).length * 180;
  if (value === "shield") {
    p.shield++;
    return text + " · 免租一次";
  }
  if (value === "home") {
    p.pos = 0;
    value = 2000;
  }
  if (value === "shares") {
    const i = pick([0, 1, 2, 3]);
    p.shares[i] += 10;
    return text + g.stocks[i].name;
  }
  p.cash += value;
  return text + " " + (value > 0 ? "＋" : "−") + Math.abs(value);
}
export function offer(g) {
  const i = current(g).pos;
  return g.land[i] ? levelCost(i) : tiles[i].price;
}
function roll(g, p, chosen) {
  const from = p.pos;
  g.step++;
  g.phase = "end";
  g.die = chosen ?? 1 + Math.floor(Math.random() * 6);
  const end = p.pos + g.die;
  if (end >= tiles.length) {
    p.cash += 2000;
    p.remote = Math.min(2, (p.remote ?? 1) + 1);
    log(g, p.name + " 经过起点 ＋2,000 · 补充遥控骰");
  }
  p.pos = end % tiles.length;
  let t = tiles[p.pos],
    note = "";
  if (t.type === "warp") {
    p.pos = pick(
      tiles.map((t, i) => (t.price ? i : null)).filter((i) => i !== null),
    );
    t = tiles[p.pos];
    note = "穿越到";
  }
  let l = g.land[p.pos];
  if (t.price) {
    note += t.name;
    if (!l || (l.owner === p.id && l.level < 3)) {
      g.phase = "offer";
      note += l ? " · 可升级" : " · 可购买";
    } else if (l.owner !== p.id) {
      let owner = g.players[l.owner],
        due = rent(g, p.pos);
      if (p.shield) {
        p.shield--;
        note += " · 金牌免租！";
      } else {
        p.cash -= due;
        const available =
          p.cash +
          portfolio(g, p) +
          lots(g, p.id).reduce(
            (n, i) =>
              n +
              Math.floor(
                (tiles[i].price + (g.land[i].level - 1) * levelCost(i)) * 0.7,
              ),
            0,
          );
        due += Math.min(0, available);
        owner.cash += due;
        note += " · 付给" + owner.name + " 租金 " + due;
      }
    } else note += " · 已满级";
  } else if (stops[t.type]) note = arrive(g, p, t.type);
  else if (t.type === "luck" || t.type === "gift")
    note = event(g, p, pick(t.type === "luck" ? events : gifts));
  else if (t.type === "bull")
    note = event(g, p, ["交易所送出 10 股", "shares"]);
  else if (t.type === "rest") note = event(g, p, ["带薪度假", 600]);
  else note = "抵达起点 ＋2,000";
  g.journey = {
    step: g.step,
    id: p.id,
    from,
    to: p.pos,
    die: g.die,
    chosen: !!chosen,
    note,
  };
  g.result = note;
  log(g, p.name + " 掷出 " + g.die + " · " + note);
  liquidate(g, p);
  if (p.out && g.phase !== "over") next(g);
}
export function act(g, id, { type, i, q }) {
  const p = current(g);
  check(id === p.id && g.phase !== "over", "请等待你的回合");
  if (type === "trade" && g.phase === "roll") trade(g, p, i, q);
  else if (type === "roll" && g.phase === "roll") roll(g, p);
  else if (type === "remote" && g.phase === "roll") {
    check(
      Number.isInteger(i) && i >= 1 && i <= 6 && (p.remote ?? 1) > 0,
      "遥控骰不可用",
    );
    p.remote = (p.remote ?? 1) - 1;
    log(g, p.name + " 使用遥控骰 · " + i + " 点");
    roll(g, p, i);
  } else if (g.phase === "stay" && (type === "pay" || type === "wait")) {
    const kind = tiles[p.pos].type,
      stop = stops[kind];
    if (type === "pay") {
      check(p.cash >= stop.fee, "现金不足");
      p.cash -= stop.fee;
      g.result = stop.action + "成功 −" + stop.fee + " · 下轮正常行动";
    } else {
      p.stay = kind;
      g.result = stop.wait + " · 下轮暂停行动";
    }
    log(g, p.name + " " + g.result);
    g.phase = "end";
  } else if (type === "buy" && g.phase === "offer") {
    const cost = offer(g),
      l = g.land[p.pos];
    check(p.cash >= cost, "现金不足");
    p.cash -= cost;
    g.land[p.pos] = { owner: id, level: (l?.level || 0) + 1 };
    g.result = (l ? "升级" : "买下") + tiles[p.pos].name + " −" + cost;
    log(g, p.name + " " + g.result);
    g.phase = "end";
  } else if (type === "end" && ["end", "offer"].includes(g.phase)) next(g);
  else check(false, "当前阶段无法执行此操作");
}
export function auto(g) {
  const p = current(g),
    id = p.id;
  if (g.phase === "roll") {
    const order = decide(g, p, offer(g), tiles);
    if (order) act(g, id, { type: "trade", ...order });
    const i = p.bot ? chooseDie(g, p, tiles) : null;
    act(g, id, i ? { type: "remote", i } : { type: "roll" });
  } else if (g.phase === "stay") {
    const cost = stops[tiles[p.pos].type].fee;
    act(g, id, { type: shouldPay(p, cost, g) ? "pay" : "wait" });
  } else if (g.phase === "offer" && decide(g, p, offer(g), tiles))
    act(g, id, { type: "buy" });
  else act(g, id, { type: "end" });
}
