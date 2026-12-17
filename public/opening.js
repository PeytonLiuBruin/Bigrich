import { die, face, colors } from "./art.js";
import { openingDuration } from "./game.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const angles = [0, 90, 90, -90, -90, 180];
const pose = (index, sign = 1) =>
  `rotate${index === 2 || index === 3 ? "X" : "Y"}(${sign * angles[index]}deg)`;
function cube(n) {
  const faces = angles
    .map(
      (_, i) =>
        `<i style="transform:${pose(i)} translateZ(.495em)">${die(i + 1)}</i>`,
    )
    .join("");
  return `<span class="orderDie" aria-label="${n}点"><span style="--land:${pose(n - 1, -1)}">${faces}</span></span>`;
}

export async function showOpening(g, me, remaining, beep) {
  const panel = document.createElement("div");
  panel.className = "opening";
  panel.setAttribute("role", "status");
  panel.innerHTML = `<div class="draw"><h2>掷骰定先后</h2><p>点数大的人先走</p><div class="drawPlayers"></div></div>`;
  const row = panel.querySelector(".drawPlayers");
  const tip = panel.querySelector("p");
  const title = panel.querySelector("h2");
  const cards = g.players.map((p) => {
    const el = document.createElement("div");
    el.className = "drawCard";
    el.style.setProperty("--p", colors[p.id]);
    el.innerHTML = `<b>${p.id === me ? "我" : p.bot ? "AI" : "好友"}</b><span class="avatar">${face(p.id)}</span><strong></strong><div class="drawDice">${cube(g.rolls[p.id][0])}</div><small></small>`;
    el.querySelector("strong").textContent = p.name;
    row.append(el);
    return el;
  });
  document.body.append(panel);
  const start = performance.now();
  const elapsed = openingDuration - remaining;
  const until = (ms) =>
    wait(
      Math.max(
        0,
        (ms * remaining) / openingDuration - (performance.now() - start),
      ),
    );
  const ties = g.rolls.some((roll) => roll.length === 2);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  panel.style.setProperty(
    "--spinTime",
    Math.round((950 * remaining) / openingDuration) + "ms",
  );
  try {
    if (elapsed < 3000) {
      await until(1040);
      beep(460);
      cards.forEach(
        (el, i) =>
          (el.querySelector("small").textContent = g.rolls[i][0] + " 点"),
      );
    }
    if (ties) {
      if (elapsed < 3000) await until(1450);
      tip.textContent = "同点加掷 · 只比较同点玩家";
      cards.forEach((el, i) => {
        if (!g.rolls[i][1]) return;
        el.querySelector("small").textContent = "加掷中";
        el.querySelector(".drawDice").insertAdjacentHTML(
          "beforeend",
          cube(g.rolls[i][1]),
        );
      });
      if (elapsed < 3000) {
        await until(2420);
        beep(570);
      }
    }
    if (elapsed < 3000) await until(ties ? 2680 : 1680);
    const x = cards.map((card) => card.getBoundingClientRect().left);
    panel.classList.add("revealed");
    title.textContent = g.players[g.turn].name + " 先走！";
    tip.textContent = "本局行动顺序";
    g.order.forEach((id, index) => {
      const card = cards[id];
      card.querySelector("b").textContent =
        index === 0 ? "先手" : "第 " + (index + 1) + " 位";
      card.querySelector("small").textContent =
        g.rolls[id].join(" · 加掷 ") + " 点";
      row.append(card);
    });
    row.firstElementChild.classList.add("winner");
    if (!reduced)
      cards.forEach((card, i) =>
        card.animate(
          [
            {
              transform:
                "translateX(" +
                (x[i] - card.getBoundingClientRect().left) +
                "px)",
            },
            { transform: "translateX(0)" },
          ],
          { duration: 400, easing: "ease-out" },
        ),
      );
    beep(820);
    await until(openingDuration);
  } finally {
    panel.remove();
  }
}
