// Chests: rolling loot, buying, and the opening animation.
function burst(el, col, n) {
  if (RED) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.className = "pt";
    const a = Math.random() * 6.283,
      d = 50 + Math.random() * 100;
    p.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;background:${col};box-shadow:0 0 8px ${col}`;
    el.appendChild(p);
    setTimeout(() => p.remove(), 950);
  }
}
const chestSVG = (i) => {
  const a = CC[i],
    d = CD[i];
  return `<svg viewBox='0 0 120 100'><rect x='15' y='45' width='90' height='45' rx='5' fill='${a}'/><rect x='15' y='62' width='90' height='6' fill='${d}'/><rect x='54' y='54' width='12' height='16' rx='2' fill='#ffd166'/><g class='lid'><path d='M15 45V32Q15 8 60 8Q105 8 105 32V45Z' fill='${d}'/><rect x='54' y='36' width='12' height='12' fill='#ffd166'/></g></svg>`;
};
function rollChest(ci) {
  const c = CH[ci],
    got = [];
  for (let k = 0; k < 4; k++) {
    const t = rnd(1, 100);
    let r = 0,
      s = 0;
    for (let j = 0; j < 6; j++) {
      s += c.w[j];
      if (t <= s) {
        r = j;
        break;
      }
    }
    if (r < 5 && Math.random() < 0.1 * pk("luck") + 0.15 * pk("windfall")) r++;
    const it = gen(r, chSlot(k), S.lvl);
    S.inv.push(it);
    got.push({ it, r });
  }
  return got;
}
function buy(ci) {
  const p = cprice(ci);
  if (S.gold < p || lockd(ci)) return;
  S.gold -= p;
  const got = rollChest(ci);
  save();
  openChest(ci, got, () => ui());
}
async function openChest(ci, got, done) {
  const c = CH[ci],
    best = Math.max(...got.map((g) => g.r)),
    col = RC[best];
  let qk = RED ? 0.1 : 1;
  const sl = async (ms) => {
      const t = Date.now();
      while (qk && Date.now() - t < ms * qk) await sleep(40);
    },
    fl = () => {
      const e = $("#fl");
      e.classList.remove("on");
      void e.offsetWidth;
      e.classList.add("on");
    };
  $("#app").innerHTML =
    `<h1>${c.n}</h1><div class='card chestbox' id='stg' style='text-align:center;position:relative;overflow:hidden'><div class='aura' id='au' style='background:radial-gradient(circle,${col} 0%,transparent 65%)'></div><div class='rays' id='ry' style="background:${col};-webkit-mask-image:url(${ART["FX/rays"]});mask-image:url(${ART["FX/rays"]})"></div><div class='chest' id='ch'>${chestSVG(ci)}</div><p class='mute' id='st'>Tap the chest to open it</p><div class='reels'>${got.map(() => `<div class='reel spin'>?</div>`).join("")}</div><div id='fl' class='flash'></div><div id='res' style='margin-top:12px'><button class='alt' id='sk' style='display:none'>Skip</button></div></div>`;
  $("#sk").onclick = () => {
    qk = 0;
  };
  const ch = $("#ch"),
    stg = $("#stg"),
    rl = $$(".reel");
  ch.classList.add("tapme");
  ch.style.cursor = "pointer";
  ch.setAttribute("role", "button");
  ch.setAttribute("tabindex", "0");
  const TAPS = 1;
  let tp = 0;
  await new Promise((res) => {
    const go = () => {
        tp++;
        ch.classList.remove("hit1");
        void ch.offsetWidth;
        ch.classList.add("hit1");
        $("#au").classList.add("on");
        $("#au").style.opacity = 0.3 + 0.25 * tp;
        ch.style.transform = "scale(" + (1 + 0.06 * tp) + ")";
        burst(stg, col, 4 + tp * 3);
        $("#st").textContent = tp < TAPS ? "Again! (" + (TAPS - tp) + " more)" : "It bursts open!";
        if (tp >= TAPS) {
          ch.removeEventListener("click", go);
          ch.removeEventListener("keydown", kd);
          ch.classList.remove("tapme");
          res();
        }
      },
      kd = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      };
    ch.addEventListener("click", go);
    ch.addEventListener("keydown", kd);
  });
  ch.style.transform = "";
  $("#sk").style.display = "";
  ch.classList.add("shake");
  await sl(500);
  ch.classList.remove("shake");
  ch.classList.add("open");
  $("#ry").classList.add("on");
  fl();
  burst(stg, col, 28);
  if (best >= 4) burst(stg, "#ffd166", 24);
  $("#st").textContent = "Spinning…";
  const sp = setInterval(
    () =>
      rl.forEach((r) => {
        if (r.classList.contains("spin")) {
          const x = pick(POOL);
          r.textContent = x.n;
          r.style.color = RC[x.r];
        }
      }),
    70,
  );
  for (let i = 0; i < rl.length; i++) {
    await sl(600 + i * 600);
    const g = got[i],
      r = rl[i],
      k = RC[g.r],
      it = g.it;
    r.classList.remove("spin");
    r.classList.add("stop");
    r.style.cssText = `color:${k};border-color:${k};box-shadow:0 0 18px ${k}`;
    r.innerHTML = `<span><b>${it.n}</b><br>${RN[g.r]}<br>${reelTxt(it)}</span>`;
    burst(r, k, 10 + g.r * 5);
    if (g.r >= 4) fl();
  }
  clearInterval(sp);
  $("#st").textContent = best >= 4 ? "Legendary pull!" : best >= 2 ? "Rare find!" : "Chest opened.";
  $("#res").innerHTML =
    `<div class='row' style='justify-content:center'><button id='cl'>Collect</button>${S.gold >= cprice(ci) && !lockd(ci) ? `<button class='alt' id='ag'>Open another · ${fmt(cprice(ci))} gold</button>` : ""}</div>`;
  $("#cl").onclick = done;
  const ag = $("#ag");
  if (ag) ag.onclick = () => buy(ci);
}
