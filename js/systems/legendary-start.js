// Choosing legendary boons before a run.
// Legendary path: pick up to 3 legendary boons before a run. Each one makes foes 20% stronger.
const LPMAX = 3,
  LPS = 0.2;
const lpN = () => (S && S.lp ? S.lp.length : 0),
  lpm = () => 1 + LPS * lpN();
function lpPick(ns) {
  const sel = [];
  const draw = () => {
    const n = sel.length;
    $("#app").innerHTML =
      `<div class='hero'><div class='kanji'>伝説</div><h1>Choose your legend</h1></div><p class='mute' style='text-align:center'>Start this run with up to ${LPMAX} legendary boons, plus the two boons each one is built on. Every legendary you take makes all foes ${Math.round(LPS * 100)}% stronger in health and attack.</p>` +
      `<div class='card' style='text-align:center'><b>${n ? `${n} legendary boon${n > 1 ? "s" : ""} · foes +${Math.round(LPS * n * 100)}% health and attack` : "No legendary boons · foes at normal strength"}</b></div>` +
      Object.keys(LEGD)
        .map((k) => {
          const L = LEGD[k],
            on = sel.includes(k),
            full = !on && n >= LPMAX;
          return `<div class='card row' style='${on ? "border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)" : ""}'><span style='flex:1;min-width:180px'><b>${L.n}</b> <span class='mute'>${L.g.map((g) => `<span style='color:${GOD[g].c}'>${GOD[g].n}</span>`).join(" + ")}</span><br>${L.d}<br><span class='mute'>Also starts you with ${L.req.map((r) => PK[r].n).join(" and ")}.</span></span><button class='${on ? "" : "alt "}lpb' data-k='${k}'${full ? " disabled" : ""}>${on ? "Taken" : "Take"}</button></div>`;
        })
        .join("") +
      `<div class='row' style='margin-top:10px'><button id='lpgo'>${n ? "Begin the climb" : "Begin without a legend"}</button></div>`;
    $$(".lpb").forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.k,
            i = sel.indexOf(k);
          if (i >= 0) sel.splice(i, 1);
          else if (sel.length < LPMAX) sel.push(k);
          draw();
        }),
    );
    $("#lpgo").onclick = () => {
      S = ns;
      S.lp = sel.slice();
      S.pk = S.pk || {};
      sel.forEach((k) => {
        S.pk[k] = 1;
        LEGD[k].req.forEach((r) => {
          S.pk[r] = Math.max(1, pk(r));
        });
      });
      S.hp = stats().hp;
      S.ts = Date.now();
      save();
      ui();
      toTop();
    };
  };
  draw();
  toTop();
}
const lpTxt = () =>
  lpN()
    ? ` · Legends ${S.lp.map((k) => LEGD[k].n).join(", ")} (foes +${Math.round(LPS * lpN() * 100)}%)`
    : "";

