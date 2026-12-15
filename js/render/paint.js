// Painted samurai: recolours the sprite strips per look, draws gear, plays animations.
// ---- Art: the ByteBox samurai, recoloured and geared to each look ----
const ART = window.ART || {},
  PAINT = window.PAINT || {};
// ---- Painted samurai: recoloured and geared per look (ByteBox frames) ----
// ---- Painted samurai: recoloured and geared per look (ByteBox frames) ----
// Group ids written by tools/make_groups.py
const PG = { DARK: 1, MAIN: 2, ROBE: 3, SKIN: 4, HAT: 5, TAN: 6, BELT: 7, FX: 8, CAP: 9, FACE: 10 };
const PANIMS = ["idle", "attack1", "attack2", "attack3", "block"];
const PD = {}; // decoded frames per animation: {px:Uint8ClampedArray,grp:Uint8Array,w,h,n,fw}
const LC = {},
  LORDER = []; // built strips per look: LC[key][anim]=canvas
const LOOKS = {}; // key -> [look, class, weaponTier]
const hexRGB = (h) => {
  h = (h || "#888888").replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const luma = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const mixc = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const mulc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const css = (c, al) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al == null ? 1 : al})`;
const outfitOf = (l, cls) => {
  const ou = l.o || 0;
  return ou ? ["ronin", "bushi", "merchant"][ou - 1] : cls || "ronin";
};
let mkCanvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

// Reads the strip pictures into pixel arrays once.
function decodePaint(imgFor) {
  const P = PAINT.all;
  if (!P) return Promise.resolve();
  return Promise.all(
    PANIMS.filter((a) => P[a] && P[a].g).map((a) =>
      Promise.all([imgFor(P[a].src), imgFor(P[a].g)]).then(([b, g]) => {
        if (!b || !g) return;
        const w = b.width,
          h = b.height,
          c = mkCanvas(w, h),
          x = c.getContext("2d");
        if (!x) return;
        x.drawImage(b, 0, 0);
        const px = x.getImageData(0, 0, w, h).data;
        x.clearRect(0, 0, w, h);
        x.drawImage(g, 0, 0);
        const gd = x.getImageData(0, 0, w, h).data,
          grp = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) grp[i] = Math.round(gd[i * 4] / 20);
        PD[a] = { px, grp, w, h, n: P[a].n, fw: w / P[a].n };
      }),
    ),
  );
}

// What colour each part of the samurai becomes for a look.
function plan(l, cls, wr) {
  const ot = outfitOf(l, cls),
    A = hexRGB(l.a || "#a3262a"),
    C = hexRGB(l.c || "#d9b24c"),
    S = hexRGB(l.s || "#f1d2b3"),
    h = l.h == null ? 3 : l.h;
  const HATS = [[34, 30, 38], [104, 112, 128], [104, 112, 128], null],
    T = {};
  T[PG.MAIN] = A;
  T[PG.FX] = A;
  T[PG.ROBE] = mixc(C, [150, 140, 140], 0.25);
  T[PG.SKIN] = S;
  T[PG.FACE] = l.m ? [70, 70, 82] : S;
  T[PG.BELT] = mulc(mixc(A, C, 0.5), 0.55);
  T[PG.CAP] = C;
  if (HATS[h]) T[PG.HAT] = HATS[h];
  if (ot === "bushi") {
    T[PG.TAN] = [122, 130, 144];
    T[PG.ROBE] = mixc(A, [40, 40, 48], 0.45);
  }
  if (ot === "merchant") {
    T[PG.ROBE] = mixc(C, [230, 220, 200], 0.3);
    T[PG.BELT] = [201, 154, 46];
  }
  if (l.fn === 1) {
    T[PG.ROBE] = mixc(T[PG.ROBE], [242, 201, 76], 0.55);
    T[PG.HAT] = mixc(T[PG.HAT] || [115, 81, 48], [242, 201, 76], 0.45);
  }
  if (l.fn === 2) {
    T[PG.ROBE] = [30, 26, 34];
    T[PG.HAT] = [24, 20, 28];
    T[PG.BELT] = [150, 30, 50];
  }
  return { T, ot, A, C, S, h, l, wr: wr || 0 };
}

// Recolours one animation strip for a look, then adds its gear.
function buildStrip(pl, a) {
  const D = PD[a],
    P = PAINT.all,
    R = P.ref || {};
  if (!D) return null;
  const { w, h, fw, n } = D,
    src = D.px,
    grp = D.grp,
    out = new Uint8ClampedArray(src.length),
    T = pl.T,
    ref = {};
  for (const k in R) ref[k] = R[k];
  const RL = {};
  for (const k in ref) RL[k] = luma(ref[k]);
  const TT = {};
  for (const k in T) {
    let t = T[k],
      lt = luma(t);
    if (lt < 55) t = [t[0] + (55 - lt) * 0.6, t[1] + (55 - lt) * 0.6, t[2] + (55 - lt) * 0.6];
    TT[k] = t;
  }
  const pat = pl.ot === "bushi" ? 1 : pl.ot === "merchant" ? 2 : 0,
    lace = mixc(pl.C, [255, 255, 255], 0.15),
    dot = [201, 154, 46];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        j = i * 4,
        g = grp[i];
      out[j + 3] = src[j + 3];
      let r = src[j],
        gg = src[j + 1],
        b = src[j + 2];
      const t = TT[g];
      if (t && RL[g]) {
        const k = (0.3 * r + 0.59 * gg + 0.11 * b) / RL[g];
        if (k <= 1) {
          r = t[0] * k;
          gg = t[1] * k;
          b = t[2] * k;
        } else {
          const q = Math.min(1, (k - 1) * 0.7);
          r = t[0] + (255 - t[0]) * q;
          gg = t[1] + (255 - t[1]) * q;
          b = t[2] + (255 - t[2]) * q;
        }
        if (g === PG.ROBE && pat) {
          const fx = x % fw;
          if (pat === 1) {
            const row = y % 7;
            if (row === 0) {
              r *= 0.55;
              gg *= 0.55;
              b *= 0.55;
            } else if (row === 3 && (fx + (((y / 7) | 0) % 2) * 4) % 8 < 2) {
              r = lace[0];
              gg = lace[1];
              b = lace[2];
            }
          } else {
            const d1 = (fx + y) % 12,
              d2 = (fx - y + 1200) % 12;
            if (d1 === 0 || d2 === 0) {
              r = r * 0.6 + dot[0] * 0.4;
              gg = gg * 0.6 + dot[1] * 0.4;
              b = b * 0.6 + dot[2] * 0.4;
            }
          }
        }
      }
      out[j] = r;
      out[j + 1] = gg;
      out[j + 2] = b;
    }
  const spr = mkCanvas(w, h),
    sx = spr.getContext("2d");
  sx.putImageData(new ImageData(out, w, h), 0, 0);
  const c = mkCanvas(w, h),
    g = c.getContext("2d"),
    M = P[a].m || [];
  for (let f = 0; f < n; f++) {
    const m = M[f];
    if (m) gearBehind(g, pl, m, f * fw);
  }
  g.drawImage(spr, 0, 0);
  for (let f = 0; f < n; f++) {
    const m = M[f];
    if (m) gearFront(g, pl, m, f * fw);
  }
  return c;
}

// Gear drawn behind the body: sun halo, aura, mantle, long hair, back swords.
function gearBehind(g, pl, m, ox) {
  const l = pl.l,
    W = m.w,
    cx = ox + m.cx,
    cy = m.cy,
    K = "#1a1020";
  g.save();
  g.lineJoin = "round";
  g.lineCap = "round";
  const nx = m.d ? cx : cx,
    ny = m.d ? cy : cy + 0.32 * W;
  if (l.sun) {
    g.fillStyle = "rgba(192,38,45,.88)";
    g.beginPath();
    g.arc(cx, cy + 0.12 * W, 0.66 * W, 0, 7);
    g.fill();
    g.fillStyle = "rgba(246,239,230,.22)";
    g.beginPath();
    g.arc(cx, cy + 0.12 * W, 0.5 * W, 0, 7);
    g.fill();
  }
  if (l.au) {
    const ex = ox + (m.bx0 + m.bx1) / 2,
      ey = (m.by0 + m.by1) / 2 + 4;
    g.strokeStyle = "rgba(143,211,255,.7)";
    g.lineWidth = 3;
    g.shadowColor = "#8fd3ff";
    g.shadowBlur = 14;
    g.beginPath();
    g.ellipse(ex, ey, Math.min(140, (m.bx1 - m.bx0) / 2 + 10), (m.by1 - m.by0) / 2 + 6, 0, 0, 7);
    g.stroke();
    g.shadowBlur = 0;
  }
  if (l.mt) {
    const col = mulc(pl.C, 0.8),
      bot = m.by1 - 18;
    g.fillStyle = css(col);
    g.strokeStyle = K;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(nx + 0.12 * W, ny);
    g.lineTo(nx - 0.2 * W, ny - 2);
    g.quadraticCurveTo(nx - 0.62 * W, ny + 0.5 * (bot - ny), nx - 0.78 * W, bot);
    for (let i = 0; i < 5; i++)
      g.lineTo(nx - 0.78 * W + (i + 0.5) * 0.15 * W, bot + (i % 2 ? -10 : 6));
    g.lineTo(nx - 0.05 * W, bot - 14);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (l.x) {
    const bx = cx - 0.16 * W,
      by = cy + 0.04 * W;
    g.fillStyle = "#231d2a";
    g.strokeStyle = K;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(bx - 0.07 * W, by);
    g.quadraticCurveTo(bx - 0.2 * W, by + 0.3 * W, bx - 0.12 * W, by + 0.62 * W);
    g.quadraticCurveTo(bx - 0.02 * W, by + 0.36 * W, bx + 0.08 * W, by + 0.02 * W);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (l.bs) {
    for (const d of [0, 0.09]) {
      g.strokeStyle = "#24242b";
      g.lineWidth = 0.055 * W;
      g.beginPath();
      g.moveTo(cx - 0.02 * W + d * W, cy + 0.6 * W);
      g.lineTo(cx - 0.6 * W + d * W, cy - 0.22 * W);
      g.stroke();
      g.strokeStyle = "#d9b24c";
      g.lineWidth = 0.07 * W;
      g.beginPath();
      g.moveTo(cx - 0.6 * W + d * W, cy - 0.22 * W);
      g.lineTo(cx - 0.66 * W + d * W, cy - 0.3 * W);
      g.stroke();
    }
  }
  g.restore();
}

// Gear drawn on top: horns and crests on the hat.
function gearFront(g, pl, m, ox) {
  const l = pl.l,
    W = m.w;
  if (!(pl.h === 2 || l.cr)) return;
  g.save();
  if (m.d) {
    g.translate(ox + m.cx, m.cy);
  } else {
    g.translate(ox + m.px, m.py + 0.06 * W);
    g.rotate((m.a * Math.PI) / 180);
  }
  const s = m.d ? 0.55 * W : 0.42 * W,
    K = "#1a1020";
  g.lineJoin = "round";
  g.lineWidth = 2.2;
  g.strokeStyle = K;
  if (pl.h === 2) {
    g.fillStyle = css(pl.C);
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 0.06 * s, 0);
      g.quadraticCurveTo(sd * 0.55 * s, -0.15 * s, sd * 0.62 * s, -0.85 * s);
      g.quadraticCurveTo(sd * 0.4 * s, -0.3 * s, sd * 0.02 * s, -0.12 * s);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }
  if (l.cr === 1) {
    g.fillStyle = "#f2c94c";
    g.beginPath();
    g.moveTo(-0.34 * s, -0.05 * s);
    g.quadraticCurveTo(0, -0.75 * s, 0.34 * s, -0.05 * s);
    g.quadraticCurveTo(0, -0.42 * s, -0.34 * s, -0.05 * s);
    g.fill();
    g.stroke();
  }
  if (l.cr === 2) {
    g.fillStyle = "#e0405f";
    g.beginPath();
    g.moveTo(0, -0.08 * s);
    g.lineTo(-0.12 * s, -0.62 * s);
    g.lineTo(0, -0.4 * s);
    g.lineTo(0.12 * s, -0.62 * s);
    g.closePath();
    g.moveTo(-0.12 * s, -0.04 * s);
    g.lineTo(-0.4 * s, -0.48 * s);
    g.lineTo(-0.1 * s, -0.24 * s);
    g.closePath();
    g.moveTo(0.12 * s, -0.04 * s);
    g.lineTo(0.4 * s, -0.48 * s);
    g.lineTo(0.1 * s, -0.24 * s);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}

const lookKey = (l, cls, wr) => {
  const o = l || {};
  return [
    o.a,
    o.c,
    o.s,
    o.h,
    o.x,
    o.m,
    o.o,
    o.cr,
    o.bs,
    o.mt,
    o.sun,
    o.fn,
    o.au,
    outfitOf(o, cls),
  ].join("|");
};
function stripFor(key, a) {
  let L = LC[key];
  if (!L) {
    L = LC[key] = {};
    LORDER.push(key);
    for (let t = LORDER.length; LORDER.length > 14 && t > 0; t--) {
      const k = LORDER.shift();
      if (!document.querySelector(`.pnt[data-k="${k}"]`)) delete LC[k];
      else LORDER.push(k);
    }
  }
  if (L[a] === undefined) {
    const lk = LOOKS[key];
    L[a] = lk ? buildStrip(plan(lk[0], lk[1], lk[2]), a) : null;
  }
  return L[a];
}

const loadImg = (src) =>
  new Promise((r) => {
    const i = new Image();
    i.onload = () => r(i);
    i.onerror = () => r(null);
    i.src = src;
  });
function preload() {
  // The sprite sheets come out of assets/samurai.pak first (js/render/pack.js).
  return unpackArt()
    .then(() => decodePaint(loadImg))
    .catch(() => {});
}
// samurai(look, class, weaponTier, bust, armourTier, tint) returns HTML for a portrait.
const samurai = (l, cls, wr, bust, at, tint) => {
  const P = PAINT.all;
  l = l || {};
  schedDraw();
  const key = lookKey(l, cls, wr);
  LOOKS[key] = [l, cls, wr];
  if (!P || !P.idle) return `<div class='sam'></div>`;
  return `<div class='sam pnt${bust ? " bust" : ""}${tint ? " " + tint : ""}' data-k='${key}' data-a='idle' data-f='0' data-t='0'><i style="background-image:url(${P.idle.src});background-size:${P.idle.n * 100}% 100%;aspect-ratio:${P.ratio}"></i></div>`;
};
// Plays the frames (12 ticks a second). An attack plays once, then goes back to idle.
function drawPnt(e, adv) {
  const P = PAINT.all;
  let a = e.dataset.a,
    A = P[a] || P.idle,
    f = +e.dataset.f;
  if (adv) {
    const t = (+e.dataset.t || 0) + 1,
      step = Math.max(1, Math.round(12 / (A.fps || 12)));
    e.dataset.t = t;
    if (t % step && f >= 0) return;
    f++;
    if (f >= A.n) {
      if (a === "idle" || A.loop) f = 0;
      else {
        a = "idle";
        A = P.idle;
        f = 0;
        e.dataset.a = "idle";
      }
    }
    e.dataset.f = f;
  }
  f = Math.max(0, f);
  e.dataset.d = 1;
  const S = PD[a] ? stripFor(e.dataset.k, a) : null;
  if (S) {
    let c = e.querySelector("canvas");
    if (!c) {
      c = mkCanvas(PD[a].fw | 0, PD[a].h);
      e.appendChild(c);
      const i = e.querySelector("i");
      if (i) i.remove();
    }
    const x = c.getContext("2d");
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(S, f * PD[a].fw, 0, PD[a].fw, PD[a].h, 0, 0, c.width, c.height);
    return;
  }
  const i = e.querySelector("i");
  if (!i) return;
  if (i.dataset.s !== A.src) {
    i.dataset.s = A.src;
    i.style.backgroundImage = `url(${A.src})`;
    i.style.backgroundSize = `${A.n * 100}% 100%`;
  }
  i.style.backgroundPosition = `${A.n > 1 ? (f / (A.n - 1)) * 100 : 0}% 0`;
}
let drawQ = 0;
const schedDraw = () => {
  if (drawQ) return;
  drawQ = 1;
  requestAnimationFrame(() => {
    drawQ = 0;
    if (PAINT.all)
      document.querySelectorAll(".pnt:not([data-d])").forEach((e) => {
        try {
          drawPnt(e, 0);
        } catch (x) {}
      });
  });
};
setInterval(() => {
  if (PAINT.all)
    document.querySelectorAll(".pnt").forEach((e) => {
      try {
        drawPnt(e, 1);
      } catch (x) {}
    });
}, 1000 / 12);
const playAnim = (el, a) => {
  const p = el && el.querySelector(".pnt");
  if (p && PAINT.all && PAINT.all[a]) {
    p.dataset.a = a;
    p.dataset.f = -1;
  }
  // Pixel rivals (js/render/sprites.js) have their own strips, including hurt and dead.
  const q = el && el.querySelector(".spr"),
    F = q && typeof FTR !== "undefined" && FTR[q.dataset.fid];
  if (F && F.a[a] && q.dataset.a !== "dead") {
    q.dataset.a = a;
    q.dataset.f = -1;
    q.dataset.t = 0;
  }
};
