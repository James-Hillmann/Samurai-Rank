// Builds a rival or boss for a stage.
function mk(s, b, v) {
  const A = S.asc,
    z = s * 1.43,
    lt = 1 + LATE * Math.max(0, z - 14),
    f = {
      lk: Object.assign(look(), { o: rnd(0, 3) }),
      cls: b ? "bushi" : pick(Object.keys(CL)),
      n: b ? BOSS[s / BE - 1] : pick(GN) + " " + pick(FN),
      s,
      z,
      b,
      v,
      hp: (30 + 8 * z) * Math.pow(1.028, z) * lt * lpm(),
      atk: (4 + 1.2 * z) * Math.pow(1.02, z) * lt * (A >= 5 ? 1.1 : 1) * lpm(),
      def: 1 + 0.9 * z,
      tr: [],
    };
  f.hp *= v * (A >= 1 ? 1.12 : 1) * (b ? (0.6 + 0.018 * z) * (A >= 7 ? 1.25 : 1) : 1);
  f.atk *= v * (A >= 2 ? 1.08 : 1) * (b ? 0.7 + 0.009 * z : 1);
  f.def *= b ? 1.05 : 1;
  if (b) {
    f.bi = Math.min(BOSSD.length - 1, Math.max(0, Math.floor(s / BE) - 1));
    f.ti = BOSSD[f.bi].ti;
    f.lk = Object.assign({}, BOSSD[f.bi].lk);
  } else {
    // Each stretch of the climb has its own rivals (FBAND in js/data/fighters.js).
    const k = pick(FBAND[Math.min(FBAND.length - 1, Math.max(0, Math.floor((s - 1) / BE)))]);
    f.fid = k;
    if (FTR[k].hu) f.hu = pick(FHUE);
    if (FTR[k].nm) f.n = pick(FTR[k].nm) + " the " + FTR[k].n;
  }
  let nw = b ? 0 : s <= 7 ? 2 : s <= 18 ? 1 : rnd(0, 1);
  const ns = b ? (A >= 7 ? 2 : 1) : s <= 7 ? rnd(0, 1) : s <= 18 ? 1 : 2;
  if (A >= 3 && nw > 0) nw--;
  const sp = (o, k) =>
    f.tr.push(
      ...Object.keys(o)
        .sort(() => Math.random() - 0.5)
        .slice(0, k),
    );
  sp(TW, nw);
  sp(TS, ns);
  if (f.tr.includes("wound")) f.hp *= 0.75;
  if (f.tr.includes("bare")) f.def *= 0.7;
  if (f.tr.includes("rusty")) f.atk *= 0.8;
  if (f.tr.includes("plate")) f.def *= 1.4;
  if (f.tr.includes("fury")) f.atk *= 1.25;
  f.hp = Math.round(f.hp);
  f.atk = Math.round(f.atk);
  f.def = Math.round(f.def);
  f.rm = b ? 3 : v === 1.15 ? 1.4 : v === 0.9 ? 0.8 : 1;
  f.tag = b ? "Boss" : v === 0.9 ? "Easy" : v === 1 ? "Fair" : "Hard";
  return f;
}
