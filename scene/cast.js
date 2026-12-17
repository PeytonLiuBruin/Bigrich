import * as T from "three";
import {
  box,
  group,
  ball,
  tube,
  bar,
  star,
  batch,
  ink,
  ivory,
  navy,
  palette,
  red,
  gold,
  tau,
} from "./shapes.js";

export function mascot(parent, id) {
  const root = group(parent),
    torso = group(root),
    face = group(torso, 0, 1.49),
    suit = palette[id];
  const fur = [0xff9e35, 0xd78345, ivory, 0xfff3e9][id],
    blush = 0xff8581;
  const limbs = [];
  ball(torso, suit, 0, 0.73, 0, 0.45, 0.54, 0.37);
  ball(torso, ivory, 0, 0.73, 0.115, 0.37, 0.42, 0.305);
  box(torso, 0xb86c34, 0, 0.75, -0.34, 0.6, 0.62, 0.3, true);
  box(torso, gold, 0, 0.9, -0.5, 0.6, 0.2, 0.1, true);
  tube(torso, suit, 0, 1.05, 0, 0.48, 0.21, 0.43);
  star(torso, gold, 0, 0.92, 0.445, 0.145);
  ball(face, fur, 0, 0, 0, 0.76, 0.635, 0.66);
  for (const s of [-1, 1]) {
    const leg = group(root, s * 0.21, 0.5, 0),
      arm = group(torso, s * 0.39, 0.92, 0);
    limbs.push({ leg, arm, s });
    ball(leg, navy, 0, -0.16, 0, 0.158, 0.21, 0.16);
    ball(leg, suit, 0, -0.33, 0.07, 0.202, 0.165, 0.26);
    ball(leg, ivory, 0, -0.4, 0.07, 0.2, 0.096, 0.258);
    ball(arm, suit, s * 0.08, -0.14, 0, 0.164, 0.21, 0.169);
    ball(arm, fur, s * 0.12, -0.332, 0.04, 0.15, 0.16, 0.16);
    if (id < 2) {
      const ear = group(face, s * 0.485, 0.52, -0.04);
      ear.rotation.z = -s * 0.38;
      tube(ear, fur, 0, 0, 0, 0.31, 0.64, 0.045, 8);
      tube(
        ear,
        id === 0 ? blush : 0x894938,
        0,
        0.01,
        0.086,
        0.207,
        0.427,
        0.024,
        8,
      );
      ball(face, ivory, s * 0.235, -0.207, 0.423, 0.355, 0.262, 0.183);
    } else if (id === 2) {
      ball(face, ink, s * 0.53, 0.474, -0.085, 0.242);
      ball(face, ink, s * 0.316, 0.046, 0.564, 0.19, 0.245, 0.086).rotation.z =
        s * 0.45;
    } else {
      const ear = group(face, s * 0.32, 0.79, 0);
      ear.rotation.z = -s * 0.22;
      ball(ear, fur, 0, 0, 0, 0.183, 0.464, 0.16);
      ball(ear, blush, 0, 0.02, 0.068, 0.115, 0.365, 0.106);
    }
    if (id === 0)
      ball(
        face,
        0xc76126,
        s * 0.142,
        0.42,
        0.47,
        0.054,
        0.147,
        0.05,
      ).rotation.z = s * 0.32;
    if (id === 1)
      ball(face, ivory, s * 0.294, 0.243, 0.555, 0.092, 0.052, 0.059);
    ball(
      face,
      ink,
      s * 0.31,
      0.06,
      id === 2 ? 0.632 : 0.589,
      0.092,
      0.121,
      0.075,
    );
    ball(face, 0xffffff, s * 0.286, 0.11, id === 2 ? 0.7 : 0.653, 0.029);
    ball(face, blush, s * 0.48, -0.109, 0.485, 0.111, 0.054, 0.036).rotation.y =
      s * 0.65;
    ball(face, ivory, s * 0.102, -0.155, 0.592, 0.146, 0.124, 0.097);
    bar(face, ink, [0, -0.163, 0.698], [s * 0.071, -0.214, 0.689], 0.014);
    bar(
      face,
      ink,
      [s * 0.071, -0.214, 0.689],
      [s * 0.134, -0.179, 0.688],
      0.014,
    );
  }
  ball(face, ink, 0, -0.121, 0.687, 0.081, 0.052, 0.036);
  if (id === 0) ball(face, 0xcb682b, 0, 0.426, 0.474, 0.049, 0.19, 0.055);
  if (id === 3) {
    ball(face, red, 0.44, 0.518, 0.22, 0.157, 0.115, 0.127);
    ball(face, red, 0.229, 0.526, 0.22, 0.157, 0.115, 0.127);
  }
  const tail = group(torso, 0, 0.53, -0.25);
  ball(tail, fur, 0, 0, -0.32, 0.145, 0.138, 0.414);
  ball(tail, ivory, 0, 0.04, -0.662, 0.14, 0.147, 0.168);
  batch(face);
  return {
    root,
    pose(t, walk = 0) {
      const phase = walk ? walk * 2 * Math.PI : t * 2.7 + id;
      torso.position.y = walk
        ? Math.abs(Math.sin(phase)) * 0.135
        : Math.sin(phase) * 0.028;
      face.rotation.z = Math.sin(t * 1.8 + id) * 0.052;
      tail.rotation.y = Math.sin(t * 5 + id) * 0.53;
      for (const { arm, leg, s } of limbs) {
        arm.rotation.x = s * Math.sin(phase) * (walk ? 0.81 : 0.11);
        leg.rotation.x = -s * Math.sin(phase) * (walk ? 0.93 : 0);
        leg.position.y =
          0.5 + (walk ? Math.max(0, s * Math.cos(phase)) * 0.16 : 0);
      }
    },
  };
}

// Face normals are paired to sum to seven. Orient the chosen face toward the viewer after tumbling.
export function dice(parent) {
  const root = group(parent),
    targets = [];
  box(root, 0xfffbed, 0, 0, 0, 1, 1, 1, true);
  const axes = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  axes.forEach((d, i) => {
    const f = group(root);
    f.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      new T.Vector3(...d),
    );
    targets.push(f.quaternion.clone().invert());
    const dot = (x, y) =>
      (tube(
        f,
        i === 0 || i === 3 ? red : navy,
        x * 0.263,
        y * 0.263,
        0.503,
        i === 0 ? 0.155 : 0.086,
        0.015,
        0.086,
        24,
      ).rotation.x = -Math.PI / 2);
    if (i % 2 === 0) dot(0, 0);
    if (i >= 1) {
      dot(-1, 1);
      dot(1, -1);
    }
    if (i >= 3) {
      dot(-1, -1);
      dot(1, 1);
    }
    if (i === 5) {
      dot(1, 0);
      dot(-1, 0);
    }
  });
  batch(root);
  root.visible = false;
  const spin = new T.Quaternion(),
    tilt = new T.Quaternion();
  const axis = new T.Vector3(0.78, 1, 0.27).normalize();
  const lean = new T.Vector3(0.92, -0.25, 0.18).normalize();
  const up = new T.Vector3(0, 1, 0);
  // The camera is the parent. Project a fixed pixel size so portrait phones keep a clear view.
  return (n, t, width = 1, height = 1, reduced = false) => {
    root.visible = t < 1;
    if (!root.visible) return;
    const depth = 2.6;
    const unit =
      (2 * depth * Math.tan(T.MathUtils.degToRad(parent.fov / 2))) / height;
    const side = Math.min(93, Math.min(width, height) * 0.128);
    const k = Math.min(1, t / 0.73),
      e = 1 - (1 - k) ** 1.42;
    const flight = reduced ? 0 : Math.sin(Math.PI * k);
    const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * flight;
    const top = Math.min(height * 0.22, Math.max(0, height * 0.5 - 160));
    root.position.set(
      unit * side * flight * (k - 0.46) * 2.1,
      unit * (top + side * bounce * 0.82),
      -depth,
    );
    root.scale.setScalar(unit * side * Math.min(1, t * 12, (1 - t) * 10));
    // Rotate continuously relative to the final face. Avoid interpolation snapping through the result.
    spin.setFromAxisAngle(
      reduced ? up : axis,
      (1 - e) * tau * (reduced ? 0.25 : 1.82),
    );
    tilt.setFromAxisAngle(
      lean,
      (reduced ? 0 : 1.18) * Math.sin(k * Math.PI * 3) * (1 - k),
    );
    root.quaternion
      .copy(spin)
      .multiply(tilt)
      .multiply(targets[n - 1]);
  };
}
