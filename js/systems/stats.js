// Player stats, base weapon/armour generation, item and trait text.
function stats() {
  const c = CL[S.cls],
    L = S.lvl - 1;
  let hp = 60 + 10 * L + c.ph * L + gs("h"),
    atk = 6 + 1.6 * L + c.pa * L + gs("v"),
    def = 2 + 0.7 * L + gs("d");
  hp *= c.hp * (1 + 0.1 * pk("vigor") + 0.05 * lg("hp") + 0.25 * pk("maelstrom"));
  atk *= c.atk * (1 + 0.08 * pk("edge") + 0.05 * lg("dmg") + 0.1 * pk("garrison"));
  def *= c.def * (1 + 0.08 * pk("skin"));
  let crit = c.crit + 0.1 * pk("eagle"),
    leech = 0.1 * pk("blood") * (pk("radiance") ? 2 : 1),
    pierce = 0.06 * pk("breaker");
  crit += abS("crit");
  leech += abS("leech");
  pierce += abS("pierce");
  return {
    hp: Math.round(hp),
    atk: Math.round(atk),
    def: Math.round(def),
    crit,
    leech,
    pierce,
    dodge: Math.min(0.35, abS("dodge")),
  };
}
function gen0(r, s, L) {
  const roll = 0.8 + Math.random() * 0.45,
    it = { id: Date.now() + "-" + rnd(0, 1e6), s, r, l: L, q: Math.round(roll * 100) };
  if (s === "w") {
    it.n = pick(WN[r]);
    it.v = Math.max(1, Math.round(RMU[r] * (4 + 1.8 * L) * roll));
    it.ab = Object.keys(AB)
      .sort(() => Math.random() - 0.5)
      .slice(0, r >= 4 ? 2 : r >= 2 ? 1 : 0);
  } else {
    it.n = pick(AN[r]);
    it.d = Math.max(1, Math.round(RMU[r] * (1.5 + 0.8 * L) * roll));
    it.h = Math.round(RMU[r] * (8 + 3.5 * L) * (0.8 + Math.random() * 0.45));
    it.ab = [];
  }
  return it;
}
const abTxt = (it) =>
    (it.ab || []).map((k) => AB[k][0] + " " + Math.round(abV(it, k) * 100) + "%").join(", "),
  sellV = (it) => Math.round(SELLB[it.r] * (1 + 0.15 * it.l) * (1 + 0.25 * (it.f || 0)));
const dv = (a, b) => {
  const d = a - b;
  return `<span class='${d > 0 ? "up" : d < 0 ? "dn" : ""}'>${d > 0 ? "+" : ""}${d}</span>`;
};
function itHTML0(it, cmp) {
  const cur = it.s === "w" ? S.w : S.a,
    t =
      it.s === "w"
        ? `Attack <b>${it.v}</b>${cmp ? " (" + dv(it.v, cur.v) + ")" : ""}`
        : `Defense <b>${it.d}</b>${cmp ? " (" + dv(it.d, cur.d) + ")" : ""} · Health <b>${it.h}</b>${cmp ? " (" + dv(it.h, cur.h) + ")" : ""}`,
    ab = abTxt(it);
  return `<b style='color:${RC[it.r]}'>${it.n}</b> <span class='mute'>${RN[it.r]} · roll ${it.q}% · lvl ${it.l}</span><br>${t}${ab ? "<br>" + ab : ""}`;
}
const trTxt = (f) => {
  const g = (o) =>
      f.tr
        .filter((k) => o[k])
        .map((k) => o[k][0] + " (" + o[k][1] + ")")
        .join(", "),
    w = g(TW),
    t = g(TS);
  return (w ? "<b>Weak:</b> " + w : "") + (w && t ? "<br>" : "") + (t ? "<b>Strong:</b> " + t : "");
};
