/* =========================================================
   ✏️ CONTENIDO EDITABLE
   ========================================================= */

// Logos: "si:slug" = Simple Icons, "dv:ruta" = Devicon. Si un logo no carga, se muestran las letras de "abbr".
const SI = (s) => `https://cdn.simpleicons.org/${s}`;
const DV = (p) => `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${p}.svg`;

// Íconos propios para las máquinas (no tienen logo de marca)
const MACHINE = {
  cnc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16M7 3v5h10V3M10 8v5l2 3 2-3V8M3 21h18M5 21v-3h14v3"/></svg>`,
  laser: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h8v6H8zM12 8v8M9 19l3-3 3 3M4 21h16"/><path d="M6 14l2 1M18 14l-2 1" /></svg>`,
  print: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18v18H3zM3 7h18M10 7v4h4V7M12 11v2"/><path d="M8 17h8M9 15h6"/></svg>`,
};

const TOOLS = [
  {
    group: "CAD & Fabricación digital",
    items: [
      { name: "SolidWorks", note: "Modelado 3D", logo: SI("dassaultsystemes"), brand: "#e2231a", abbr: "SW" },
      { name: "AutoCAD", note: "Planos 2D", logo: SI("autocad"), brand: "#e51050", abbr: "A" },
      { name: "Aspire", note: "Vectric · CNC", logo: null, brand: "#e4572e", abbr: "As" },
    ],
  },
  {
    group: "Edición y presentación",
    items: [
      { name: "Photoshop", note: "Adobe", logo: DV("photoshop/photoshop-original"), brand: "#31a8ff", abbr: "Ps" },
      { name: "Illustrator", note: "Adobe", logo: DV("illustrator/illustrator-plain"), brand: "#ff9a00", abbr: "Ai" },
      { name: "Figma", note: "Presentaciones", logo: DV("figma/figma-original"), brand: "#a259ff", abbr: "F" },
    ],
  },
  {
    group: "Máquinas que opero",
    items: [
      { name: "Router CNC", note: "Fresado · Corte", svg: MACHINE.cnc, brand: "#ff4d1c" },
      { name: "Corte láser", note: "Corte · Grabado", svg: MACHINE.laser, brand: "#ff2d55" },
      { name: "Impresión 3D", note: "Prototipado", svg: MACHINE.print, brand: "#2f6bff" },
    ],
  },
];

// Spotify ✏️
// Opción fácil: pega el link de tu perfil y los links de tus playlists públicas.
// Opción automática: el archivo spotify.json (lo genera la GitHub Action) reemplaza estos datos.
const SPOTIFY = {
  name: "Daniel Valderrama",
  profileUrl: "https://open.spotify.com/user/31nuzssd2dgy67ln4sc6nyulpism",
  image: "https://i.scdn.co/image/ab67757000004cf8c0ae92b87e50b84d4f9bd17e",
  playlists: [      // links de tus playlists públicas (se muestran en este orden)
    "https://open.spotify.com/playlist/1JN5JqLmOvAjBWZlQ3N22x",
    "https://open.spotify.com/playlist/4eRDssQ5m5JnmDfb19vgDz",
    "https://open.spotify.com/playlist/4tZkmxqFs1nRVQKsAT2q8y",
    "https://open.spotify.com/playlist/26HBH0X7OYeycriWUlDT7T",
    "https://open.spotify.com/playlist/4YD84EeltxK7KMXlH6vpZ6",
    "https://open.spotify.com/playlist/4BaSp7Hf15tX1TXPhrJpeH",
    "https://open.spotify.com/playlist/2WaKrXgUG2TQo5HEXsXXNX",
  ],
};

/* =========================================================
   LÓGICA
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const finePointer = matchMedia("(pointer:fine)").matches;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const allTools = TOOLS.flatMap((g) => g.items);

// ---------- Loader ----------
(() => {
  // ?noloader en la URL salta la intro (útil para capturas)
  if (new URLSearchParams(location.search).has("noloader")) {
    $(".loader").remove();
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready", "no-anim");
    return;
  }
  const count = $(".loader__count span");
  const start = performance.now();
  const DURATION = reduced ? 0 : 1400; // ms
  const tick = setInterval(() => {
    const n = DURATION ? Math.min(100, Math.round(((performance.now() - start) / DURATION) * 100)) : 100;
    count.textContent = n;
    if (n >= 100) {
      clearInterval(tick);
      setTimeout(() => {
        $(".loader").classList.add("is-done");
        document.body.classList.remove("is-loading");
        document.body.classList.add("is-ready");
      }, 250);
    }
  }, reduced ? 1 : 45);
})();

// ---------- Logos (marquee) ----------
const logoHTML = (t) =>
  t.svg
    ? `<i class="tool__svg">${t.svg}</i>`
    : t.logo
    ? `<img src="${t.logo}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${t.abbr}'}))">`
    : `<b>${t.abbr}</b>`;

(() => {
  const track = $("#logoTrack");
  const items = allTools
    .map((t) => `<span class="marquee__item" style="--brand:${t.brand}"><span class="marquee__logo">${logoHTML(t)}</span>${t.name}</span>`)
    .join("");
  // se repite para que la cinta siempre llene la pantalla
  track.innerHTML = items.repeat(4);
})();

// ---------- Herramientas: burbujas que flotan y chocan ----------
(() => {
  const field = $("#bubbles");
  // solo programas (las máquinas no van en las burbujas)
  const GROUPS = TOOLS.filter((g) => !g.items.some((t) => t.svg));
  const programs = GROUPS.flatMap((g) => g.items);
  const groupIndex = (t) => GROUPS.findIndex((g) => g.items.includes(t));
  field.innerHTML = programs
    .map((t) => `
      <div class="bubble" data-g="${groupIndex(t)}" style="--brand:${t.brand}">
        <span class="bubble__logo">${logoHTML(t)}</span>
        <b>${t.name}</b><small>${t.note}</small>
      </div>`)
    .join("");
  $("#bubbleLegend").innerHTML = GROUPS.map((g, i) => `<span data-g="${i}"><i></i>${g.group}</span>`).join("");

  const els = $$(".bubble", field);
  let W = 0, H = 0;
  const bubbles = els.map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: 0, drag: false, hit: 0, shown: -1 }));

  const layout = () => {
    W = field.clientWidth; H = field.clientHeight;
    const base = Math.max(52, Math.min(96, W / 9)); // radio según el ancho
    bubbles.forEach((b, i) => {
      b.r = base * (i % 3 === 0 ? 1.12 : i % 3 === 1 ? 0.96 : 0.86);
      b.el.style.width = b.el.style.height = `${b.r * 2}px`;
      if (!b.x) { // posición inicial repartida
        b.x = b.r + Math.random() * (W - 2 * b.r);
        b.y = b.r + Math.random() * (H - 2 * b.r);
        const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 0.6; b.vy = Math.sin(a) * 0.6;
      }
      b.x = Math.min(Math.max(b.x, b.r), W - b.r);
      b.y = Math.min(Math.max(b.y, b.r), H - b.r);
    });
  };
  new ResizeObserver(layout).observe(field);
  layout();

  // el mouse empuja las burbujas; se pueden arrastrar
  const mouse = { x: -999, y: -999 };
  const local = (e) => { const r = field.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  field.addEventListener("pointermove", (e) => Object.assign(mouse, local(e)));
  field.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  let held = null, last = null;
  els.forEach((el, i) => el.addEventListener("pointerdown", (e) => {
    held = bubbles[i]; held.drag = true; last = local(e);
    el.setPointerCapture(e.pointerId); el.classList.add("is-held");
  }));
  addEventListener("pointermove", (e) => {
    if (!held) return;
    const p = local(e);
    held.vx = p.x - last.x; held.vy = p.y - last.y;
    held.x = p.x; held.y = p.y; last = p;
  });
  addEventListener("pointerup", () => {
    if (!held) return;
    held.drag = false; held.el.classList.remove("is-held"); held = null;
  });

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(field);
  let t = 0;

  const step = () => {
    requestAnimationFrame(step);
    if (!visible) return;
    t += 0.01;
    for (const b of bubbles) {
      if (b.drag) continue;
      // deriva suave (como flotando en agua)
      b.vx += Math.sin(t + b.r) * 0.012;
      b.vy += Math.cos(t * 1.3 + b.r) * 0.012;
      // repulsión del mouse
      const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy), reach = b.r + 70;
      if (d < reach && d > 0) { const f = (1 - d / reach) * 1.2; b.vx += (dx / d) * f; b.vy += (dy / d) * f; }
      b.vx *= 0.985; b.vy *= 0.985;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 6) { b.vx *= 6 / sp; b.vy *= 6 / sp; }
      if (sp < 0.25) { b.vx *= 1.04; b.vy *= 1.04; } // nunca se quedan quietas
      b.x += b.vx; b.y += b.vy;
      // paredes
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
      if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy); }
    }
    // choques entre burbujas
    for (let i = 0; i < bubbles.length; i++) {
      for (let j = i + 1; j < bubbles.length; j++) {
        const a = bubbles[i], b = bubbles[j];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + b.r + 6;
        if (d < min) {
          const nx = dx / d, ny = dy / d, push = (min - d) / 2;
          if (!a.drag) { a.x -= nx * push; a.y -= ny * push; }
          if (!b.drag) { b.x += nx * push; b.y += ny * push; }
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) {
            // al chocar se encienden con el color de su programa
            const k = Math.min(1, 0.45 + -rel * 0.6);
            a.hit = Math.max(a.hit, k); b.hit = Math.max(b.hit, k);
            if (!a.drag) { a.vx += rel * nx * 0.9; a.vy += rel * ny * 0.9; }
            if (!b.drag) { b.vx -= rel * nx * 0.9; b.vy -= rel * ny * 0.9; }
          }
        }
      }
    }
    for (const b of bubbles) {
      b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`;
      b.hit *= 0.965; // el color se apaga poco a poco
      const h = Math.round(b.hit * 50) / 50;
      if (h !== b.shown) {
        b.shown = h;
        b.el.style.setProperty("--hit", h);
        b.el.classList.toggle("is-hit", h > 0.35);
      }
    }
  };
  if (reduced) { visible = true; step(); visible = false; } else step();
})();
// ---------- Rotador de palabras ----------
(() => {
  const words = ["objetos", "joyas", "planos", "piezas en metal", "prototipos"];
  const el = $(".rotator__word");
  let i = 0;
  setInterval(() => {
    el.classList.add("is-out");
    setTimeout(() => {
      i = (i + 1) % words.length;
      el.textContent = words[i];
      el.classList.remove("is-out");
      el.classList.add("is-in");
      el.offsetHeight; // reflow
      el.classList.remove("is-in");
    }, 450);
  }, 2200);
})();

// ---------- Tarjetas colgando (péndulo con resorte) ----------
(() => {
  const cards = $$(".hang").map((el) => ({ el, a: 0, v: 0, lastX: null, on: false }));
  cards.forEach((c) => {
    c.el.addEventListener("pointermove", (e) => {
      if (c.lastX !== null) c.v += (e.clientX - c.lastX) * 0.01;
      c.lastX = e.clientX;
    });
    c.el.addEventListener("pointerleave", () => (c.lastX = null));
    c.el.addEventListener("pointerenter", (e) => {
      const r = c.el.getBoundingClientRect();
      c.v += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 0.55;
      c.el.style.animation = "none";
    });
  });
  const loop = () => {
    cards.forEach((c) => {
      c.v += -c.a * 0.005; // resorte muy suave = balanceo lento
      c.v *= 0.985;        // fricción
      c.a = Math.max(-30, Math.min(30, c.a + c.v));
      if (Math.abs(c.a) > 0.01 || Math.abs(c.v) > 0.01) c.el.style.transform = `rotate(${c.a}deg)`;
      // color solo mientras se mueve; en reposo vuelve a blanco y negro
      const moving = Math.abs(c.a) > (c.on ? 0.5 : 1.2);
      if (moving !== c.on) { c.on = moving; c.el.classList.toggle("is-moving", moving); }
    });
    requestAnimationFrame(loop);
  };
  if (!reduced) loop();
})();

// ---------- Fondo dinámico (toda la página): ondas detrás del contenido de cada sección ----------
// Cada sección lleva su propio lienzo detrás del texto. Las líneas se calculan en coordenadas
// de la página, así que continúan de una sección a la otra y se desplazan junto con el contenido.
(() => {
  if (reduced) return;
  const SPACING = 52;
  const layers = [...$$("main > section"), $(".footer")].filter(Boolean).map((sec) => {
    const cv = document.createElement("canvas");
    cv.className = "waves"; cv.setAttribute("aria-hidden", "true");
    sec.classList.add("has-waves");
    sec.prepend(cv);
    const L = { sec, cv, ctx: cv.getContext("2d"), visible: false, w: 0, h: 0, rgb: "10,10,10" };
    new IntersectionObserver(([e]) => (L.visible = e.isIntersecting)).observe(sec);
    return L;
  });
  const size = () => layers.forEach((L) => {
    L.w = L.sec.clientWidth; L.h = L.sec.clientHeight;
    L.cv.width = L.w; L.cv.height = L.h;
    const c = getComputedStyle(L.sec).color.match(/\d+/g) || [10, 10, 10];
    L.rgb = c.slice(0, 3).join(","); // color del texto de la sección: oscuro en claras, claro en oscuras
  });
  new ResizeObserver(size).observe(document.body);
  size();

  const m = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  const sec = $("#servicios");
  addEventListener("pointermove", (e) => {
    m.tx = e.clientX; m.ty = e.clientY;
    // en "Lo que hago" las formas se desplazan hacia el lado contrario (paralaje)
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) return;
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    $$(".blob, .squiggle", sec).forEach((el, i) => {
      const k = (i % 2 ? -1 : 1) * (20 + i * 12);
      el.style.setProperty("--px", `${nx * k}px`);
      el.style.setProperty("--py", `${ny * k}px`);
    });
  });
  document.addEventListener("pointerleave", () => { m.tx = m.ty = -9999; });

  let t = 0;
  const draw = () => {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    t += 0.006;
    m.x += (m.tx - m.x) * 0.08; m.y += (m.ty - m.y) * 0.08;
    layers.forEach((L) => {
      if (!L.visible || !L.w) return;
      const r = L.sec.getBoundingClientRect();
      const top = r.top + scrollY; // posición de la sección en la página
      const mx = m.x - r.left, my = m.y - r.top;
      const { ctx } = L;
      ctx.clearRect(0, 0, L.w, L.h);
      const k0 = Math.floor(top / SPACING) - 1, k1 = Math.ceil((top + L.h) / SPACING) + 1;
      for (let k = k0; k <= k1; k++) {
        const base = k * SPACING - top;
        const amp = 14 + 10 * Math.sin(k * 0.7 + t);
        ctx.beginPath();
        for (let x = 0; x <= L.w + 10; x += 10) {
          let y = base
            + Math.sin(x * 0.006 + t * 2 + k * 0.45) * amp
            + Math.sin(x * 0.013 - t * 1.3 + k) * amp * 0.45;
          const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
          y += Math.exp(-d2 / 9000) * (dy >= 0 ? 38 : -38); // el mouse aparta las líneas
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        const strong = ((k % 4) + 4) % 4 === 0;
        ctx.strokeStyle = `rgba(${L.rgb},${strong ? 0.16 : 0.07})`;
        ctx.lineWidth = strong ? 1.2 : 1;
        ctx.stroke();
      }
    });
  };
  draw();
})();
// ---------- Fotos de "Sobre mí": mazo de cartas ----------
(() => {
  const deck = $("#picDeck");
  if (!deck) return;
  const cards = $$(".pic-card", deck);
  if (cards.length < 2) return;
  let i = 0, busy = false, timer;

  // fondo de flores en semitono (dibujadas aquí mismo, distintas en cada carta)
  const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const flower = (ctx, x, y, r, rot, rand) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + (rand() - 0.5) * 0.25, L = r * (0.9 + rand() * 0.2);
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(L * 0.45, -L * 0.5, L * 1.05, -L * 0.45, L, -L * 0.06);
      ctx.quadraticCurveTo(L * 0.9, 0, L, L * 0.06); // pequeña muesca en la punta
      ctx.bezierCurveTo(L * 1.05, L * 0.45, L * 0.45, L * 0.5, 0, 0);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
      g.addColorStop(0, "#1a1a1a"); g.addColorStop(0.3, "#6d6d6d");
      g.addColorStop(0.65, `rgb(${200 + rand() * 40 | 0},${200 + rand() * 40 | 0},${200 + rand() * 40 | 0})`);
      g.addColorStop(1, "#9a9a9a");
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = r * 0.025; ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = "#111"; ctx.fillStyle = "#111"; ctx.lineWidth = r * 0.02;
    for (let s = 0; s < 16; s++) { // estambres
      const a = rand() * Math.PI * 2, l = r * (0.25 + rand() * 0.25);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l); ctx.stroke();
      ctx.beginPath(); ctx.arc(Math.cos(a) * l, Math.sin(a) * l, r * 0.035, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };
  const flowersBg = (card, n) => {
    let cv = $(".pic-card__bg", card);
    if (!cv) { cv = document.createElement("canvas"); cv.className = "pic-card__bg"; card.prepend(cv); }
    const W = card.clientWidth, H = card.clientHeight;
    if (!W) return;
    const dpr = Math.min(devicePixelRatio, 2), rand = rnd(97 + n * 131);
    // 1) flores en escala de grises
    const src = document.createElement("canvas"); src.width = W; src.height = H;
    const sc = src.getContext("2d", { willReadFrequently: true });
    sc.fillStyle = "#fff"; sc.fillRect(0, 0, W, H);
    for (let f = 0; f < 9; f++) flower(sc, rand() * W, rand() * H, W * (0.16 + rand() * 0.14), rand() * Math.PI * 2, rand);
    const px = sc.getImageData(0, 0, W, H).data;
    // 2) semitono: puntos negros, más grandes donde es más oscuro
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#111";
    const step = Math.max(3, W / 85), ca = Math.SQRT1_2, R = Math.hypot(W, H);
    for (let v = -R; v < R; v += step) for (let u = -R; u < R; u += step) {
      const x = W / 2 + (u - v) * ca, y = H / 2 + (u + v) * ca;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const lum = px[((y | 0) * W + (x | 0)) * 4] / 255;
      if (lum > 0.96) continue;
      ctx.beginPath(); ctx.arc(x, y, step * 0.62 * Math.sqrt(1 - lum), 0, Math.PI * 2); ctx.fill();
    }
  };
  const drawBg = () => cards.forEach(flowersBg);
  drawBg();
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(drawBg, 150); }).observe(deck);
  const next = () => {
    if (busy) return;
    busy = true;
    const cur = cards[i], nxt = cards[(i + 1) % cards.length];
    cur.classList.add("is-leaving");
    cur.classList.remove("is-front");
    nxt.classList.add("is-front");
    setTimeout(() => { cur.classList.remove("is-leaving"); busy = false; }, 950);
    i = (i + 1) % cards.length;
  };
  // con mouse: cambia sola cada vez que pasas el cursor por encima
  deck.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") next(); });
  // en celular (sin mouse): cambia con un toque y además sola cada 4,5 s
  const touch = matchMedia("(hover: none)").matches;
  const auto = () => { clearInterval(timer); if (touch && !reduced) timer = setInterval(next, 4500); };
  deck.addEventListener("click", () => { if (touch) { next(); auto(); } });
  auto();
})();

// ---------- Cursor (punto + anillo con retraso) ----------
(() => {
  if (!finePointer) return;
  const cur = $(".cursor");
  const dot = $(".cursor__dot");
  const ring = $(".cursor__ring");
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; });
  const raf = () => {
    rx += (x - rx) * 0.15; ry += (y - ry) * 0.15;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(raf);
  };
  raf();
  document.addEventListener("pointerover", (e) => {
    cur.classList.toggle("is-hover", !!e.target.closest("a, button"));
  });
})();

// ---------- Manifiesto: las palabras se encienden al hacer scroll ----------
(() => {
  $$(".split").forEach((el) => {
    // separa en palabras conservando las <em>
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.append(part);
            else frag.append(Object.assign(document.createElement("span"), { className: "w", textContent: part }));
          });
          n.replaceWith(frag);
        } else wrap(n);
      });
    };
    wrap(el);
    const words = $$(".w", el);
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    };
    addEventListener("scroll", update, { passive: true });
    update();
  });
})();

// ---------- Botón magnético ----------
$$(".magnetic").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  });
  el.addEventListener("pointerleave", () => (el.style.transform = ""));
});

// ---------- Tilt foto ----------
$$(".tilt").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${py * -12}deg)`;
  });
  el.addEventListener("pointerleave", () => (el.style.transform = ""));
});

// ---------- Nav: se esconde al bajar ----------
(() => {
  const nav = $(".nav");
  let last = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-hidden", y > last && y > 300);
    last = y;
  }, { passive: true });
})();

// ---------- Reveal + contador ----------
(() => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-visible");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  $$(".reveal, .section-head, .line, .about__text, .contact__title").forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });

})();

// ---------- Spotify ----------
(async () => {
  const grid = $("#spotifyGrid");
  const profile = $("#spotifyProfile");
  if (!grid) return;

  // 1) intenta leer spotify.json (generado por la GitHub Action); 2) si no, usa el objeto SPOTIFY
  let data = { ...SPOTIFY };
  try {
    const res = await fetch("spotify.json", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json && json.playlists && json.playlists.length) data = { ...data, ...json };
    }
  } catch (_) { /* sin archivo: modo manual */ }

  const idOf = (p) => {
    const s = typeof p === "string" ? p : p.id || p.url || "";
    const m = s.match(/playlist[/:]([A-Za-z0-9]+)/);
    return m ? m[1] : s;
  };

  // perfil
  if (data.profileUrl) profile.href = data.profileUrl;
  else profile.removeAttribute("href");
  $(".music__who b", profile).textContent = data.name || "Spotify";
  if (data.image) {
    $(".music__avatar", profile).style.backgroundImage = `url("${data.image}")`;
    $("#cdLabel").style.backgroundImage = `url("${data.image}")`; // tu foto en el centro del CD
  }

  // botón PLAY: pausa / reanuda el giro del CD
  const player = $("#player");
  const toggle = $("#cdToggle");
  toggle.addEventListener("click", () => {
    const paused = player.classList.toggle("is-paused");
    toggle.setAttribute("aria-label", paused ? "Girar disco" : "Pausar disco");
    toggle.querySelector("span").textContent = paused ? "Play" : "Pausa";
  });
  if (data.followers != null) $(".music__who small", profile).textContent = `${data.followers} seguidores · Spotify`;

  const lists = (data.playlists || []).map(idOf).filter(Boolean);

  if (!lists.length) {
    // sin playlists: se muestra solo el botón del perfil
    grid.remove();
    return;
  }

  const MAX = 9;
  grid.innerHTML = lists.slice(0, MAX).map((id) => `
    <div class="music__embed">
      <iframe src="https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0"
        loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        title="Playlist de Spotify"></iframe>
    </div>`).join("");

  if (lists.length > MAX && data.profileUrl) {
    grid.insertAdjacentHTML("beforeend",
      `<a class="music__more" href="${data.profileUrl}" target="_blank" rel="noopener">Ver las ${lists.length} playlists en Spotify ↗</a>`);
  }
})();

// ---------- Footer ----------
$("#year").textContent = new Date().getFullYear();
(() => {
  const el = $("#clock");
  const upd = () =>
    (el.textContent = new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", timeZone: "America/Bogota" }));
  upd();
  setInterval(upd, 30000);
})();
