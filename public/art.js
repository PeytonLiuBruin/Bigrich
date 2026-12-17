const ink = "#182c49";
const svg = (body, size = 64, sw = 3) =>
  `<svg aria-hidden="true" viewBox="0 0 ${size} ${size}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const path = (d, c = "none") => `<path d="${d}" fill="${c}"/>`;
const circle = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const rect = (x, y, w, h, c, r = 2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot = (x, y, r, c) => `<g stroke="none">${circle(x, y, r, c)}</g>`;
const white = "#fffdf2",
  yellow = "#ffcf32",
  red = "#ff6354",
  blue = "#6cceff",
  green = "#4ed99e";
export const colors = ["#ff7968", "#4ca5fc", "#40c795", "#b992f9"];
export const coin = svg(
  circle(32, 32, 28, "#f89710") +
    circle(32, 29, 24, "#ffda3b") +
    path("M16 22Q19 15 26 14") +
    path(
      "M32 16 37 25 47 27 40 34 41 44 32 39 23 44 24 34 17 27 27 25Z",
      "#fff490",
    ),
  64,
  4,
);
export function face(id) {
  const c = ["#ffae45", "#df9359", white, "#fff3ee"][id];
  let ears = [
    path("M8 34 6 10Q6 5 11 7L27 16H37L54 7Q59 5 58 12L56 34", c) +
      path("M13 22 12 14 19 19M51 22 52 14 45 19", "#ff988d"),
    path("M9 38Q-1 24 5 9Q18 10 25 19H39Q50 8 59 9Q64 24 55 38", c) +
      path("M11 24 9 15 18 20M53 24 55 15 46 20", "#f58e83"),
    circle(13, 18, 10, ink) + circle(51, 18, 10, ink),
    path("M19 27Q4 5 18 3Q25 2 30 21H35Q37 2 46 3Q59 5 45 27", "#fff3ee") +
      path("M17 10 22 21M46 10 41 21", "#ffa6bc"),
  ][id];
  return svg(
    ears +
      path(
        id === 0
          ? "M8 28 Q2 34 5 46 Q9 59 32 59Q55 59 59 46Q62 34 56 28M22 14Q32 11 42 14"
          : "M5 40Q6 16 32 16Q58 16 59 40Q60 59 32 59Q4 59 5 40Z",
        c,
      ) +
      (id < 2
        ? '<g stroke="none">' +
          path(
            id
              ? "M12 47Q15 39 22 40Q29 39 32 21Q35 39 42 40Q50 39 52 47Q50 57 32 57Q14 57 12 47"
              : "M9 44Q16 46 27 39Q32 35 37 39Q47 46 55 44Q52 57 32 57Q12 57 9 44",
            white,
          ) +
          "</g>"
        : "") +
      (id === 0
        ? '<path d="M25 17l2 5m5-6v7m7-6-2 5" stroke="#cb6528" stroke-width="3.5"/>'
        : "") +
      (id === 2
        ? circle(19, 37, 8, ink) + circle(45, 37, 8, ink)
        : dot(20, 36, 3.1, ink) + dot(44, 36, 3.1, ink)) +
      dot(19, 35, 1.1, "white") +
      dot(43, 35, 1.1, "white") +
      dot(13, 44, 3.2, "#ff918b") +
      dot(51, 44, 3.2, "#ff918b") +
      path("M29 41H35L32 44Z", id === 3 ? "#ec8599" : ink) +
      path("M26 46Q29 50 32 45Q35 50 38 46"),
    64,
    2.7,
  );
}
export function die(n = 5) {
  return svg(
    rect(6, 10, 52, 50, "#acdbff", 11) +
      rect(6, 4, 52, 49, white, 11) +
      [
        [32, 29],
        [19, 16],
        [45, 42],
        [45, 16],
        [19, 42],
        [19, 29],
        [45, 29],
      ]
        .map(([x, y], i) =>
          (!i && n % 2) || (i && i <= n - (n % 2))
            ? dot(x, y, n === 1 ? 8 : 4.8, n === 1 || n === 4 ? "#ff5246" : ink)
            : "",
        )
        .join(""),
    64,
    3.5,
  );
}
const icons = {
  people:
    circle(24, 21, 10, yellow) +
    path("M5 52V46Q6 35 23 35Q41 35 42 46V52Z", yellow) +
    path("M41 13C55 9 59 29 44 30M45 36Q60 36 59 51H49"),
  trend:
    rect(7, 35, 11, 20, blue) +
    rect(26, 25, 11, 30, green) +
    rect(45, 15, 11, 40, red) +
    path("M4 24 24 9 32 14 49 4"),
  audio:
    path("M7 24H18L33 11V53L18 40H7Z", blue) +
    path("M43 22Q52 32 43 42M50 13Q67 32 50 51"),
  mute:
    path("M6 24H17L32 11V53L17 40H6Z", white) +
    path("M43 24 58 40M58 24 43 40"),
  help:
    circle(32, 32, 25, white) +
    path("M23 24C24 10 48 16 39 28Q32 33 32 37") +
    dot(32, 46, 3, ink),
  reset: path("M9 24A23 23 0 1 1 10 45M8 8V25H25"),
  close: path("M15 15 49 49M49 15 15 49"),
  right: path("M23 13 42 32 23 51"),
  log:
    rect(11, 9, 42, 48, white, 5) +
    rect(22, 5, 20, 10, yellow, 3) +
    path("M21 27H43M21 36H43M21 45H34"),
  news:
    path("M14 35 21 55H32L26 36", yellow) +
    rect(4, 20, 30, 20, red, 5) +
    path("M21 21 46 9V50L21 39Z", white) +
    path("M54 17 59 12M55 29H62M54 41 59 46"),
  flag: path("M13 56V8M14 10Q24 3 34 10T56 10V37Q45 44 34 37T14 37Z", red),
  copy: rect(20, 20, 35, 36, white, 4) + path("M13 44H8V8H43V13"),
  house:
    path("M11 28V54H53V28L32 9Z", white) +
    path("M4 30 32 5 60 30 54 36 32 17 10 36Z", red) +
    rect(26, 37, 12, 17, yellow),
  jail:
    rect(10, 24, 44, 34, yellow, 6) +
    path("M18 24V18A14 14 0 0 1 46 18V24M32 40V49") +
    circle(32, 38, 4, ink),
  hospital:
    path("M32 56L9 34C-8 14 18 -2 32 16C46 -2 72 14 55 34Z", "#ff7390") +
    path("M10 31H22L27 23L35 42L40 31H54"),
  luck:
    path(
      "M18 21C18 2 51 1 50 21C50 32 36 31 36 41H25C23 27 38 26 38 20C38 14 29 14 29 22Z",
      white,
    ) + circle(30, 53, 6, white),
  gift:
    rect(13, 7, 38, 51, "#fa4a4e", 6) +
    path("M13 15Q32 40 51 15V12Q51 7 45 7H19Q13 7 13 12Z", "#ff8062") +
    circle(32, 30, 9, yellow) +
    dot(32, 30, 3, "#ff8525"),
  start: path("M4 22H34V10L60 32 34 54V42H4Z", red) + path("M11 29H29"),
  bull:
    rect(5, 37, 12, 19, blue) +
    rect(24, 28, 12, 28, yellow) +
    rect(43, 18, 12, 38, green) +
    path("M4 23 20 11 31 15 52 4M42 3H54V12"),
  rest:
    path("M5 55Q32 41 59 55Z", yellow) +
    path("M23 52Q36 33 29 21L35 19Q45 36 33 52Z", "#fda150") +
    path(
      "M31 20Q19 8 5 27Q9 7 26 13Q31 1 48 5L37 15Q52 9 60 28Q44 18 37 23Q49 26 45 41L31 23Q26 23 13 38Q11 26 31 20Z",
      green,
    ),
  warp:
    circle(32, 32, 26, "#865ce5") +
    circle(32, 32, 19, "#5de5fb") +
    path("M34 16C12 22 17 49 34 44C51 38 39 22 30 30C24 37 34 39 35 35", white),
};
export const icon = (k) =>
  svg(
    icons[k],
    64,
    ["audio", "mute", "help", "reset", "right", "close", "copy"].includes(k)
      ? 5
      : 3.6,
  );
export function building(i, z) {
  const color = [red, "#389df7", "#a576f6", "#23c893"][z],
    light = ["#ffb088", "#8de6ff", "#dfb7ff", "#9deda5"][z];
  const window = (x, y) => rect(x, y, 7, 8, blue, 1);
  let kind = [
    0, 0, 1, 0, 2, 3, 0, 0, 0, 1, 3, 0, 0, 2, 0, 3, 2, 0, 1, 0, 0, 3, 0, 1, 0,
    0, 3, 2,
  ][i];
  let body = [
    rect(9, 23, 46, 34, white) +
      rect(16, 36, 14, 21, light) +
      rect(36, 35, 13, 13, blue) +
      path("M11 10H53L60 26H4Z", color) +
      [0, 1, 2, 3, 4]
        .map((k) =>
          path(`M${4 + k * 11.2} 25v3q5.6 8 11.2 0v-3`, k % 2 ? white : color),
        )
        .join("") +
      path("M24 11 21 24H31V11M41 11 43 24H52L47 11", white),
    rect(39, 10, 10, 20, light) +
      path("M10 29V56H54V29L32 9Z", white) +
      path("M2 30 32 5 62 30 56 36 32 17 8 36Z", color) +
      rect(18, 36, 12, 20, light) +
      window(38, 37) +
      circle(32, 27, 3, yellow),
    rect(8, 23, 21, 34, light) +
      window(14, 30) +
      window(14, 43) +
      rect(25, 10, 30, 47, white) +
      rect(22, 6, 36, 8, color) +
      rect(34, 44, 12, 13, color) +
      window(30, 20) +
      window(43, 20) +
      window(30, 32) +
      window(43, 32),
    rect(10, 15, 44, 42, white) +
      path("M6 20 13 7H51L58 20Z", color) +
      rect(8, 32, 48, 7, light) +
      window(16, 23) +
      window(28, 23) +
      window(40, 23) +
      rect(25, 43, 14, 14, color) +
      window(14, 43) +
      window(43, 43),
  ][kind];
  return svg(body + path("M4 57H60"), 64, 3);
}
