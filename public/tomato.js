import { say } from "./voice.js";
import { lines } from "./lines.js";

export const tomato = `<svg viewBox="0 0 64 64" aria-hidden="true">
 <path fill="#ff5037" stroke="#662538" stroke-width="3" d="M31 15C7 7-4 40 15 54Q31 64 49 54C70 37 55 8 31 15Z"/>
 <path fill="#da2833" d="M8 35Q26 65 56 29C62 62 11 68 8 35"/>
 <path fill="#76dc48" stroke="#285c32" stroke-linejoin="round" stroke-width="2.5" d="M30 14L25 5L31 4L35 13L49 8L41 17L51 22L36 21L29 29L28 20L14 21L23 16L17 10Z"/>
 <path fill="none" stroke="#ffe8bb" stroke-linecap="round" stroke-width="5" d="M13 34Q13 30 18 27"/>
</svg>`;

export function toss(from, to, players, focus) {
  const dialog = document.querySelector("dialog[open]");
  const layer = dialog || document.body;
  const rect = (selector) =>
    document.querySelector(selector)?.getBoundingClientRect();
  const w = innerWidth,
    h = innerHeight;
  const src = rect(".p" + from + " .avatar");
  const marker = focus && !dialog && rect(".marker:not([hidden])");
  const dst = marker || rect(".p" + to + " .avatar");
  const visible = (r) => r?.width && r.top > 0 && r.bottom < h;
  const x = visible(dst) ? dst.left + dst.width / 2 : w / 2;
  const y = visible(dst)
    ? dst.top + dst.height / 2 + (marker ? 44 : 0)
    : h * 0.42;
  const sx = visible(src) ? src.left + src.width / 2 : w * 0.82;
  const sy = visible(src) ? src.top + src.height / 2 : h * 0.83;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sprite(cls, html, left, top) {
    const el = document.createElement("div");
    el.className = "tomatoFx " + cls;
    el.innerHTML = html;
    el.style.left = left + "px";
    el.style.top = top + "px";
    layer.append(el);
    return el;
  }
  const fruit = sprite("fruit", tomato, x, y);
  const flight = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const dx = (sx - x) * (1 - t),
      dy =
        (sy - y) * (1 - t) -
        4 * t * (1 - t) * Math.min(170, Math.min(sy, y) * 0.8);
    return {
      transform: `translate(${dx}px,${dy}px) rotate(${t * 570}deg) scale(${0.65 + t * 0.45 + Math.sin(t * Math.PI) * 0.55})`,
    };
  });
  fruit.animate(reduced ? [{ opacity: 0 }, { opacity: 1 }] : flight, {
    duration: reduced ? 50 : 610,
    easing: "ease-in",
  }).onfinish = () => {
    fruit.remove();
    const splash = sprite(
      "splat",
      `<svg viewBox="-60 -60 120 120"><path fill="#ee3025" stroke="#9a2532" stroke-width="2" d="M-3 -24Q-23 -64 -18 -25Q-12 -9 -40 -21Q-58 -23 -34 -8Q-17 3 -38 13Q-53 25 -22 17Q-8 15 -19 36Q-24 51 -5 30Q9 14 18 40Q26 51 22 25Q22 11 40 16Q52 14 32 5Q18 -4 39 -21Q46 -34 21 -20Q8 -14 15 -37Q14 -54 -3 -24Z"/><g fill="#ff6541"><circle r="17"/><circle cx="36" cy="33" r="5"/><circle cx="-24" cy="48" r="4"/><circle cx="-37" cy="-36" r="6"/></g><path stroke="#ffb557" stroke-width="5" stroke-linecap="round" fill="none" d="M-12 0Q-10 -10 -2 -11"/></svg>`,
      x,
      y,
    );
    splash.animate(
      [
        { transform: reduced ? "none" : "scale(.3)" },
        { transform: "scale(1)", offset: 0.16 },
        { opacity: 1, offset: 0.65 },
        { opacity: 0 },
      ],
      1000,
    ).onfinish = () => splash.remove();
  };
  const bubble = sprite(
    "tomatoCall",
    "",
    Math.max(0, Math.min(w - 268, x - 134)),
    dialog
      ? Math.max(15, dialog.getBoundingClientRect().top - 82)
      : Math.max(12, y - 146),
  );
  bubble.setAttribute("role", "status");
  const label = document.createElement("small");
  label.textContent =
    players[from].name + "  朝  " + players[to].name + "  丢了番茄";
  bubble.append(label, lines.tomato[2]);
  bubble.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.06 },
      { opacity: 1, offset: 0.9 },
      { opacity: 0 },
    ],
    2900,
  ).onfinish = () => bubble.remove();
  say("tomato");
}
