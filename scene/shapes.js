import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const ivory = 0xfff9e3,
  red = 0xff5042,
  ink = 0x39253a,
  gold = 0xffb415,
  navy = 0x254472,
  glass = 0x338eb0,
  green = 0x4bc45e,
  cyan = 0x17c6ca,
  pink = 0xff7396;
const cube = new T.BoxGeometry(),
  soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.105);
const sphere = new T.SphereGeometry(1, 16, 12),
  pebble = new T.DodecahedronGeometry(1, 0);
const shapes = new Map(),
  mats = new Map();
function cached(k, build) {
  if (!shapes.has(k)) shapes.set(k, build());
  return shapes.get(k);
}
export function group(p, x = 0, y = 0, z = 0, yaw = 0) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  return g;
}
function model(p, geo, c, x, y, z, a, b, d) {
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.78 }));
  const m = new T.Mesh(geo, mats.get(c));
  m.scale.set(a, b, d);
  m.position.set(x, y, z);
  p.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const box = (p, c, x, y, z, w, h, d, round = false) =>
  model(p, round ? soft : cube, c, x, y, z, w, h, d);
export const ball = (p, c, x, y, z, w, h = w, d = w, low = false) =>
  model(p, low ? pebble : sphere, c, x, y, z, w, h, d);
export const bush = (p, c, x, y, z, w, h = w, d = w) =>
  ball(p, c, x, y, z, w, h, d, true);
export function tube(p, c, x, y, z, base, h, top = base, n = 16) {
  const ratio = top / base;
  return model(
    p,
    cached("c" + ratio + ":" + n, () => new T.CylinderGeometry(ratio, 1, 1, n)),
    c,
    x,
    y,
    z,
    base,
    h,
    base,
  );
}
export function bar(p, c, a, b, r) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a)),
    l = v.length();
  const m = tube(
    p,
    c,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    r,
    l,
    r,
    8,
  );
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return m;
}
export function ring(p, c, x, y, z, r, w) {
  return model(
    p,
    cached("r" + w / r, () => new T.TorusGeometry(1, w / r, 8, 48)),
    c,
    x,
    y,
    z,
    r,
    r,
    r,
  );
}
export function flat(p, c, x, y, z, r, w) {
  const m = ring(p, c, x, y, z, r, w);
  m.rotation.x = Math.PI / 2;
  return m;
}
export function star(p, c, x, y, z, r) {
  const shape = cached("star", () => {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        q = i % 2 ? 0.54 : 1;
      s[i ? "lineTo" : "moveTo"](Math.sin(a) * q, Math.cos(a) * q);
    }
    s.closePath();
    return new T.ExtrudeGeometry(s, {
      depth: 0.18,
      bevelSegments: 2,
      bevelThickness: 0.06,
      bevelSize: 0.055,
    });
  });
  return model(p, shape, c, x, y, z, r, r, r);
}
// Collapse static scenery into one instanced draw per geometry. Moving parts keep their own pivots.
const material = new T.MeshStandardMaterial({ roughness: 0.78 });
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert(),
    byType = new Map();
  root.traverse((m) => {
    if (!m.isMesh) return;
    if (!byType.has(m.geometry)) byType.set(m.geometry, []);
    byType.get(m.geometry).push(m);
  });
  root.clear();
  for (const [geo, list] of byType) {
    const m = new T.InstancedMesh(geo, material, list.length);
    list.forEach((piece, i) => {
      m.setMatrixAt(
        i,
        new T.Matrix4().multiplyMatrices(inverse, piece.matrixWorld),
      );
      m.setColorAt(i, piece.material.color);
    });
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  }
  return root;
}
export function remove(root) {
  root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
  });
  root.removeFromParent();
}
export const tau = 2 * Math.PI;
export function place(i) {
  i = (i + 2) % 28;
  return i < 8
    ? [-12 + 3 * i, 9, 0]
    : i < 14
      ? [12, 9 - 3 * (i - 8), 1]
      : i < 22
        ? [12 - 3 * (i - 14), -9, 2]
        : [-12, -9 + 3 * (i - 22), 3];
}
export const palette = [0xff483b, 0x278cff, 0x1fbc8e, 0x9753eb];
