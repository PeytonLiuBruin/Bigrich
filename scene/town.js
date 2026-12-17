import {
  box,
  group,
  ball,
  tube,
  bar,
  flat,
  ring,
  star,
  batch,
  bush,
  ivory,
  red,
  ink,
  gold,
  navy,
  glass,
  green,
  cyan,
  pink,
  tau,
  place,
  palette,
} from "./shapes.js";
const wood = 0xbc6939,
  cream = 0xffdd97,
  lawn = 0x8fdb56,
  mint = 0x61d498;
const roofs = [0xf75846, 0x28b1cf, 0x9d6dfa, 0x23b587];
const treats = [gold, pink, 0xff8751, 0xff745e];
function tree(p, x, z, h = 1) {
  const a = group(p, x, 0, z);
  a.scale.setScalar(h);
  tube(a, wood, 0, 0.78, 0, 0.14, 1.56, 0.093, 8);
  bush(a, 0x268c5c, 0, 1.44, 0, 0.77, 0.77, 0.76);
  bush(a, 0x56be43, 0.22, 1.77, 0, 0.7, 0.72, 0.62);
  bush(a, 0x91d838, -0.18, 2.05, 0.08, 0.63, 0.72, 0.62);
  for (let j = 0; j < 4; j++)
    bush(
      a,
      j % 2 ? gold : red,
      Math.sin(j * 1.4) * 0.67,
      1.54 + j * 0.18,
      Math.cos(j * 1.4) * 0.61,
      0.115,
    );
}
function palm(p, x, z, h) {
  const a = group(p, x, 0, z);
  a.scale.setScalar(h);
  bar(a, wood, [0, 0, 0], [0.36, 2.51, 0], 0.123);
  for (let j = 0; j < 7; j++) {
    const b = group(a, 0.35, 2.52, 0, (j * tau) / 7);
    const c = [0x24b364, green, 0x91db43][j % 3];
    bush(b, c, 0.56, 0.13, 0, 0.82, 0.135, 0.365).rotation.z = 0.285;
    bush(b, c, 1.38, 0.14, 0, 0.48, 0.11, 0.29).rotation.z = -0.52;
  }
  ball(a, wood, 0.41, 2.24, 0.17, 0.195);
  ball(a, wood, 0.23, 2.22, -0.17, 0.16);
}
function flowerbed(p, x, z, w) {
  box(p, 0x298c5b, x, 0.22, z, w, 0.44, 0.6, true);
  for (let j = 0; j < Math.floor(w * 4); j++) {
    const u = x - w * 0.45 + j * 0.24;
    bush(p, 0x71bf40, u, 0.43, z, 0.31, 0.24, 0.32);
    bush(p, [pink, ivory, gold][j % 3], u, 0.61, z + 0.135, 0.12);
  }
}
function light(p, x, z) {
  tube(p, navy, x, 1.07, z, 0.057, 2.1, 0.042, 8);
  tube(p, navy, x, 0.205, z, 0.135, 0.39, 0.084);
  tube(p, 0xffec86, x, 2.18, z, 0.155, 0.36, 0.203, 8);
  tube(p, navy, x, 2.425, z, 0.283, 0.16, 0.057, 8);
  ball(p, gold, x, 2.53, z, 0.065);
}
function boat(p, x, z, angle) {
  const a = group(p, x, -0.52, z, angle);
  ball(a, red, 0, 0, 0, 0.66, 0.398, 1.63);
  ball(a, ivory, 0, 0.164, 0, 0.694, 0.29, 1.65);
  box(a, navy, 0, 0.46, 0.1, 1, 0.35, 0.9, true);
  box(a, ivory, 0, 0.67, 0.1, 1.09, 0.146, 1, true);
  tube(a, red, 0, 0.832, 0.3, 0.116, 0.26);
}
function storefront(p, i, c) {
  switch (i % 7) {
    case 1: {
      tube(p, 0xffb855, 0, 0.533, 0, 0.36, 0.97, 0.481);
      tube(p, ivory, 0, 1.04, 0, 0.53, 0.145);
      bar(p, red, [0, 1, 0], [0.19, 1.54, 0], 0.062);
      for (let j = -2; j <= 2; j++)
        ball(
          p,
          ink,
          j * 0.13,
          0.24 + 0.06 * (j % 2),
          0.386 - j * j * 0.023,
          0.065,
        );
      break;
    }
    case 2:
      ball(p, 0xe38224, 0, 0.44, 0, 0.83, 0.461, 0.43);
      for (let j = -1; j <= 1; j++)
        ball(p, cream, j * 0.327, 0.7, 0.253, 0.11, 0.237, 0.1).rotation.z =
          -0.48;
      break;
    case 4:
      for (let j = 0; j < 5; j++)
        ball(
          p,
          pink,
          Math.sin(j * 1.256) * 0.37,
          0.54 + Math.cos(j * 1.256) * 0.37,
          0,
          0.317,
        );
      ball(p, gold, 0, 0.54, 0.24, 0.226);
      break;
    case 5:
      ball(p, gold, 0, 0.435, 0, 0.68, 0.51, 0.43);
      for (const s of [-1, 1]) {
        tube(p, gold, s * 0.429, 0.801, 0, 0.26, 0.587, 0.024, 8);
        ball(p, ink, s * 0.235, 0.472, 0.412, 0.056);
      }
      ball(p, red, 0, 0.36, 0.452, 0.057);
      break;
    default:
      ring(p, wood, 0, 0.552, 0, 0.434, 0.24);
      ring(p, c === pink ? ivory : pink, 0, 0.57, 0.124, 0.44, 0.201);
      for (let j = 0; j < 7; j++)
        box(
          p,
          j % 2 ? gold : ivory,
          0.452 * Math.sin(j),
          0.576 + 0.452 * Math.cos(j),
          0.316,
          0.095,
          0.047,
          0.04,
        ).rotation.z = j;
  }
}
export function address(i) {
  const [x, z, s] = place(i),
    corner = [6, 12, 20, 26].includes(i);
  const a = ((s + (corner ? 1 : 0)) * Math.PI) / 2;
  if (corner) return [x - 3.08 * Math.sin(a), z - 3.08 * Math.cos(a), a, 1];
  // Short blocks have a narrower frontage to leave the cross street clear.
  if (s % 2) return [x - 3 * Math.sin(a), z * 0.669, a, 0.69];
  return [x, z - 2.88 * Math.cos(a), a, 0.97];
}
export function house(parent, i, t, lot) {
  const [x, z, a, w] = address(i),
    p = group(parent, x, 0, z, a),
    level = lot?.level || 0;
  p.scale.set(w, 1, 0.94);
  const c = lot
    ? palette[lot.owner]
    : [red, 0x20c5ba, gold, pink, 0xff8752, 0x48aaff, 0xa97bfd][i % 7];
  const h = 1.85 + level * 1.13;
  box(p, 0xfdd496, 0, 0.15, 0, 2.97, 0.28, 3.04, true);
  box(p, ivory, 0, h / 2 + 0.25, 0, 2.51, h, 2.25, true);
  box(p, c, 0, 0.392, 0, 2.581, 0.26, 2.32, true);
  for (const s of [-1, 1]) {
    box(p, navy, s * 0.743, 1.014, 1.133, 0.761, 1.044, 0.094);
    box(p, glass, s * 0.743, 1.02, 1.194, 0.683, 0.934, 0.058);
    box(p, ivory, s * 0.743, 1.02, 1.231, 0.04, 0.944, 0.032);
    box(p, cream, s * 0.743, 0.531, 1.226, 0.842, 0.125, 0.19);
    box(p, glass, s * 1.263, 1.089, 0, 0.045, 0.82, 1.317);
    box(p, ivory, s * 1.296, 1.09, 0, 0.05, 0.83, 0.054);
  }
  box(p, wood, 0, 0.97, 1.16, 0.617, 1.395, 0.121, true);
  box(p, 0x75dcdf, 0, 1.161, 1.24, 0.47, 0.81, 0.057, true);
  ball(p, gold, 0.196, 0.815, 1.27, 0.06);
  for (let k = -4; k <= 4; k++) {
    const v = k % 2 ? ivory : c;
    box(p, v, k * 0.297, 1.86, 1.336, 0.299, 0.146, 0.78, true).rotation.x =
      0.36;
    ball(p, v, k * 0.297, 1.71, 1.674, 0.149, 0.152, 0.086);
  }
  for (let j = 0; j < level; j++) {
    const y = 2.57 + j * 1.13;
    box(p, c, 0, y - 0.531, 0, 2.62, 0.159, 2.38, true);
    for (const s of [-1, 1]) {
      box(p, glass, s * 0.59, y, 1.119, 0.908, 0.671, 0.067);
      box(p, glass, s * 1.26, y, 0, 0.063, 0.702, 1.559);
      box(p, c, s * 0.59, y - 0.332, 1.19, 1, 0.073, 0.219);
    }
  }
  box(p, c, 0, h + 0.29, 0, 2.824, 0.31, 2.61, true);
  if (level < 2) {
    box(p, treats[i % 4], 0, h + 0.46, 0, 2.388, 0.133, 2.16, true);
    storefront(group(p, 0, h + 0.5, 0.2), i, c);
  } else {
    box(p, ivory, 0, h + 0.71, 0, 1.8, 0.6, 1.64, true);
    box(p, c, 0, h + 1, 0, 1.99, 0.226, 1.84, true);
    star(p, gold, 0, h + 1.51, 0.24, 0.572);
  }
  if (lot) {
    tube(p, navy, 1.17, h + 1, 0.83, 0.039, 1.68);
    box(p, c, 0.832, h + 1.54, 0.83, 0.72, 0.487, 0.086);
    star(p, ivory, 0.832, h + 1.54, 0.889, 0.169);
  }
  return batch(p);
}

function ferris(parent, staticPart, x, z) {
  const a = group(staticPart, x, 0, z, -0.23),
    pivot = group(parent, x, 3.62, z, -0.23),
    wheel = group(pivot);
  tube(a, 0xffdd88, 0, 0.126, 0, 3, 0.38);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      bar(a, red, [s * 1.711, 0.23, t * 0.864], [0, 3.61, t * 0.605], 0.132);
    ring(wheel, red, 0, 0, s * 0.34, 2.95, 0.098);
    ring(wheel, gold, 0, 0, s * 0.34, 2.38, 0.063);
  }
  for (let k = 0; k < 12; k++) {
    const angle = (tau * k) / 12;
    bar(
      wheel,
      ivory,
      [0, 0, 0],
      [Math.cos(angle) * 2.95, Math.sin(angle) * 2.95, 0],
      0.052,
    );
  }
  ball(wheel, gold, 0, 0, 0, 0.724, 0.724, 0.65);
  star(wheel, ivory, 0, 0, 0.651, 0.49);
  batch(wheel);
  const cabins = Array.from({ length: 12 }, (_, k) => {
    const p = group(pivot),
      c = [pink, gold, cyan, red][k % 4];
    box(p, c, 0, -0.216, 0, 0.666, 0.404, 0.778, true);
    box(p, glass, 0, 0.087, 0, 0.545, 0.311, 0.673, true);
    box(p, c, 0, 0.295, 0, 0.713, 0.163, 0.804, true);
    return batch(p);
  });
  return (t) => {
    wheel.rotation.z = t * 0.138;
    cabins.forEach((cab, k) => {
      const a = wheel.rotation.z + (tau * k) / 12;
      cab.position.set(Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0);
    });
  };
}
function tower(p, x, z, h, c) {
  const a = group(p, x, 0, z);
  box(a, ivory, 0, h / 2, 0, 2.24, h, 2.26, true);
  for (let j = 0.62; j < h - 0.34; j += 0.72) {
    box(a, c, 0, j, 0, 2.276, 0.457, 2.306, true);
  }
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      box(a, ivory, s * 1.087, h / 2, d * 1.093, 0.124, h, 0.124);
  box(a, ivory, 0, h, 0, 2.433, 0.226, 2.41, true);
  box(a, c, 0, h + 0.339, 0, 1.92, 0.525, 1.92, true);
  if (h > 5) tube(a, red, 0, h + 0.829, 0, 0.061, 1.68);
}
function beach(p, x, z, c) {
  tube(p, wood, x, 0.864, z, 0.043, 1.692);
  tube(p, c, x, 1.721, z, 1.31, 0.582, 0.123, 10);
  tube(p, ivory, x, 1.889, z, 0.715, 0.309, 0.084, 10);
  ball(p, c, x, 2.049, z, 0.11);
  box(p, c, x + 0.6, 0.069, z + 0.437, 0.742, 0.051, 1.669);
  box(p, ivory, x + 0.6, 0.1, z + 1, 0.742, 0.01, 0.18);
}
function civic(p, jail) {
  const accent = jail ? 0x485375 : 0x09bca9,
    wall = jail ? 0x9aa8c0 : ivory;
  box(p, accent, 0, 0.19, 0, 2.89, 0.34, 2.65, true);
  box(p, wall, 0, 1.28, 0, 2.67, 2.14, 2.27, true);
  box(p, accent, 0, 2.31, 0, 2.88, 0.23, 2.49, true);
  for (const s of [-1, 1]) {
    for (const y of [0.88, 1.76]) {
      box(p, navy, s * 0.886, y, 1.152, 0.62, 0.615, 0.062);
      box(
        p,
        jail ? 0x27324b : 0x76d8e3,
        s * 0.886,
        y,
        1.195,
        0.516,
        0.531,
        0.034,
      );
      for (const i of [-1, 0, 1])
        box(
          p,
          jail ? 0xbecadb : ivory,
          s * 0.886 + i * 0.161,
          y,
          1.234,
          0.04,
          0.608,
          0.045,
        );
    }
    box(p, accent, s * 1.339, 1.42, 0, 0.052, 0.91, 1.52);
    for (let i = -2; i <= 2; i++)
      box(p, wall, s * 1.378, 1.42, i * 0.282, 0.048, 0.88, 0.069);
  }
  box(p, navy, 0, 0.959, 1.16, 0.94, 1.406, 0.112, true);
  if (jail) {
    for (let i = -2; i <= 2; i++)
      box(p, 0xb0bed8, i * 0.171, 1, 1.264, 0.073, 1.333, 0.068);
    box(p, gold, 0, 1.955, 1.19, 0.99, 0.365, 0.11, true);
    for (let i = -1; i <= 1; i++)
      box(p, ink, i * 0.255, 1.955, 1.254, 0.132, 0.336, 0.025).rotation.z =
        -0.33;
    ring(p, navy, 0, 3.126, 0, 0.303, 0.085);
    box(p, gold, 0, 2.823, 0, 0.956, 0.691, 0.481, true);
    ball(p, ink, 0, 2.929, 0.25, 0.1);
    box(p, ink, 0, 2.793, 0.25, 0.086, 0.19, 0.052);
    for (const s of [-1, 1]) {
      tube(p, accent, s * 1.11, 2.495, 0, 0.202, 0.163);
      ball(p, red, s * 1.11, 2.654, 0, 0.152, 0.21, 0.152);
    }
  } else {
    for (const s of [-1, 1])
      box(p, 0x82e5ee, s * 0.213, 0.99, 1.241, 0.395, 1.264, 0.045);
    box(p, accent, 0, 1.69, 1.334, 1.222, 0.17, 0.495, true);
    // A raised heart marks the clinic.
    for (const s of [-1, 1])
      ball(p, 0xfa4372, s * 0.23, 2.943, 0, 0.32, 0.32, 0.239);
    box(p, 0xfa4372, 0, 2.763, 0, 0.632, 0.632, 0.361, true).rotation.z =
      Math.PI / 4;
    bar(p, ivory, [-0.329, 2.887, 0.253], [-0.133, 2.887, 0.253], 0.033);
    bar(p, ivory, [-0.133, 2.887, 0.253], [0, 3.018, 0.253], 0.033);
    bar(p, ivory, [0, 3.018, 0.253], [0.111, 2.724, 0.253], 0.033);
    bar(p, ivory, [0.111, 2.724, 0.253], [0.18, 2.887, 0.253], 0.033);
    bar(p, ivory, [0.18, 2.887, 0.253], [0.35, 2.887, 0.253], 0.033);
  }
}
function special(p, type) {
  if (type === "hospital" || type === "jail") civic(p, type === "jail");
  else if (type === "luck") {
    box(p, 0x8851dd, 0, 1.183, 0, 1.54, 1.54, 1.54, true).rotation.y = 0.16;
    const f = group(p, 0, 1.183, 0, 0.16);
    for (const s of [-1, 1]) {
      ball(f, gold, s * 0.629, 0.62, 0.754, 0.067);
      ball(f, gold, s * 0.629, -0.62, 0.754, 0.067);
    }
    star(f, ivory, 0, 0, 0.802, 0.543);
  } else if (type === "gift") {
    box(p, red, 0, 0.958, 0, 1.644, 1.52, 1.666, true);
    box(p, red, 0, 1.615, 0, 1.815, 0.416, 1.819, true);
    box(p, gold, 0, 1, 0, 0.298, 1.601, 1.833);
    box(p, gold, 0, 1, 0, 1.843, 1.688, 0.329);
    for (const s of [-1, 1]) ring(p, gold, s * 0.247, 2.019, 0, 0.242, 0.079);
  } else if (type === "warp") {
    ring(p, 0x8055bb, 0, 1.588, 0, 1.314, 0.204);
    ring(p, 0x49eaff, 0, 1.588, 0.072, 1.126, 0.106);
    ball(p, 0x457dfa, 0, 1.585, 0, 1.084, 1.084, 0.212);
  } else if (type === "bull") {
    for (let s = 0; s < 3; s++)
      box(
        p,
        [cyan, gold, red][s],
        s * 0.66 - 0.66,
        0.65 + s * 0.336,
        0,
        0.617,
        1.3 + s * 0.672,
        1,
        true,
      );
    star(p, gold, 0.683, 3.255, 0, 0.512);
  } else if (type === "start") {
    for (const s of [-1, 1]) {
      tube(p, red, s * 1.16, 1.33, 0, 0.082, 2.66);
      ball(p, gold, s * 1.16, 2.71, 0, 0.179);
    }
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 2; k++)
        box(
          p,
          (k + j) % 2 ? navy : ivory,
          -1.044 + j * 0.232,
          2.119 + k * 0.232,
          0,
          0.233,
          0.233,
          0.092,
        );
    star(p, gold, 0, 2.562, 0.077, 0.391);
  } else {
    palm(p, 0, 0, 1);
    beach(p, -0.68, 1, red);
  }
}
export function town(parent, tiles) {
  const p = group(parent),
    ocean = 0x21bad3;
  box(p, ocean, 0, -0.91, 0, 300, 0.66, 300);
  box(p, 0x69ecdc, 0, -0.607, 0, 41.7, 0.13, 36.6, true);
  box(p, 0xfed289, 0, -0.405, 0, 39, 0.636, 34, true);
  box(p, lawn, 0, -0.154, 0, 31, 0.362, 25, true);
  box(p, 0x6aca54, 0, -0.05, 0, 22, 0.33, 16, true);
  let seed = 134;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 1200; j++) {
    const x = (rand() - 0.5) * 105,
      z = (rand() - 0.5) * 105;
    if (Math.abs(x) > 20.4 || Math.abs(z) > 17.8)
      box(
        p,
        [0x8bedeb, 0x57dbe9, 0x13aeca][j % 3],
        x,
        -0.571,
        z,
        0.26 + rand() * 1.14,
        0.021,
        0.06 + rand() * 0.131,
        true,
      );
  }
  for (let side = 0; side < 4; side++) {
    const a = group(p, 0, 0, 0, (side * Math.PI) / 2),
      w = side % 2 ? 9 : 12,
      z = side % 2 ? 12 : 9;
    box(a, 0xb48a74, 0, 0.088, z, w * 2 + 3.25, 0.246, 3.37, true);
    for (let k = -w; k < w; k += 3) {
      const x = k + 1.5;
      if (k % 2 && !(side === 0 && k === -9)) light(a, x, z + 1.92);
      else flowerbed(a, x, z + 1.933, 2.864);
      if (k % 3 === 0) tree(a, x, z + 2.94, 0.48 + rand() * 0.24);
      if (k % 2) palm(a, x + 1.4, z + 5.038, 0.918 + rand() * 0.387);
      else beach(a, x + 0.2, z + 5.373, [red, cyan, gold, pink][side]);
      for (let m = 0; m < 5; m++)
        bush(
          a,
          cream,
          k + rand() * 3,
          0.004,
          z + 4.21 + rand() * 2.25,
          0.13,
          0.07,
          0.11,
        );
    }
    for (let k = -6; k < 7; k += 3) {
      const b = group(a, k, 0, z + 10.4);
      box(b, wood, 0, -0.32, 0, 2.899, 0.22, 0.43);
      tube(b, wood, 1.4, -0.411, 0, 0.144, 0.942);
    }
    boat(a, -w + 1, z + 13, 0.95);
    boat(a, w - 2, z + 10.7, -0.53);
  }
  for (const [i, t] of tiles.entries()) {
    const [x, z, s] = place(i),
      a = group(p, x, 0, z, (s * Math.PI) / 2);
    const c =
      {
        jail: 0x99abc7,
        hospital: 0x88f6dc,
        luck: 0xbd8afb,
        gift: 0xff8579,
        start: 0xffd446,
        bull: 0x55dfba,
        rest: 0x6edfff,
        warp: 0x6a8af6,
      }[t.type] || 0xfff0cb;
    box(a, 0xf8c47c, 0, 0.211, 0, 2.956, 0.28, 3.04, true);
    box(a, c, 0, 0.313, 0, 2.89, 0.221, 2.948, true);
    for (const k of [-1, 1]) {
      box(
        a,
        t.price ? 0xd5a769 : ivory,
        k * 0.05,
        0.433,
        k * 0.212,
        0.738,
        0.026,
        0.218,
        true,
      ).rotation.y = k * 0.614;
      for (const j of [-1, 1])
        tube(
          a,
          t.price ? 0xf4d9a6 : ivory,
          j * 1.133,
          0.425,
          k * 1.107,
          0.064,
          0.022,
        );
    }
    if (t.price)
      box(a, roofs[t.zone], 0, 0.429, -1.24, 2.034, 0.032, 0.215, true);
    else {
      const [u, v, r, w] = address(i);
      const scene = group(p, u, 0, v, r);
      scene.scale.set(w, 1, 0.94);
      special(scene, t.type);
    }
  }
  const spin = ferris(parent, p, -5.1, 1.1);
  const towers = [
    [0, -1, 5.4, 0x45c9de],
    [2.67, -1.14, 7.2, 0x439ad1],
    [5.38, -1.1, 4.67, 0x46c8bc],
    [6.59, 2.01, 3.58, 0x6ea0e4],
    [0.69, 2.18, 3, 0xff8755],
  ];
  towers.forEach((v) => tower(p, ...v));
  for (let i = -8; i <= 8; i += 1.7) {
    tree(p, i, -3.58, 0.75 + rand() * 0.55);
    if (i < 0.6 || i > 3.19) tree(p, i, 3.659, 0.76 + rand() * 0.32);
  }
  for (let i = 0; i < 4; i++) {
    palm(p, -8.431, -2 + i * 2, 0.918);
    tree(p, 8.494, -2 + i * 2, 0.889);
  }
  tube(p, ivory, 3.705, 0.278, 2.528, 1.628, 0.42);
  tube(p, 0x1de4ef, 3.705, 0.511, 2.528, 1.412, 0.08);
  tube(p, ivory, 3.705, 1.11, 2.528, 0.183, 1.34);
  tube(p, cream, 3.705, 1.492, 2.528, 0.292, 0.361, 0.94);
  star(p, gold, 3.705, 2.114, 2.528, 0.465);
  for (let j = 0; j < 9; j++) {
    const a = group(p, 3.705, 0, 2.528, (j * tau) / 9);
    bar(a, 0x76efff, [0.933, 1.699, 0], [1.3, 0.522, 0], 0.053);
  }
  for (let i = 0; i < 20; i++) {
    const a = group(p, 0, 0, 0, (i * tau) / 20);
    const z = 29 + rand() * 11;
    bush(a, 0x36b6aa, 0, -2, z, 4 + rand() * 4, 2.2 + rand() * 4, 3.5);
    bush(a, 0x8ed44e, 0, -1.11, z, 3.54, 3 + rand() * 3, 2.811);
  }
  batch(p);
  return spin;
}
