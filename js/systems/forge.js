// The Gear tab, forging and reforging.
// The forge: each level adds 10% to an item's stats (charms: to their abilities). Reforging rerolls stats and abilities.
const FMAX = (it) => 3 + it.r,
  ascP = () => (S.asc >= 6 ? 1.25 : 1);
const fcost = (it) =>
    Math.round(SELLB[it.r] * 3 * (1 + 0.15 * it.l) * Math.pow(1.6, it.f || 0) * ascP()),
  rcost = (it) =>
    Math.round(SELLB[it.r] * 2 * (1 + 0.15 * it.l) * Math.pow(1.3, it.rf || 0) * ascP());
let gf = "all";
function tabG() {
  const inv = [...S.inv]
    .filter((it) => gf === "all" || it.s === gf)
    .sort((x, y) => y.r - x.r || ipw(y) - ipw(x));
  const eq = (s) => {
    const it = S[s];
    if (!it)
      return `<p class='mute'>${SN[s]}</p><div class='item' style='border-style:dashed'><span class='mute'>Empty. ${s === "k" ? "Helmets" : "Charms"} come from chests.</span></div>`;
    const mx = (it.f || 0) >= FMAX(it),
      fc = fcost(it),
      rc = rcost(it);
    return `<p class='mute'>${SN[s]}</p><div class='item' style='border-color:${RC[it.r]}'>${itHTML(it)}<div class='row' style='justify-content:flex-start;gap:8px;margin-top:6px'><button class='alt fgb' data-s='${s}'${mx ? " disabled" : ` data-c='${fc}'${S.gold < fc ? " disabled" : ""}`}>${mx ? "Fully forged" : "Forge +" + ((it.f || 0) + 1) + " · " + fmt(fc)}</button><button class='alt rfb' data-s='${s}' data-c='${rc}'${S.gold < rc ? " disabled" : ""}>Reforge · ${fmt(rc)}</button></div></div>`;
  };
  const cnt = (s) => S.inv.filter((i) => s === "all" || i.s === s).length,
    chips = [
      ["all", "All"],
      ["w", "Weapons"],
      ["a", "Armour"],
      ["k", "Helmets"],
      ["o", "Charms"],
    ]
      .map(
        ([k, n]) =>
          `<button class='opt gfb${gf === k ? " on" : ""}' data-f='${k}'>${n} ${cnt(k)}</button>`,
      )
      .join("");
  return [
    `<div class='card'><h2>Equipped</h2><p class='mute'>Forging adds 10% to an item for good. Reforging rerolls its stats and abilities, and you choose which version to keep.</p>${SLOTS.map(eq).join("")}</div><div class='card'><div class='row'><h2>Inventory (${S.inv.length})</h2><button class='alt' id='sa'>Sell Common &amp; Uncommon</button></div><div class='row' style='justify-content:flex-start;gap:6px;flex-wrap:wrap'>${chips}</div><p class='mute'>Numbers in brackets compare with what you are wearing.</p><div style='max-height:460px;overflow:auto'>${inv.length ? inv.map((it) => `<div class='item row' style='border-color:${RC[it.r]}'><span>${itHTML(it, 1)}</span><span><button class='eqb' data-e='${it.id}'>Equip</button> <button class='alt slb' data-s='${it.id}'>Sell ${sellV(it)}</button></span></div>`).join("") : '<p class="mute">Nothing here yet. Open chests in the Shop.</p>'}</div></div>`,
    () => {
      $$(".gfb").forEach(
        (x) =>
          (x.onclick = () => {
            gf = x.dataset.f;
            ui();
          }),
      );
      $$(".eqb").forEach(
        (x) =>
          (x.onclick = () => {
            const it = S.inv.find((i) => i.id === x.dataset.e),
              cur = S[it.s],
              pc = S.hp / stats().hp;
            S.inv = S.inv.filter((i) => i.id !== it.id);
            if (cur) S.inv.push(cur);
            S[it.s] = it;
            S.hp = Math.max(1, Math.round(pc * stats().hp));
            ui();
          }),
      );
      $$(".slb").forEach(
        (x) =>
          (x.onclick = () => {
            const it = S.inv.find((i) => i.id === x.dataset.s);
            S.gold += sellV(it);
            S.inv = S.inv.filter((i) => i.id !== it.id);
            ui();
          }),
      );
      $$(".fgb").forEach((x) => (x.onclick = () => forge(x.dataset.s)));
      $$(".rfb").forEach((x) => (x.onclick = () => reforge(x.dataset.s)));
      $("#sa").onclick = () => {
        const lo = S.inv.filter((i) => i.r <= 1);
        S.gold += lo.reduce((t, i) => t + sellV(i), 0);
        S.inv = S.inv.filter((i) => i.r > 1);
        ui(lo.length ? "Sold " + lo.length + " items." : "");
      };
    },
  ];
}
function forge(s) {
  const it = S[s];
  if (!it || (it.f || 0) >= FMAX(it)) return;
  const c = fcost(it);
  if (S.gold < c) return;
  const pc = S.hp / stats().hp;
  S.gold -= c;
  it.f = (it.f || 0) + 1;
  S.hp = Math.max(1, Math.round(pc * stats().hp));
  save();
  ui(
    `<b>The forge rings.</b> ${it.n} is now +${it.f}${it.f >= FMAX(it) ? ", as strong as the smith can make it" : ""}.`,
  );
}
function reforge(s) {
  const it = S[s];
  if (!it) return;
  const c = rcost(it);
  if (S.gold < c) return;
  S.gold -= c;
  const rf = (it.rf || 0) + 1,
    nw = gen(it.r, it.s, it.l);
  Object.assign(nw, { id: it.id, n: it.n, f: it.f || 0, rf });
  it.rf = rf;
  save();
  $("#app").innerHTML =
    `<div class='hero'><div class='kanji'>鍛</div><h1>Reforged</h1><p class='mute'>The smith hands you both versions. Keep one; the other goes back into the fire.</p></div><div class='card'><p class='mute'>Before</p><div class='item' style='border-color:${RC[it.r]}'>${itHTML(it)}</div><p class='mute'>After</p><div class='item' style='border-color:${RC[nw.r]}'>${itHTML(nw, 1)}</div></div><div class='row' style='justify-content:center'><button id='kn'>Keep the new one</button><button class='alt' id='ko'>Keep the old one</button></div>`;
  $("#kn").onclick = () => {
    const pc = S.hp / stats().hp;
    S[s] = nw;
    S.hp = Math.max(1, Math.round(pc * stats().hp));
    save();
    ui("You keep the reforged " + nw.n + ".");
  };
  $("#ko").onclick = () => {
    save();
    ui("You keep your old " + it.n + ".");
  };
}
