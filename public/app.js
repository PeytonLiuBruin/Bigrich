import {
  start,
  tiles,
  act,
  auto,
  current,
  styles,
  names,
  offer,
  price,
  change,
  worth,
  portfolio,
  lots,
} from "./game.js";
import { icon, colors, face, building, die, coin } from "./art.js";
const $ = (s) => document.querySelector(s),
  dialog = $("dialog");
const num = (n) => Math.round(n).toLocaleString("en-US");
const key = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
const fmt = (n) => (n > 0 ? "+" : "") + Number(n).toFixed(1) + "%";
const btn = (a, body, cls = "", title = "", disabled = false) =>
  `<button type="button" class="${cls}" data-a="${a}" ${title ? 'title="' + title + '" aria-label="' + title + '"' : ""} ${disabled ? "disabled" : ""}>${body}</button>`;
const avatar = (id) =>
  `<span class="avatar" data-p="${id}" style="--p:${colors[id]}">${face(id)}</span>`;
const money = (n) => `<span class="money">${coin}${num(n)}</span>`;
const val = (n, label = fmt(n)) =>
  `<b class="${n > 0 ? "up" : n < 0 ? "down" : ""}">${label}</b>`;
let solo = JSON.parse(localStorage.bigrich3 || "null") || start(),
  g = solo,
  room = null,
  me = 0;
let modal = "",
  sound = localStorage.quiet !== "1",
  busy = false,
  moving = false,
  offline = false;
let botTimer,
  toastTimer,
  pollTimer,
  audio,
  quantity = 1,
  limit = 20,
  count = 4,
  tradeSide = 1;
const urlCode = new URLSearchParams(location.search).get("room")?.toUpperCase();
const invite = () => location.origin + "/?room=" + room.code;
const own = () => current(g).id === me && playing();
const playing = () => !room || !!room.game;
const last = () => g.headline[0];
function beep(hz = 580) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const osc = audio.createOscillator(),
    v = audio.createGain();
  osc.frequency.value = hz;
  v.gain.setValueAtTime(0.06, audio.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
  osc.connect(v).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.15);
}
function toast(text) {
  if (dialog.open) {
    dialog.querySelector(".feedback")?.remove();
    const note = document.createElement("div");
    note.className = "feedback";
    note.textContent = text;
    dialog.append(note);
    setTimeout(() => note.remove(), 2800);
    return;
  }
  clearTimeout(toastTimer);
  $("#toast").textContent = text;
  $("#toast").className = "show";
  toastTimer = setTimeout(() => ($("#toast").className = ""), 2800);
}
function graph(s) {
  const h = s.h.slice(-14),
    min = Math.min(...h),
    max = Math.max(...h);
  const points = h
    .map((x, i) =>
      [
        (i * 90) / (h.length - 1),
        27 - (23 * (x - min)) / (max - min || 1),
      ].join(","),
    )
    .join(" ");
  return `<svg class="graph ${change(s) > 0 ? "up" : "down"}" viewBox="-2 0 94 31" preserveAspectRatio="none"><polygon points="0,31 ${points} 90,31" fill="currentColor" opacity=".1"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function header() {
  $("header").innerHTML =
    `<div class="brand"><i>${coin}</i><strong>BIGRICH</strong><b>金币大亨</b></div><nav>${btn("online", icon("people") + (room ? (offline ? "重连中" : room.code) : "好友联机"), "push blue")}${btn("sound", icon(sound ? "audio" : "mute"), "push square", sound ? "静音" : "开启音效")}${btn("rules", icon("help"), "push square", "玩法说明")}${btn("reset", icon("reset"), "push square", room ? "离开房间" : "重新开局")}</nav>`;
}
function layout(i) {
  return i < 9
    ? [i + 1, 1]
    : i < 15
      ? [9, i - 7]
      : i < 23
        ? [23 - i, 7]
        : [1, 29 - i];
}
function cell(t, i) {
  const [x, y] = layout(i),
    l = g.land[i];
  const occupants = g.players.filter((p) => !p.out && p.pos === i);
  const tokens = occupants.map((p) => avatar(p.id)).join("");
  const art = t.price ? building(i, t.zone) : icon(t.type);
  const desc = t.price
    ? l
      ? g.players[l.owner].name + " Lv." + l.level
      : num(t.price)
    : t.name;
  return `<button data-a="tile:${i}" style="grid-column:${x};grid-row:${y};--owner:${colors[l?.owner] || "transparent"}" class="tile ${t.type} z${t.zone} ${l ? "owned" : ""} ${current(g).pos === i ? "here" : ""}">
 ${t.price ? '<span class="roof"></span>' : ""}<span class="art">${art}</span><b>${t.name}</b>
 ${t.price ? "<small>" + desc + "</small>" : ""}
 ${tokens ? '<span class="tokens n' + occupants.length + '">' + tokens + "</span>" : ""}</button>`;
}
function action() {
  const p = current(g),
    isMe = own();
  if (!playing()) return btn("online", "返回房间", "roll push");
  if (g.phase === "over") return btn("score", "查看排名", "roll push");
  const msg = g.result || (isMe ? "轮到你了" : p.name + " 的回合");
  const label = `<span class="hint">${g.result ? die(g.die) : avatar(p.id)}${msg}</span>`;
  let main;
  if (!isMe)
    main = btn(
      "log",
      p.name + (p.bot ? " 思考中…" : " 行动中…"),
      "push roll wait",
    );
  else if (g.phase === "offer") {
    const cost = offer(g);
    main =
      btn("end", "放弃", "push pass") +
      btn(
        "buy",
        (g.land[p.pos] ? "升级" : "购买") + money(cost),
        "push roll buy",
        "",
        p.cash < cost,
      );
  } else if (g.phase === "roll")
    main = btn("roll", die() + "掷骰子", "roll push");
  else main = btn("end", "结束回合" + icon("right"), "push roll");
  return label + '<div class="controls">' + main + "</div>";
}
function render() {
  clearTimeout(botTimer);
  header();
  $("#news").innerHTML = btn(
    "news",
    icon("news") +
      "<strong>今日快讯</strong><span>" +
      last().text +
      "</span>" +
      val(+last().delta, g.stocks[last().i].name + " " + fmt(+last().delta)) +
      icon("right"),
    "ticker",
  );
  $("#board").innerHTML =
    tiles.map(cell).join("") +
    `<div class="bay"><div class="hud"><span>${icon("flag")}第 ${g.round} / ${g.limit} 轮</span>${btn("log", icon("log") + "对局记录")}</div><div class="action">${action()}</div></div>`;
  $("#players").innerHTML =
    "<h2>" +
    icon("people") +
    '玩家资产<small>现金 / 地产</small></h2><div class="rows">' +
    g.players
      .map((p) =>
        btn(
          "player:" + p.id,
          `
   ${avatar(p.id)}<span class="identity">${p.name}<em>${p.id === me ? "我" : p.bot ? "AI" : "好友"}</em></span>${p.out ? "已破产" : money(p.cash)}<span class="prop">${icon("house")}${lots(g, p.id).length}</span>`,
          "player p" +
            p.id +
            (current(g) === p ? " active" : "") +
            (p.out ? " out" : ""),
        ),
      )
      .join("") +
    "</div>";
  $("#market").innerHTML =
    "<h2>" +
    icon("trend") +
    "股票市场" +
    (g.phase === "roll"
      ? '<small class="open">● 开盘中</small>'
      : "<small>已休市</small>") +
    '</h2><div class="rows">' +
    g.stocks
      .map((s, i) =>
        btn(
          "trade:" + i,
          `<strong>${s.name}</strong>${graph(s)}<b>${price(s)}</b>${val(change(s))}`,
          "stock",
        ),
      )
      .join("") +
    "</div>" +
    btn("trade:0", "股票交易" + icon("right"), "push trade");
  if (!room) {
    localStorage.bigrich3 = JSON.stringify(g);
    if (current(g).bot && g.phase !== "over" && !moving)
      botTimer = setTimeout(
        () => move(() => auto(g)),
        g.phase === "roll" ? 850 : 1550,
      );
  }
  if (modal && dialog.open) show(modal, true);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function move(fn) {
  if (moving) return;
  const step = g.step,
    id = g.turn,
    from = current(g).pos,
    before = g.phase;
  fn();
  if (g.step === step + 1 && g.die && g.turn === id) {
    moving = true;
    const a = $(".action");
    a.innerHTML = '<span class="throw">' + die(g.die) + "</span>";
    beep(310);
    await sleep(350);
    for (let k = 1; k <= g.die; k++) {
      const token = $('#board .tokens .avatar[data-p="' + id + '"]');
      if (token) {
        const dest = $('[data-a="tile:' + ((from + k) % tiles.length) + '"]');
        let wrap = dest.querySelector(".tokens");
        if (!wrap) {
          wrap = document.createElement("span");
          wrap.className = "tokens n1";
          dest.append(wrap);
        }
        wrap.append(token);
      }
      beep(410 + k * 50);
      await sleep(95);
    }
    moving = false;
  }
  render();
  if (g.phase === "over" && before !== "over") show("score");
}
function stats(p) {
  const arr = lots(g, p.id);
  return `<div class="profile">${avatar(p.id)}<b>${p.name}</b> ${p.bot ? styles[p.id] + "型 AI" : ""}</div>
 <p>总资产 ${money(worth(g, p))}　现金 ${money(p.cash)}</p><p>股票市值 ${money(portfolio(g, p))}　免租金牌 × ${p.shield}</p>
 ${g.stocks.map((s, i) => (p.shares[i] ? "<p>" + s.name + "　" + p.shares[i] + " 股</p>" : "")).join("")}
 <h3>名下地产 · ${arr.length}</h3>${arr.map((i) => btn("tile:" + i, tiles[i].name + " Lv." + g.land[i].level, "tag")).join("") || "还没有购入地产"}`;
}
const desc = {
  start: "经过或抵达起点，领取 2,000 金币。",
  gift: "抽取一个意想不到的现金红包。",
  luck: "抽取随机事件，可能获得股票、现金、免租金牌，也可能遇到破财的怪事。",
  warp: "随机传送到一处地产，按正常规则结算。",
  bull: "获赠随机公司股票 10 股。",
  rest: "带薪度假，获得 600 金币。",
};
function detail(i) {
  const t = tiles[i],
    l = g.land[i];
  return (
    '<div class="bigart">' +
    (t.price ? building(i, t.zone) : icon(t.type)) +
    "</div>" +
    (t.price
      ? `<p>${l ? "业主　" + g.players[l.owner].name + " · Lv." + l.level : "无主地产"}　地价 ${money(t.price)}</p><p>各级租金　${[0.42, 0.88, 1.5].map((n) => num(t.price * n)).join(" / ")}</p><p>每次升级 ${money(t.price / 2)}　最高 3 级</p>` +
        (own() && current(g).pos === i && g.phase === "offer"
          ? btn("close", "返回棋盘决策", "push primary")
          : "")
      : desc[t.type])
  );
}
function exchange(i) {
  const s = g.stocks[i],
    p = g.players[me],
    h = p.shares[i],
    v = price(s);
  const ok = own() && g.phase === "roll" && playing();
  const max = tradeSide > 0 ? Math.floor(p.cash / v) : h;
  const gain = h * v - p.cost[i];
  return `<div class="tabs">${g.stocks.map((x, j) => btn("trade:" + j, x.name, i === j ? "selected" : "")).join("")}</div>
 <div class="quote">${money(v)} ${val(change(s))} <small>昨收 ${s.h.at(-2)}</small></div>
 ${graph(s)}<p>持仓 ${h} 股　浮盈 ${val(gain, num(gain))}　现金 ${money(p.cash)}</p>
 <div class="tabs">${btn("side:1", "买入", tradeSide === 1 ? "selected" : "")}${btn("side:-1", "卖出", tradeSide === -1 ? "selected" : "")}</div>
 <div class="qty">${btn("qty:-1", "−")}<input aria-label="股票数量" id="qty" type="number" min="1" max="${max}" value="${quantity}">${btn("qty:1", "+")}${btn("qty:10", "+10")}${btn("max", "全部")}</div>
 <p>可${tradeSide > 0 ? "买" : "卖"} ${max} 股　合计 <b id="total">${num(quantity * v)}</b> 金币</p>
 ${btn("order:" + i, ok ? (tradeSide > 0 ? "确认买入" : "确认卖出") : "自己回合掷骰前可交易", "push primary", "", !ok || !max)}`;
}
function options(min) {
  count = Math.max(count, min);
  return (
    '<h3>总人数（空位由 AI 补齐）</h3><div class="tabs">' +
    [2, 3, 4]
      .map((n) =>
        btn(
          "count:" + n,
          n + " 人",
          count === n ? "selected" : "",
          "",
          n < min,
        ),
      )
      .join("") +
    '</div><h3>对局轮数</h3><div class="tabs">' +
    [10, 20, 30]
      .map((n) => btn("limit:" + n, n + " 轮", limit === n ? "selected" : ""))
      .join("") +
    "</div>"
  );
}
function online() {
  if (!room)
    return `<label>玩家昵称<input id="nick" maxlength="8" placeholder="输入昵称，最多 8 字"></label>
 ${btn("create", "创建房间", "push primary")}<div class="or">或加入好友的房间</div>
 <input aria-label="房间码" id="code" maxlength="6" placeholder="输入 6 位房间码">${btn("join", "加入房间", "push blue primary")}<p>支持 2–4 人。单人进度自动保存，离开房间后恢复。</p>`;
  return `<div class="code">${room.code} ${btn("copy", icon("copy") + "复制邀请链接", "tag")}</div>
 <input readonly aria-label="邀请链接" value="${invite()}">
 ${room.people.map((p, i) => '<div class="seat">' + avatar(i) + p + (i === 0 ? " · 房主" : "") + (i === me ? "（我）" : "") + "</div>").join("")}
 ${!room.game ? (me === 0 ? options(Math.max(2, room.people.length)) + btn("begin", "开始游戏", "push primary") : "<p>等待房主开局…</p>") : btn("close", "回到棋盘", "push primary")}
 <p>开局后无法加入新玩家。联机每步限时 90 秒，超时 AI 代走。</p>${btn("reset", "退出房间", "text")}`;
}
function show(type, refresh = false) {
  modal = type;
  const [name, arg] = type.split(":"),
    i = Number(arg);
  let title = "",
    body = "";
  switch (name) {
    case "rules":
      title = "怎么玩";
      body = `<h3>经营金币湾</h3><p>每人带 15,000 金币从起点顺时针出发。经过起点得 2,000。最后一轮按现金、股票市值、地产原价及升级费之和排名，或由唯一幸存者获胜。</p>
 <h3>先交易，再掷骰</h3><p>每轮新闻影响一只股票，其他股票随机波动。自己掷骰前可自由买卖，红涨绿跌。掷骰后休市，下一轮重新开盘。</p>
 <h3>买地收租</h3><p>停在空地可买入，再次停留可半价升级，最高 3 级。对手经过无需付费，停下才付租金。点击格子可查租金。</p>
 <p>余额不足时依次自动卖股、按投入的七折变卖地产，仍欠款则破产。点击玩家查看持仓和地产。</p>
 <h3>好友联机</h3><p>创建房间，发邀请链接给好友，等人到齐后开局。每步超时 90 秒由 AI 代走。房间 24 小时无操作失效。</p>`;
      break;
    case "online":
      title = room ? "联机房间" : "好友联机";
      body = online();
      break;
    case "reset":
      title = room ? "退出房间？" : "新的一局";
      body = room
        ? "<p>" +
          (room.game
            ? "离开后 AI 将在超时时代走。保留邀请链接，可用原浏览器重连。"
            : "退出后将返回单人棋盘。") +
          "</p>" +
          btn("leave", "确认退出", "push primary")
        : options(2) +
          "<p>开局会替换当前单人进度。</p>" +
          btn("new", "重新开局", "push primary");
      break;
    case "news":
      title = "金币湾快讯";
      body = g.headline
        .map(
          (h) =>
            "<article>第 " +
            h.round +
            " 轮　" +
            g.stocks[h.i].name +
            " " +
            val(+h.delta) +
            "<p>" +
            h.text +
            "</p></article>",
        )
        .join("");
      break;
    case "log":
      title = "对局记录";
      body = g.log
        .map(
          (l) =>
            "<article><small>第 " +
            l.round +
            " 轮</small>　" +
            l.text +
            "</article>",
        )
        .join("");
      break;
    case "score":
      title = "财富排行榜";
      body =
        g.players
          .slice()
          .sort((a, b) => worth(g, b) - worth(g, a))
          .map(
            (p, j) =>
              '<div class="seat">' +
              (j + 1) +
              avatar(p.id) +
              p.name +
              money(worth(g, p)) +
              "</div>",
          )
          .join("") +
        (room
          ? me === 0
            ? btn("again", "返回房间再来一局", "push primary")
            : "等待房主重新开局"
          : btn("reset", "再来一局", "push primary"));
      break;
    case "tile":
      title = tiles[i].name;
      body = detail(i);
      break;
    case "player":
      title = "资产详情";
      body = stats(g.players[i]);
      break;
    case "trade":
      title = "股票交易";
      body = exchange(i);
      break;
  }
  const old = refresh ? dialog.scrollTop : 0;
  dialog.innerHTML =
    '<div class="top"><h2>' +
    title +
    "</h2>" +
    btn("close", icon("close"), "", "关闭") +
    '</div><div class="inside">' +
    body +
    "</div>";
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = old;
  if ($("#nick")) {
    $("#nick").value = localStorage.brName || "";
    $("#code").value = /^[A-Z2-9]{6}$/.test(urlCode) ? urlCode : "";
  }
}
function close() {
  modal = "";
  dialog.close();
}
dialog.addEventListener("cancel", () => (modal = ""));
dialog.addEventListener("click", (e) => {
  if (
    e.target === dialog &&
    e.target === document.elementFromPoint(e.clientX, e.clientY)
  ) {
    const b = dialog.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      close();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "qty") {
    quantity = e.target.valueAsNumber;
    $("#total").textContent =
      Number.isSafeInteger(quantity) && quantity > 0
        ? num(quantity * price(g.stocks[+modal.split(":")[1]]))
        : "—";
  }
});

let secret = "",
  syncing = false;
function setUrl(code) {
  history.replaceState(null, "", code ? "/?room=" + code : "/");
}
function schedule() {
  clearTimeout(pollTimer);
  if (!room || (room.game?.phase === "over" && me === 0)) return;
  const wait = offline
    ? 4500
    : document.hidden
      ? 7500
      : current(g).bot && room.game
        ? 1200
        : room.game && own()
          ? 6500
          : 2100;
  pollTimer = setTimeout(() => send("sync"), wait);
}
async function send(type, data = {}) {
  const sync = type === "sync";
  if (sync && (busy || moving || syncing)) {
    schedule();
    return;
  }
  if (sync) syncing = true;
  else busy = true;
  const initial = room;
  try {
    if (["join", "create"].includes(type)) {
      secret = (data.code && localStorage["br:" + data.code]) || key();
      localStorage.brName = data.name;
    }
    const res = await fetch("/api/room", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        code: room?.code,
        rev: room?.rev,
        key: secret,
        ...data,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw Error("连接异常，请稍后重试");
    const r = await res.json();
    if (sync && (room !== initial || busy || moving)) return;
    if (r.error) {
      if (sync && r.error.includes("过期")) exitRoom();
      throw Error(r.error);
    }
    if (offline) {
      offline = false;
      header();
    }
    if (r.same) return;
    if (r.left) return exitRoom();
    const changed = !!room?.game !== !!r.game;
    if (changed || !room) close();
    localStorage["br:" + r.code] = secret;
    setUrl(r.code);
    room = r;
    me = r.me;
    if (!r.game) {
      g = solo;
      render();
      if (modal !== "reset") show("online");
    } else if (changed || !initial) {
      g = r.game;
      render();
      if (g.phase === "over") show("score");
    } else await move(() => (g = r.game));
  } catch (e) {
    if (sync) {
      offline = true;
      header();
    }
    if (!sync || !room)
      toast(e.message.length < 50 ? e.message : "连接失败，请稍后重试");
  } finally {
    if (sync) syncing = false;
    else busy = false;
    schedule();
  }
}
function exitRoom() {
  close();
  setUrl("");
  room = null;
  me = 0;
  g = solo;
  offline = false;
  clearTimeout(pollTimer);
  render();
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && room) send("sync");
});
document.addEventListener("click", async (e) => {
  const target = e.target.closest("button[data-a]");
  if (!target || moving || busy) return;
  const a = target.dataset.a,
    [type, arg] = a.split(":"),
    n = +arg;
  beep();
  try {
    switch (type) {
      case "close":
        return close();
      case "sound":
        sound = !sound;
        localStorage.quiet = sound ? "0" : "1";
        return header();
      case "new":
        close();
        g = solo = start([names[0]], count, limit);
        return render();
      case "count":
        count = n;
        return show(modal, true);
      case "limit":
        limit = n;
        return show(modal, true);
      case "create":
      case "join": {
        const name = $("#nick").value.trim() || "富豪",
          code = $("#code").value.trim().toUpperCase();
        return send(type, { name, code: type === "join" ? code : "" });
      }
      case "copy":
        try {
          await navigator.clipboard.writeText(invite());
          toast("已复制邀请链接");
        } catch {
          dialog.querySelector("input").select();
          toast("请复制选中的邀请链接");
        }
        return;
      case "begin":
        return send("start", { count, limit });
      case "leave":
        return room.game ? exitRoom() : send("leave");
      case "again":
        return send("again");
      case "trade":
        quantity = 1;
        tradeSide = 1;
        return show(a);
      case "side":
        tradeSide = n;
        quantity = 1;
        return show(modal, true);
      case "qty":
        quantity = Math.max(1, (quantity || 0) + n);
        return show(modal, true);
      case "max": {
        const i = +modal.split(":")[1],
          p = g.players[me];
        quantity =
          tradeSide === 1
            ? Math.floor(p.cash / price(g.stocks[i]))
            : p.shares[i];
        return show(modal, true);
      }
      case "order":
      case "buy":
      case "end":
      case "roll": {
        if (
          type === "order" &&
          (!Number.isSafeInteger(quantity) || quantity <= 0)
        )
          return toast("请输入正整数股数");
        const order =
          type === "order"
            ? { type: "trade", i: n, q: tradeSide * quantity }
            : { type };
        const oldQty = g.players[me].shares[n];
        if (room) await send(order.type, order);
        else await move(() => act(g, me, order));
        if (type === "order" && g.players[me].shares[n] !== oldQty)
          toast("交易成功");
        return;
      }
      default:
        show(a);
    }
  } catch (err) {
    toast(err.message);
  }
});
render();
if (urlCode) {
  if (/^[A-Z2-9]{6}$/.test(urlCode) && localStorage["br:" + urlCode])
    send("join", { code: urlCode, name: localStorage.brName });
  else show("online");
}
