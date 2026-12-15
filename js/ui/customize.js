// Live preview while customizing: the samurai glows on a sacred shrine stone (an iwakura,
// bound with a shimenawa rope and shide paper) under a beam of light from above.
// The .shrine box is sticky, so it stays in view while you scroll through the options.
function shrine(pv, l, cls) {
  if (!pv) return;
  const fig = samurai(l, cls || "ronin", 0);
  const f = pv.querySelector(".sfig");
  if (f) {
    f.innerHTML = fig;
    return;
  }
  pv.classList.add("shrine");
  pv.innerHTML = `<i class='beam'></i><i class='halo'></i>${"<i class='mote'></i>".repeat(6)}<img class='stone' src='assets/shrine-stone.svg' alt='' draggable='false'><div class='sfig'>${fig}</div>`;
}
// Appearance editor used at character creation and on the Hero tab.
// pv: the preview box (#pv); without one the figure is drawn above the options.
function custUI(el, l, cb, cls, pv) {
  const fl = "justify-content:flex-start",
    sw = (k, arr) =>
      arr
        .map(
          (v) =>
            `<button class='sw${l[k] === v ? " on" : ""}' data-k='${k}' data-v='${v}' style='background:${v}' aria-label='${k} ${v}'></button>`,
        )
        .join(""),
    tg = (k, arr, lux) =>
      arr
        .map((n, i) => {
          const u = lux && i ? UL.find((x) => x.k === k && x.v === i) : null,
            lk = !ulk(u);
          return `<button class='alt${(l[k] || 0) === i ? " on" : ""}' data-k='${k}' data-v='${i}'${lk ? " disabled" : ""}>${n}${lk ? " (" + (u.lv ? "Lv " + u.lv : "Ascension " + u.asc) + ")" : ""}</button>`;
        })
        .join(" ");
  if (pv) shrine(pv, l, cls);
  el.innerHTML = `${pv ? "" : `<div style='width:110px;margin:0 auto'>${samurai(l, cls || "ronin", 0)}</div>`}<div class='lbl'>Quick looks</div><div class='row' style='${fl}'>${PRE.map((p, i) => `<button class='alt pre' data-p='${i}'>${p.n}</button>`).join("")}</div><div class='lbl'>Outfit</div>${tg("o", ["Class default", "Ronin cloak", "Bushi plate", "Merchant robe"])}<div class='lbl'>Armour colour</div><div class='row' style='${fl}'>${sw("a", ARM)}</div><div class='lbl'>Trim colour</div><div class='row' style='${fl}'>${sw("c", ACC)}</div><div class='lbl'>Skin</div><div class='row' style='${fl}'>${sw("s", SKIN)}</div><div class='lbl'>Headgear</div>${tg("h", ["Lacquered hat", "Iron war hat", "Horned war hat", "Straw hat"])}<div class='lbl'>Hair</div>${tg("x", ["Short", "Long"])}<div class='lbl'>Face mask</div>${tg("m", ["Off", "On"])}<div class='lbl'><b>Earned luxuries</b> (unlocked by levels and ascensions)</div><div class='lbl'>Mantle</div>${tg("mt", ["Off", "On"], 1)}<div class='lbl'>Helmet crest</div>${tg("cr", ["None", "Gold crescent", "Dragon crest"], 1)}<div class='lbl'>Back swords</div>${tg("bs", ["Off", "Twin swords"], 1)}<div class='lbl'>Armour finish</div>${tg("fn", ["Standard", "Gilded", "Obsidian"], 1)}<div class='lbl'>Red sun halo</div>${tg("sun", ["Off", "On"], 1)}<div class='lbl'>Spirit aura</div>${tg("au", ["Off", "On"], 1)}`;
  el.querySelectorAll("button[data-k]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.k;
        l[k] = ["a", "c", "s"].includes(k) ? b.dataset.v : +b.dataset.v;
        custUI(el, l, cb, cls, pv);
        if (cb) cb();
      }),
  );
  el.querySelectorAll(".pre").forEach(
    (b) =>
      (b.onclick = () => {
        const p = Object.assign({}, PRE[+b.dataset.p]);
        delete p.n;
        Object.assign(l, p);
        custUI(el, l, cb, cls, pv);
        if (cb) cb();
      }),
  );
}
