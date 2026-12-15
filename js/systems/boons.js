// Boon list on the Hero tab, boon offers and the level-up pick screen.
const RO = ["", "I", "II", "III", "IV", "V"],
  RAR = ["Common", "Rare", "Epic", "Heroic", "Heroic"];
const perkCard = () => {
  const own = Object.keys(PK).some((k) => pk(k)),
    tree = Object.keys(GOD)
      .map((g) => {
        const ks = Object.keys(PK).filter((k) => PK[k].g === g);
        if (!ks.some((k) => pk(k))) return "";
        return `<div style='margin:8px 0'><b style='color:${GOD[g].c}'>${GOD[g].n}</b> <span class='mute'>${GOD[g].t}</span>${ks.map((k) => `<div class='mute'>${pk(k) ? "● " : "○ "}${PK[k].n}${pk(k) ? " " + RO[pk(k)] + (PK[k].m > 1 ? " / " + RO[PK[k].m] : "") : ""} — ${PK[k].d}</div>`).join("")}</div>`;
      })
      .join("");
  const lgd = Object.keys(LEGD)
    .map((k) => {
      const L = LEGD[k],
        st = pk(k)
          ? "Owned"
          : L.req.every((r) => pk(r))
            ? "Ready: can appear in your next boon choice"
            : "Locked";
      return `<div style='margin:8px 0;padding-left:8px;border-left:3px solid var(--gold)'><b>${L.n}</b> <span class='mute'>${GOD[L.g[0]].n} + ${GOD[L.g[1]].n}</span><div class='mute'>${L.d}</div><div class='mute'>Needs ${L.req.map((r) => (pk(r) ? "✓ " : "✗ ") + PK[r].n).join(" and ")} · <b>${st}</b></div></div>`;
    })
    .join("");
  return `<div class='card'><h2>Boons</h2>${own ? tree : '<p class="mute">Level up to receive boons from the gods.</p>'}</div><div class='card'><h2>Legendary boons</h2><p class='mute'>Take both boons a legendary needs and it can appear in your boon choices.</p>${lgd}</div>`;
};
function wpick(arr, w) {
  const bag = [];
  arr.forEach((k) => {
    for (let i = 0; i < w(k); i++) bag.push(k);
  });
  return bag.length ? pick(bag) : null;
}
function offers() {
  const el = Object.keys(LEGD).filter((k) => !pk(k) && LEGD[k].req.every((r) => pk(r))),
    av = Object.keys(PK).filter((k) => pk(k) < PK[k].m),
    have = (g) => Object.keys(PK).some((k) => PK[k].g === g && pk(k)),
    out = [];
  if (el.length && Math.random() < 0.6) out.push(pick(el));
  let g = 0;
  while (out.length < 3 && g++ < 80) {
    const k = wpick(av, (x) => 1 + (have(PK[x].g) ? 2 : 0) + (pk(x) ? 1 : 0));
    if (k && !out.includes(k)) out.push(k);
  }
  return out;
}
function perkPick(msg) {
  const av =
    S.off && S.off.length && S.off.every((k) => PK[k] || LEGD[k])
      ? S.off
      : ((S.off = offers()), save(), S.off);
  if (!av.length) {
    S.pend = 0;
    return ui(msg);
  }
  $("#app").innerHTML =
    `<h1>Choose a boon</h1><p class='mute'>Level ${S.lvl} reward · ${S.pend} pick${S.pend > 1 ? "s" : ""} left. Boons last for this run. Gods you already follow offer boons more often, and the right pairs unlock legendary boons.</p>` +
    av
      .map((k) => {
        const L = LEGD[k],
          P = L || PK[k],
          gs = L ? L.g : [P.g],
          r = pk(k);
        return `<div class='card row' style='${L ? "border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)" : ""}'><span style='flex:1;min-width:180px'>${L ? '<b style="color:var(--gold)">LEGENDARY</b><br>' : ""}<b>${P.n}</b> <span class='mute'>${gs.map((g) => `<span style='color:${GOD[g].c}'>${GOD[g].n}</span>`).join(" + ")}${!L && P.m > 1 ? " · " + (r ? RAR[r - 1] + " → " + RAR[Math.min(r, 4)] : "New") : ""}</span><br>${P.d}</span><button class='pp' data-k='${k}'>Take</button></div>`;
      })
      .join("");
  $$(".pp").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.k,
          pc = S.hp / stats().hp;
        S.off = null;
        S.pk[k] = pk(k) + 1;
        S.hp = Math.max(1, Math.round(pc * stats().hp));
        S.pend--;
        save();
        ui(msg);
        toTop();
      }),
  );
}
