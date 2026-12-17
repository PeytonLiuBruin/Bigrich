import * as T from "three";
import {
  group,
  box,
  flat,
  tau,
  place,
  gold,
  ivory,
  palette,
  star,
  remove,
} from "./shapes.js";
import { mascot, dice } from "./cast.js";
import { town, house, address } from "./town.js";

const clamp = T.MathUtils.clamp;
const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const smooth = (t) => t * t * (3 - 2 * t);
const motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function tween(ms, step, keepFrames = false) {
  let elapsed = 0,
    previous = performance.now();
  return new Promise((resolve) => {
    function draw() {
      const now = performance.now();
      elapsed += Math.min(now - previous, keepFrames ? 85 : Infinity);
      previous = now;
      const t = document.hidden ? 1 : Math.min(elapsed / ms, 1);
      step(t);
      if (t >= 1) resolve();
      else requestAnimationFrame(draw);
    }
    draw();
  });
}
export function world(host, tiles, inspect) {
  const render = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const canvas = render.domElement;
  host.append(canvas);
  canvas.setAttribute(
    "aria-label",
    "金币湾 3D 街区，拖动旋转，滚轮缩放，点选地块",
  );
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 160);
  scene.add(camera);
  scene.background = new T.Color(0x9de7ff);
  scene.fog = new T.Fog(0xb4eaff, 28, 56);
  scene.add(new T.HemisphereLight(0xfffaff, 0xffdeca, 1.77));
  const sun = new T.DirectionalLight(0xfff0d5, 2.28);
  sun.position.set(-13, 24, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -24,
    right: 24,
    bottom: -24,
    top: 24,
    near: 0.4,
    far: 66,
  });
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.00019;
  sun.shadow.radius = 2;
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  scene.add(sun);
  const oceanLight = new T.DirectionalLight(0xadf2ff, 1.06);
  oceanLight.position.set(3, 4, -5);
  scene.add(oceanLight);
  const spin = town(scene, tiles);
  const actors = palette.map((_, id) => mascot(scene, id));
  const pads = tiles.map((t, i) => {
    const [x, z] = place(i);
    return new T.Vector3(x, 0.438, z);
  });
  const roll = dice(camera);
  const coins = Array.from({ length: 12 }, () => {
    const m = group(scene);
    star(m, gold, 0, 0, 0, 0.18);
    m.visible = false;
    return m;
  });
  const heroHalo = flat(scene, 0xffa406, 0, 0.465, 0, 1.012, 0.091);
  const border = flat(scene, ivory, 0, 0.467, 0, 1.112, 0.049);

  const signs = tiles.map((t, i) => {
    const tag = document.createElement("button");
    tag.className = "sign " + t.type;
    tag.dataset.a = "tile:" + i;
    tag.addEventListener("pointerdown", (e) => e.stopPropagation());
    host.append(tag);
    return tag;
  });
  const marker = document.createElement("div");
  marker.className = "marker";
  host.append(marker);
  const lots = [];
  let state,
    walking = -1,
    progress = 0,
    focus = 0,
    zoom = 1,
    offset = 0,
    overview = false,
    width = 0,
    height = 0,
    first = true,
    yaw = 0,
    elev = 0,
    distance = 0,
    flash = null,
    rolling = false;
  const center = new T.Vector3(),
    aim = center.clone(),
    tmp = center.clone(),
    point = new T.Vector3();
  const screen = (v) => {
    tmp.copy(v).project(camera);
    return [((1 + tmp.x) * width) / 2, ((1 - tmp.y) * height) / 2, tmp.z];
  };
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        1.8,
        Math.sqrt(2650000 / (width * height)),
      ),
    );
    render.setSize(width, height, false);
  }
  new ResizeObserver(resize).observe(host);
  resize();
  function sync(g) {
    state = { turn: g.turn, land: g.land };
    focus = g.players[g.turn].pos;
    g.players.forEach((p) => {
      const a = actors[p.id],
        others = g.players.filter((q) => q.pos === p.pos && !q.out);
      const j = others.indexOf(p),
        s = p.id === g.turn;
      const angle = (place(p.pos)[2] * Math.PI) / 2;
      const lateral = (j - (others.length - 1) / 2) * 1.29;
      const depth = others.length === 1 ? 0 : s ? 0.19 : -0.117;
      a.root.position
        .copy(pads[p.pos])
        .add(
          new T.Vector3(lateral, 0, depth).applyAxisAngle(
            new T.Vector3(0, 1, 0),
            angle,
          ),
        );
      a.root.scale.setScalar(s ? 1 : others.length > 1 ? 0.69 : 0.84);
    });
    actors.forEach(
      (a, i) => (a.root.visible = !!g.players[i] && !g.players[i].out),
    );
    for (const [i, t] of tiles.entries()) {
      const crowd = g.players.filter((p) => p.pos === i && !p.out);
      signs[i].style.setProperty(
        "--occupants",
        JSON.stringify(crowd.map((p) => p.name.slice(0, 2)).join(" ")),
      );
      signs[i].classList.toggle("occupied", !!crowd.length);
      signs[i].classList.toggle("hereNow", crowd.includes(g.players[g.turn]));
      const l = g.land[i],
        key = l ? l.owner + "-" + l.level : "free";
      if (lots[i]?.key === key) continue;
      if (lots[i]) remove(lots[i].mesh);
      if (t.price) {
        const mesh = house(scene, i, t, l);
        if (lots[i] && l) {
          flash = { start: performance.now(), pos: pads[i], mesh };
        }
        lots[i] = { key, mesh };
      }
      const sign = signs[i];
      sign.style.setProperty(
        "--stripe",
        l ? "#" + palette[l.owner].toString(16).padStart(6, "0") : "",
      );
      sign.textContent = t.name;
      if (t.price) {
        const sub = document.createElement("span");
        sub.textContent = l
          ? g.players[l.owner].name + " · " + l.level + "级"
          : "$" + t.price.toLocaleString("en-US");
        sign.append(sub);
      }
    }
    const hero = g.players[g.turn];
    marker.textContent = hero.name;
    marker.style.setProperty(
      "--accent",
      "#" + palette[g.turn].toString(16).padStart(6, "0"),
    );
  }
  function labels(t) {
    const positions = [];
    const hero = actors[state.turn].root;
    const [hx, hy] = screen(
      point.copy(hero.position).add(new T.Vector3(0, 2.76, 0)),
    );
    marker.style.transform =
      "translate3d(" +
      Math.round(hx) +
      "px," +
      Math.round(hy + Math.sin(t * 3) * 2) +
      "px,0) translate(-50%,-100%)";
    marker.hidden = !hero.visible || rolling || overview;
    if (!overview) positions.push([hx, hy - 10]);
    for (let d = 0; d < 28; d++) {
      const i =
          (Math.round(focus) + (d % 2 ? 1 : -1) * Math.ceil(d / 2) + 28) % 28,
        el = signs[i];
      const s = place(i)[2];
      if (overview) point.copy(pads[i]);
      else {
        const [u, v] = address(i);
        point.set(
          u,
          tiles[i].price ? 3.73 + (state.land[i]?.level || 0) * 1.16 : 3.27,
          v,
        );
      }
      const [px, py, pz] = screen(point);
      const num = Math.min(d ? Math.ceil(d / 2) : 0, 14);
      let visible =
        !rolling &&
        pz < 1 &&
        pz > 0 &&
        px > 23 &&
        px < width - 23 &&
        py > (overview ? 46 : 97) &&
        py < height - 66;
      if (!overview) {
        visible =
          visible &&
          num < 6 &&
          Math.cos(yaw - (s * Math.PI) / 2) > 0.05 &&
          !positions.some(
            ([a, b]) => Math.abs(a - px) < 75 && Math.abs(b - py) < 50,
          );
        if (width < 761 && (py < 162 || (py < 278 && px > width - 95)))
          visible = false;
        if (width > 760 && py < 425 && (px < 246 || px > width - 126))
          visible = false;
      }
      if (el.hidden === visible) el.hidden = !visible;
      if (visible) {
        positions.push([px, py]);
        el.style.transform =
          "translate3d(" +
          Math.round(px) +
          "px," +
          Math.round(py) +
          "px,0) translate(-50%,-50%)";
      }
    }
  }
  let lastTime = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (
      !state ||
      document.hidden ||
      now - lastTime < 1000 / (walking >= 0 || rolling ? 64 : 36)
    )
      return;
    const dt = Math.min((now - lastTime) / 1000, 0.09);
    lastTime = now;
    const t = now / 1000;
    const active = actors[state.turn].root;
    const side = place(Math.round(focus) % 28)[2];
    const targetYaw = overview ? 0 : (side * Math.PI) / 2 - 0.42 + offset;
    const targetElevation = overview ? 1.47 : 0.636;
    const dist = overview
      ? Math.max(53, 54 / camera.aspect)
      : clamp(32 / camera.aspect, 16, 26) * zoom;
    const speed = first || motion ? 1 : 1 - Math.exp(-dt * 4.3);
    yaw += diff(targetYaw, yaw) * speed;
    elev += (targetElevation - elev) * speed;
    distance += (dist - distance) * speed;
    if (overview) aim.set(0, 0.6, height <= 540 ? 1.6 : 0);
    else {
      aim.copy(active.position);
      aim.y = 1.43;
      aim.x += Math.cos(yaw) * (width < 680 ? 0.38 : 1.22);
      aim.z -= Math.sin(yaw) * (width < 680 ? 0.38 : 1.22);
    }
    center.lerp(aim, first || motion ? 1 : 1 - Math.exp(-dt * 6.7));
    camera.position
      .set(
        Math.sin(yaw) * Math.cos(elev),
        Math.sin(elev),
        Math.cos(yaw) * Math.cos(elev),
      )
      .multiplyScalar(distance)
      .add(center);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    scene.fog.near = distance + 7;
    scene.fog.far = distance + 30;
    first = false;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (i !== walking)
        a.root.rotation.y = yaw + 0.18 * Math.sin(t * 0.84 + i * 1.8);
      a.pose(motion ? 0 : t, i === walking ? progress : 0);
    }
    heroHalo.position.set(active.position.x, 0.474, active.position.z);
    border.position.copy(heroHalo.position);
    heroHalo.scale.setScalar(1 + 0.052 * Math.sin(t * 4));
    if (flash) {
      const u = Math.min(1, (now - flash.start) / 1100);
      flash.mesh.scale.y = 1 - Math.cos(u * 10) * (1 - u) ** 3 * 0.85;
      coins.forEach((coin, i) => {
        coin.visible = u < 1;
        coin.position
          .copy(flash.pos)
          .add(
            new T.Vector3(
              Math.sin(i * 2.4) * u * 2,
              Math.sin(u * Math.PI) * (2.3 + i * 0.19),
              Math.cos(i * 2.4) * u * 2,
            ),
          );
        coin.rotation.set(0, t * 5, i + u * 4);
      });
      if (u >= 1) flash = null;
    }
    if (!motion) spin(t);
    labels(t);
    render.render(scene, camera);
  }
  requestAnimationFrame(frame);
  function view(all = false) {
    overview = all;
    offset = 0;
    zoom = 1;
    host.classList.toggle("overview", all);
    document.body.classList.toggle("overviewMode", all);
    return all;
  }
  let pointerStart;
  canvas.addEventListener("pointerdown", (e) => {
    if (rolling || walking >= 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointerStart = { x: e.clientX, y: e.clientY, offset, zoom };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointerStart || overview) return;
    offset = pointerStart.offset - (e.clientX - pointerStart.x) * 0.0065;
    zoom = clamp(
      pointerStart.zoom + (e.clientY - pointerStart.y) * 0.002,
      0.66,
      1.43,
    );
  });
  canvas.addEventListener("pointercancel", () => (pointerStart = null));
  canvas.addEventListener("pointerup", (e) => {
    if (!pointerStart) return;
    const p = pointerStart;
    pointerStart = null;
    if (Math.hypot(p.x - e.clientX, p.y - e.clientY) > 7) return;
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2((p.x / width) * 2 - 1, 1 - (p.y / height) * 2),
      camera,
    );
    const hit = ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -0.43),
      new T.Vector3(),
    );
    if (!hit) return;
    const i = pads.findIndex(
      (v) => Math.abs(hit.x - v.x) < 1.5 && Math.abs(hit.z - v.z) < 1.5,
    );
    if (i >= 0) return inspect(i);
    // Also accept taps on the building facade above its footprint.
    const hits = ray.intersectObjects(
      lots.filter(Boolean).map((lot) => lot.mesh),
      true,
    );
    if (hits.length) {
      const j = lots.findIndex((lot) => lot?.mesh === hits[0].object.parent);
      if (j >= 0) inspect(j);
    }
  });
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!overview) zoom = clamp(zoom + e.deltaY * 0.00085, 0.66, 1.43);
    },
    { passive: true },
  );
  return {
    sync,
    view,
    all: () => overview,
    zoomBy: (f) => (zoom = clamp(zoom * f, 0.66, 1.43)),
    async travel(id, from, n, to, tempo, note, announce) {
      view();
      rolling = true;
      pointerStart = null;
      const a = actors[id].root;
      try {
        let said = false;
        await tween(
          tempo.throw,
          (t) => {
            roll(n, t, width, height, motion);
            if (!said && t >= 0.73) {
              said = true;
              announce();
            }
          },
          true,
        );
        rolling = false;
        walking = id;
        a.scale.setScalar(1);
        for (let k = 1; k <= n; k++) {
          const i = (from + k) % 28,
            prev = a.position.clone(),
            dest = pads[i],
            dir = Math.atan2(dest.x - prev.x, dest.z - prev.z);
          const head = a.rotation.y;
          await tween(tempo.step, (t) => {
            progress = k - 1 + t;
            a.rotation.y = head + diff(dir, head) * smooth(Math.min(1, 3 * t));
            a.position.lerpVectors(prev, dest, 0.65 * t + 0.35 * smooth(t));
            a.position.y += Math.sin(t * Math.PI) * 0.134;
            if (t > 0.42) focus = i;
          });
          note(k, i);
        }
        if (to !== (from + n) % 28) {
          await sleep(380);
          await tween(820, (t) => {
            a.scale.setScalar(0.04 + Math.abs(t - 0.5) * 1.92);
            if (t > 0.5) {
              a.position.copy(pads[to]);
              focus = to;
            }
          });
        }
        const rot = a.rotation.y;
        await tween(
          376,
          (t) => (a.rotation.y = rot + diff(yaw, rot) * smooth(t)),
        );
      } finally {
        walking = -1;
        rolling = false;
        roll(n, 1);
      }
    },
  };
}
