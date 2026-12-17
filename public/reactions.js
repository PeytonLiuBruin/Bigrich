import { current, tiles, stops } from "./game.js";
export const idleDelay = 5000;
export function actorLine(g) {
  const p = current(g);
  if (!p.bot || g.phase === "over") return "";
  const type = tiles[p.pos].type,
    text = g.result;
  const variant = (n) => (g.round - 1) % n;
  let key;
  if (g.phase === "roll") key = "roll" + variant(5);
  else if (g.phase === "offer")
    key = g.land[p.pos] ? "build" : "offer" + variant(3);
  else if (g.phase === "stay") key = type;
  else if (text.startsWith("升级")) key = "upgrade";
  else if (text.startsWith("买下")) key = "buy" + variant(2);
  else if (text.includes("免租")) key = "shield";
  else if (text.includes(" 租金 ")) key = "rent" + variant(2);
  else if (stops[type] && g.journey?.note !== text)
    key = p.stay ? "wait" : "pay";
  else if (text.includes("股")) key = "stock";
  else if (text.includes("＋")) key = "bonus";
  else if (text.includes("−")) key = "loss";
  return key ? "npc" + p.id + key : "";
}
