// Save data (M = permanent, S = current run), load/save, and the economy formulas.
const KEY = "samurai-rank-v3";
let M = { honor: 0, best: 0, asc: 0, ascMax: 0, maxLvl: 1, spd: 1, leg: {}, lk: null },
  S = null,
  busy = false,
  tab = "q",
  tk = 0,
  spd = 1,
  away = "";
try {
  let g = JSON.parse(localStorage.getItem(KEY) || "null");
  if (!g) {
    const o = JSON.parse(localStorage.getItem("samurai-rank-v2") || "null");
    if (o) g = { M: o.M };
  }
  if (g) {
    M = Object.assign(M, g.M || {});
    S = g.S || null;
  }
} catch (e) {}
spd = M.spd || 1;
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ M, S }));
  } catch (e) {}
};
const lg = (k) => M.leg[k] || 0,
  pk = (k) => (S && S.pk && S.pk[k]) || 0,
  pw = (h, a, d) => Math.round(h / 2 + a * 3 + d * 3),
  need = () => 20 * S.lvl,
  rk = () => RK[Math.min(9, Math.floor((S.lvl - 1) / 3))];
const arOf = () => Math.min(3, Math.floor(S.a.r / 1.5)),
  wrOf = () => Math.min(3, Math.floor(S.w.r / 1.5)),
  pl = (b) => samurai(S.lk, S.cls, wrOf(), b),
  fr = (f) => Math.min(3, Math.floor(f.s / 8));
const goldMult = () => {
  const c = CL[S.cls];
  return (
    (c.gold + (c.gpl || 0) * (S.lvl - 1)) *
    (1 + 0.1 * pk("fortune") + 0.1 * lg("gold") + 0.25 * pk("windfall")) *
    (1 + abS("gold"))
  );
};
const gps = () =>
  DB.reduce((t, b, i) => {
    const n = S.dj[i] || 0;
    return t + b[2] * n * dmul(n);
  }, 0) *
  (CL[S.cls].idle || 1) *
  (1 + 0.1 * lg("idle") + 0.15 * pk("dojo") + 0.5 * pk("garrison"));
// Tap gold at Sharper Focus level t: 0.1 base, +0.5 per level, doubled every 5 levels, then your gold bonuses.
const tapAt = (t) => (0.1 + 0.5 * t) * Math.pow(2, Math.floor(t / 5)) * goldMult(),
  tapGold = () => tapAt(S.tl),
  t2 = (n) => (n < 10 ? n.toFixed(2).replace(/0$/, "") : f1(n)),
  dcost = (i) => Math.round(DB[i][1] * Math.pow(1.15, S.dj[i] || 0)),
  tcost = () => Math.round(30 * Math.pow(1.5, S.tl));
const lockd = (i) => S.st < CH[i].u,
  cprice = (i) => Math.round(CH[i].p * (1 + 0.1 * S.st) * (S.asc >= 6 ? 1.25 : 1)),
  hcost = () => Math.round((10 + 5.7 * S.st) * 1.2);
const rg = (f) => Math.round((11 + 4 * f.z) * f.rm * goldMult()),
  rx = (f) => Math.round((12 + 5 * f.z) * f.rm * (1 + 0.2 * pk("scholar")) * (1 + abS("wis")));
