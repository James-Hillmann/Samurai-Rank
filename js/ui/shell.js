// The main screen frame: gold display, chest tooltips, tab switching (ui).
const fg = (n) => (n < 1e4 ? (Math.floor(n * 10) / 10).toFixed(1) : fmt(n));
function upd() {
  if (!S) return;
  $$(".gd").forEach((e) => (e.textContent = fg(S.gold)));
  $$("[data-c]").forEach((b) => (b.disabled = S.gold < +b.dataset.c));
}
const tipHTML = (c) =>
  c.w
    .map((p, r) => {
      if (!p) return "";
      const w = RMU[r] * (4 + 1.8 * S.lvl),
        d = RMU[r] * (1.5 + 0.8 * S.lvl),
        h = RMU[r] * (8 + 3.5 * S.lvl);
      return `<b style='color:${RC[r]}'>${RN[r]} · ${p}%</b><br>Weapons: ${Math.round(w * 0.8)}–${Math.round(w * 1.25)} attack${r >= 2 ? ", " + (r >= 4 ? 2 : 1) + " ability" : ""}<br>Armour: ${Math.round(d * 0.8)}–${Math.round(d * 1.25)} defense, ${Math.round(h * 0.8)}–${Math.round(h * 1.25)} health<br>Helmets: ${Math.round(RMU[r] * (1 + 0.5 * S.lvl) * 0.8)}–${Math.round(RMU[r] * (1 + 0.5 * S.lvl) * 1.25)} defense, ${Math.round(RMU[r] * (5 + 2 * S.lvl) * 0.8)}–${Math.round(RMU[r] * (5 + 2 * S.lvl) * 1.25)} health<br>Charms: ${abN("o", r)} abilit${abN("o", r) > 1 ? "ies" : "y"}<br>`;
    })
    .join("") +
  '<span class="mute">Each rarity has 5 designs of every kind of gear. Every item rolls its own stats.</span>';
function ui(msg) {
  if (!S) return hall();
  if (S.pend > 0) return perkPick(msg);
  const st = stats();
  S.hp = Math.min(S.hp, st.hp);
  const T = [
      ["q", "Quest"],
      ["d", "Dojo"],
      ["s", "Shop"],
      ["g", "Gear"],
      ["h", "Hero"],
    ],
    [h, b] = { q: tabQ, d: tabD, s: tabS, g: tabG, h: tabH }[tab]();
  $("#app").innerHTML =
    `<div class='card row'><b class='ttl'>Stage ${S.st} / ${NS}</b><span class='mute'>One life</span><span>Gold <b class='gd'>${fg(S.gold)}</b> <span class='mute'>+${f1(gps())}/s</span></span></div><div class='tabs'>${T.map((t) => `<button class='tb${tab === t[0] ? " on" : ""}' data-t='${t[0]}'>${t[1]}</button>`).join("")}</div>${msg ? `<div class='card' role='status'>${msg}</div>` : ""}${h}`;
  $$(".tb").forEach(
    (x) =>
      (x.onclick = () => {
        tab = x.dataset.t;
        ui();
        toTop();
      }),
  );
  b();
  save();
}
