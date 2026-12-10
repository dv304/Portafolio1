// Joyas en 3D (Three.js) para el hero.
// Van rotando solas entre varios modelados (solitario, engranajes, tornillo y tuerca, rodamiento)
// y cada pocos segundos cambian de metal y de piedra. Flotan y siguen el mouse.
// Si WebGL no está disponible, queda la imagen de respaldo en CSS.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("ring3d");
const stage = canvas?.parentElement;

const COLOR_EVERY = 4000; // ms entre cambios de color
const MODEL_EVERY = 8000; // ms entre cambios de modelo

// ✏️ Combinaciones de metal + piedra
const LOOKS = [
  { ind: "Acero inoxidable", name: "Plata · Diamante",         metal: 0xf2f2f2, gem: 0xc9cdd3, pave: 0xffffff },
  { ind: "Latón", name: "Oro amarillo · Esmeralda", metal: 0xf3c25e, gem: 0x07874a, pave: 0x9ff0c8 },
  { ind: "Cobre", name: "Oro rosa · Rubí",          metal: 0xf0ab92, gem: 0xb3001f, pave: 0xffb3c2 },
  { ind: "Aluminio", name: "Oro blanco · Zafiro",      metal: 0xe6edf3, gem: 0x1534b8, pave: 0xa9c0ff },
  { ind: "Bronce", name: "Oro amarillo · Amatista",  metal: 0xf3c25e, gem: 0x6a1fb0, pave: 0xdcb8ff },
];

// ---------- Diamante talla brillante ----------
function brilliant(r) {
  const D = 2 * r;
  const gh = 0.02 * D, crownH = 0.15 * D, pavD = 0.43 * D;
  const rT = 0.56 * r, rS = 0.8 * r;
  const ang = (k, n) => (k / n) * Math.PI * 2;
  const P = (a, rad, y) => new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad);
  const top = gh + crownH;
  const Tc = new THREE.Vector3(0, top, 0);
  const T = [...Array(8)].map((_, i) => P(ang(i, 8), rT, top));
  const S = [...Array(8)].map((_, i) => P(ang(i + 0.5, 8), rS, gh + crownH * 0.45));
  const Gt = [...Array(16)].map((_, j) => P(ang(j, 16), r, gh));
  const Gb = [...Array(16)].map((_, j) => P(ang(j, 16), r, 0));
  const L = [...Array(8)].map((_, i) => P(ang(i + 0.5, 8), 0.22 * r, -pavD * 0.78));
  const C = new THREE.Vector3(0, -pavD, 0);
  const m8 = (i) => (i + 8) % 8, m16 = (j) => (j + 16) % 16;
  const tris = [];
  for (let i = 0; i < 8; i++) {
    tris.push([Tc, T[i], T[m8(i + 1)]]);
    tris.push([T[i], S[i], T[m8(i + 1)]]);
    tris.push([T[i], S[m8(i - 1)], Gt[2 * i]], [T[i], Gt[2 * i], S[i]]);
    tris.push([S[i], Gt[2 * i], Gt[m16(2 * i + 1)]], [S[i], Gt[m16(2 * i + 1)], Gt[m16(2 * i + 2)]]);
    tris.push([Gb[2 * i], Gb[m16(2 * i + 1)], L[i]], [Gb[m16(2 * i + 1)], Gb[m16(2 * i + 2)], L[i]]);
    tris.push([Gb[2 * i], L[i], C], [Gb[2 * i], C, L[m8(i - 1)]]);
  }
  for (let j = 0; j < 16; j++) tris.push([Gt[j], Gb[j], Gb[m16(j + 1)]], [Gt[j], Gb[m16(j + 1)], Gt[m16(j + 1)]]);
  const pos = [];
  const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), c = new THREE.Vector3();
  for (let [a, b, d] of tris) {
    e1.subVectors(b, a); e2.subVectors(d, a); n.crossVectors(e1, e2);
    c.copy(a).add(b).add(d).divideScalar(3);
    if (n.dot(c) < 0) [b, d] = [d, b]; // todas las caras hacia afuera
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// ---------- Aro con perfil variable ----------
const R_IN = 1.0;
const taper = (th) => Math.pow((1 + Math.cos(th)) / 2, 6); // 1 arriba, 0 abajo
function bandGeometry(halfT, halfW, segA = 320, segP = 40) {
  const pos = [], idx = [];
  const nExp = 2 / 3.2;
  for (let i = 0; i < segA; i++) {
    const th = (i / segA) * Math.PI * 2;
    const t = halfT(th), w = halfW(th), rc = R_IN + t;
    const dx = Math.sin(th), dy = Math.cos(th);
    for (let j = 0; j < segP; j++) {
      const ps = (j / segP) * Math.PI * 2, cs = Math.cos(ps), sn = Math.sin(ps);
      const u = t * Math.sign(cs) * Math.pow(Math.abs(cs), cs < 0 ? 1 : nExp); // interior "comfort fit"
      const v = w * Math.sign(sn) * Math.pow(Math.abs(sn), nExp);
      pos.push(dx * (rc + u), dy * (rc + u), v);
    }
  }
  for (let i = 0; i < segA; i++) {
    const i2 = (i + 1) % segA;
    for (let j = 0; j < segP; j++) {
      const j2 = (j + 1) % segP;
      const a = i * segP + j, b = i2 * segP + j, c = i2 * segP + j2, d = i * segP + j2;
      idx.push(a, d, b, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.02).texture;

  // mapa de refracción para las piedras
  const cubeRT = new THREE.WebGLCubeRenderTarget(256);
  new THREE.CubeCamera(0.1, 100, cubeRT).update(renderer, room);
  cubeRT.texture.mapping = THREE.CubeRefractionMapping;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.35, 7.2);
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.6); rim.position.set(-4, 2, -3); scene.add(rim);

  // ---------- materiales (compartidos por todos los modelos) ----------
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, metalness: 1, roughness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.05, envMapIntensity: 1.4 });
  const gemRefract = new THREE.MeshBasicMaterial({ color: 0xc9cdd3, envMap: cubeRT.texture, refractionRatio: 1 / 2.42 });
  const gemReflect = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 1, roughness: 0, envMapIntensity: 2.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const paveMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0, envMapIntensity: 3, clearcoat: 1 });

  const UP = new THREE.Vector3(0, 1, 0), FRONT = new THREE.Vector3(0, 0, 1), ONE = new THREE.Vector3(1, 1, 1);
  const gemCache = {};
  const gemGeo = (r) => (gemCache[r] ||= brilliant(r));
  const gem = (r) => { const g = new THREE.Group(); g.add(new THREE.Mesh(gemGeo(r), gemRefract), new THREE.Mesh(gemGeo(r), gemReflect)); return g; };
  // muchas piedras iguales en una sola llamada de dibujo
  const gemSet = (r, mats, placements) => {
    const group = new THREE.Group();
    mats.forEach((mat) => {
      const im = new THREE.InstancedMesh(gemGeo(r), mat, placements.length);
      placements.forEach((m, k) => im.setMatrixAt(k, m));
      group.add(im);
    });
    return group;
  };
  const beadsAt = (positions, size = 0.012) => {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), metal, positions.length);
    const m = new THREE.Matrix4();
    positions.forEach((p, k) => im.setMatrixAt(k, m.makeTranslation(p.x, p.y, p.z)));
    return im;
  };

  // engaste de garras: y=0 es la base, la piedra queda arriba
  function head(rd, prongs = 6) {
    const s = rd / 0.33, gy = 0.3 * s;
    const g = new THREE.Group();
    const gal = new THREE.Mesh(new THREE.TorusGeometry(0.23 * s, 0.02 * s, 16, 64), metal);
    gal.rotation.x = Math.PI / 2; gal.position.y = 0.15 * s; g.add(gal);
    const gal2 = gal.clone(); gal2.scale.setScalar(0.62); gal2.position.y = 0.05 * s; g.add(gal2);
    for (let i = 0; i < prongs; i++) {
      const a = (i / prongs) * Math.PI * 2 + Math.PI / prongs;
      const at = (rad, y) => new THREE.Vector3(Math.cos(a) * rad * s, y, Math.sin(a) * rad * s);
      const curve = new THREE.CatmullRomCurve3([at(0.1, -0.06 * s), at(0.22, 0.12 * s), at(0.335, gy - 0.02 * s), at(0.345, gy + 0.04 * s), at(0.29, gy + 0.09 * s)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, Math.max(0.018, 0.026 * s), 12), metal));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.034 * s, 16, 12), metal);
      tip.position.copy(at(0.29, gy + 0.09 * s)); tip.scale.set(1, 0.75, 1); g.add(tip);
    }
    const stone = gem(rd); stone.position.y = gy; g.add(stone);
    return g;
  }
  // pone un objeto sobre el aro en el ángulo a (0 = arriba), mirando hacia afuera
  const onBand = (obj, a, radius) => {
    obj.position.set(Math.sin(a) * radius, Math.cos(a) * radius, 0);
    obj.rotation.z = -a;
    return obj;
  };
  const outward = (a, radius, sink = 0) => {
    const d = new THREE.Vector3(Math.sin(a), Math.cos(a), 0);
    return new THREE.Matrix4().compose(d.clone().multiplyScalar(radius - sink), new THREE.Quaternion().setFromUnitVectors(UP, d), ONE);
  };

  // ===== Modelo 1: Solitario con pavé =====
  function solitaire() {
    const tT = (th) => 0.07 + 0.035 * taper(th), tW = (th) => 0.095 + 0.04 * taper(th);
    const outerR = (th) => R_IN + 2 * tT(th);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(bandGeometry(tT, tW), metal));
    const angles = []; for (let a = 0.38; a <= 1.25; a += 0.085) angles.push(a, -a);
    g.add(gemSet(0.034, [paveMat], angles.map((a) => outward(a, outerR(a), 0.004))));
    g.add(beadsAt(angles.flatMap((a) => [-1, 1].map((sd) => new THREE.Vector3(Math.sin(a) * (outerR(a) + 0.008), Math.cos(a) * (outerR(a) + 0.008), sd * 0.045)))));
    g.add(onBand(head(0.33), 0, outerR(0)));
    g.position.y = -0.25;
    return g;
  }

  // ===== Modelo 2: Engranajes (piezas mecanizadas en CNC) =====
  function gearShape(N, rPitch, holeR) {
    const m = (2 * rPitch) / N, rTip = rPitch + m, rRoot = rPitch - 1.25 * m, p = (Math.PI * 2) / N;
    const pt = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    const sh = new THREE.Shape();
    for (let i = 0; i < N; i++) {
      const a0 = i * p;
      const pts = [pt(rRoot, a0 - 0.32 * p), pt(rTip, a0 - 0.14 * p), pt(rTip, a0 + 0.14 * p), pt(rRoot, a0 + 0.32 * p)];
      pts.forEach(([x, y], k) => (i === 0 && k === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y)));
      sh.absarc(0, 0, rRoot, a0 + 0.32 * p, a0 + 0.68 * p, false);
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, holeR, 0, Math.PI * 2, true); sh.holes.push(hole);
    if (rPitch > 0.8) { // agujeros de aligeramiento
      for (let k = 0; k < 6; k++) {
        const c = pt(rPitch * 0.58, (k / 6) * Math.PI * 2), h = new THREE.Path();
        h.absarc(c[0], c[1], rPitch * 0.15, 0, Math.PI * 2, true); sh.holes.push(h);
      }
    }
    return sh;
  }
  function gear(N, rPitch, depth) {
    const geo = new THREE.ExtrudeGeometry(gearShape(N, rPitch, rPitch * 0.24), { depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24 });
    geo.translate(0, 0, -depth / 2);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, metal));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(rPitch * 0.36, rPitch * 0.36, depth * 1.7, 48, 1, true), metal);
    hub.rotation.x = Math.PI / 2; g.add(hub);
    return g;
  }
  function gears() {
    const g = new THREE.Group();
    const big = gear(18, 1.0, 0.26), small = gear(10, 1.0 * 10 / 18, 0.26);
    const dist = 1.0 + 10 / 18;
    big.position.x = -dist * 0.36; small.position.x = dist * 0.64; small.position.y = 0.05;
    small.rotation.z = Math.PI / 10; // encaje de dientes
    g.add(big, small);
    g.scale.setScalar(0.78);
    g.userData.update = () => { big.rotation.z += 0.006; small.rotation.z -= 0.006 * 18 / 10; };
    return g;
  }

  // ===== Modelo 3: Tornillo, tuerca y arandela =====
  function hexShape(r, holeR) {
    const sh = new THREE.Shape();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    if (holeR) { const h = new THREE.Path(); h.absarc(0, 0, holeR, 0, Math.PI * 2, true); sh.holes.push(h); }
    return sh;
  }
  function boltNut() {
    const g = new THREE.Group();
    const ext = (shape, depth) => { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 32 }); geo.rotateX(-Math.PI / 2); return geo; };
    const head = new THREE.Mesh(ext(hexShape(0.42), 0.28), metal); head.position.y = 0.95; g.add(head);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.0, 48), metal); shank.position.y = -0.05; g.add(shank);
    // rosca: hélice alrededor del vástago
    const pitch = 0.085, turns = 15, pts = [];
    for (let i = 0; i <= turns * 40; i++) { const a = (i / 40) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 0.2, -1.0 + (i / 40) * pitch, Math.sin(a) * 0.2)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 40, 0.028, 8), metal));
    const washer = new THREE.Shape(); washer.absarc(0, 0, 0.46, 0, Math.PI * 2, false);
    const wh = new THREE.Path(); wh.absarc(0, 0, 0.22, 0, Math.PI * 2, true); washer.holes.push(wh);
    const w = new THREE.Mesh(ext(washer, 0.05), metal); w.position.y = -0.35; g.add(w);
    const nut = new THREE.Mesh(ext(hexShape(0.38, 0.22), 0.3), metal); nut.position.y = -0.72; g.add(nut);
    g.rotation.z = -0.5;
    g.userData.update = () => { nut.rotation.y += 0.01; };
    return g;
  }

  // ===== Modelo 4: Rodamiento de bolas =====
  function bearing() {
    const g = new THREE.Group();
    const race = (rIn, rOut, groove, side) => {
      const w = 0.2, pts = [new THREE.Vector2(rIn, -w), new THREE.Vector2(rOut, -w)];
      if (side > 0) pts.push(new THREE.Vector2(rOut, -0.07), new THREE.Vector2(rOut - groove, 0), new THREE.Vector2(rOut, 0.07));
      pts.push(new THREE.Vector2(rOut, w), new THREE.Vector2(rIn, w));
      if (side < 0) pts.push(new THREE.Vector2(rIn, 0.07), new THREE.Vector2(rIn + groove, 0), new THREE.Vector2(rIn, -0.07));
      pts.push(pts[0].clone());
      const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 128), metal);
      m.rotation.x = Math.PI / 2;
      return m;
    };
    const outer = race(0.8, 1.05, 0.06, -1), inner = new THREE.Group();
    inner.add(race(0.32, 0.56, 0.06, 1));
    const cage = new THREE.Group();
    const ball = new THREE.SphereGeometry(0.125, 32, 20);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, b = new THREE.Mesh(ball, metal); b.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0); cage.add(b); }
    const ringGeo = new THREE.TorusGeometry(0.68, 0.022, 10, 120);
    [-0.13, 0.13].forEach((z) => { const r = new THREE.Mesh(ringGeo, metal); r.position.z = z; cage.add(r); });
    g.add(outer, inner, cage);
    g.scale.setScalar(1.15);
    g.userData.update = () => { inner.rotation.z += 0.02; cage.rotation.z += 0.009; };
    return g;
  }

  // ✏️ Modelos que van rotando (ind: true = usa nombres de metales industriales)
  const MODELS = [
    { name: "Solitario", obj: solitaire() },
    { name: "Engranajes", obj: gears(), ind: true },
    { name: "Tornillo y tuerca", obj: boltNut(), ind: true },
    { name: "Rodamiento", obj: bearing(), ind: true },
  ];  const holder = new THREE.Group();
  MODELS.forEach((m, i) => { m.obj.visible = i === 0; holder.add(m.obj); });
  holder.rotation.set(0.35, -0.5, 0.12);
  scene.add(holder);

  // ---------- colores y modelos (cambian solos) ----------
  const label = document.getElementById("ringName");
  const goal = { metal: new THREE.Color(), gem: new THREE.Color(), pave: new THREE.Color() };
  let look = 0, model = 0;
  const showLabel = () => {
    if (!label) return;
    label.classList.remove("is-in"); void label.offsetWidth;
    label.textContent = `${MODELS[model].name} · ${MODELS[model].ind ? LOOKS[look].ind : LOOKS[look].name}`;
    label.classList.add("is-in");
  };
  const setLook = (i) => {
    look = (i + LOOKS.length) % LOOKS.length;
    const L = LOOKS[look];
    goal.metal.set(L.metal); goal.gem.set(L.gem); goal.pave.set(L.pave);
    showLabel();
  };
  setLook(0);

  // ---------- tamaño ----------
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 600 ? 13 : 7.4; // en celular la cámara se aleja
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---------- interacción ----------
  const target = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    target.x = (e.clientX / innerWidth - 0.5) * 2;
    target.y = (e.clientY / innerHeight - 0.5) * 2;
  });
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stage);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  let spin = 0, lastColor = performance.now(), lastModel = performance.now();
  let phase = "idle", scale = 1; // transición entre modelos: se encoge, cambia y crece

  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime(), now = performance.now();
    if (!reduced) spin += 0.004;
    holder.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.12;
    holder.rotation.y += ((-0.5 + spin + target.x * 0.6) - holder.rotation.y) * 0.05;
    holder.rotation.x += ((0.35 + target.y * 0.35) - holder.rotation.x) * 0.05;
    holder.rotation.z = 0.12 + Math.sin(t * 0.6) * 0.04;

    if (!reduced) {
      if (now - lastColor > COLOR_EVERY) { setLook(look + 1); lastColor = now; }
      if (phase === "idle" && now - lastModel > MODEL_EVERY) phase = "out";
      if (phase === "out") {
        scale += (0 - scale) * 0.14;
        if (scale < 0.03) {
          MODELS[model].obj.visible = false;
          model = (model + 1) % MODELS.length;
          MODELS[model].obj.visible = true;
          spin += Math.PI * 0.5; // entra desde otro ángulo
          phase = "in"; showLabel();
        }
      } else if (phase === "in") {
        scale += (1 - scale) * 0.1;
        if (scale > 0.995) { scale = 1; phase = "idle"; lastModel = now; }
      }
      holder.scale.setScalar(Math.max(scale, 0.0001));
    }
    MODELS[model].obj.userData.update?.();
    metal.color.lerp(goal.metal, 0.06);
    gemRefract.color.lerp(goal.gem, 0.06);
    paveMat.color.lerp(goal.pave, 0.06);
    renderer.render(scene, camera);
  };
  tick();
  document.body.classList.add("has-3d");
}

try {
  init();
} catch (err) {
  console.warn("3D no disponible:", err);
}
