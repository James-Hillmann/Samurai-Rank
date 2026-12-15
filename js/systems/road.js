// Scouts, bribes, the temple and the travelling merchant.
// Scouts and bribes on the road
const scN = () => (S.scs === S.st ? S.sc || 0 : 0),
  scost = () => Math.round((20 + 9 * S.st) * goldMult() * Math.pow(1.5, scN()) * (1 - rtV("shiS"))),
  bcost = (f) => Math.round(rg(f) * (f.b ? 2 : 0.8)),
  pcost = (f) => Math.round(rg(f) * 1.5);
const brBtn = (f, i) =>
  f.amb || f.br
    ? ""
    : `<button class='alt brb' data-b='${i}' data-c='${bcost(f)}'${S.gold < bcost(f) ? " disabled" : ""}>Bribe · ${fmt(bcost(f))}</button>`;
function roadRow(R) {
  if (S.ev) return "";
  const f = R[0];
  if (f.amb)
    return `<div class='row' style='border-top:1px solid var(--line);padding-top:8px'><span class='mute'>Or pay them to let you pass. You skip the fight and get no reward.</span><button class='alt' id='pay' data-c='${pcost(f)}'${S.gold < pcost(f) ? " disabled" : ""}>Pay them off · ${fmt(pcost(f))}</button></div>`;
  const br = `<p class='mute' style='margin:8px 0 0'>A bribe to a rival’s attendant weakens him before the duel: he starts with 30% less health.</p>`;
  if (f.b) return br;
  return (
    br +
    `<div class='row' style='border-top:1px solid var(--line);padding-top:8px;margin-top:8px'><span class='mute'>Don’t like these rivals? Scouts will find you three others.</span><button class='alt' id='sct' data-c='${scost()}'${S.gold < scost() ? " disabled" : ""}>Send scouts · ${fmt(scost())}</button></div>`
  );
}
const BRB = [
  "His second takes your silver and waters his sake.",
  "A servant loosens the lacing on his armour.",
  "His cook is paid to make the rice very heavy tonight.",
  "A pickpocket lifts his lucky charm.",
];
function bindRoad(R) {
  $$(".brb").forEach(
    (x) =>
      (x.onclick = () => {
        const f = S.riv[+x.dataset.b],
          c = bcost(f);
        if (S.gold < c || f.br) return;
        S.gold -= c;
        f.br = 1;
        f.hp = Math.max(1, Math.round(f.hp * 0.7));
        save();
        ui(`<b>Bribe paid.</b> ${pick(BRB)} ${f.n} will start with ${f.hp} health.`);
      }),
  );
  const sc = $("#sct");
  if (sc)
    sc.onclick = () => {
      const c = scost();
      if (S.gold < c) return;
      S.gold -= c;
      if (S.scs !== S.st) {
        S.scs = S.st;
        S.sc = 0;
      }
      S.sc++;
      S.riv = [0.9, 1, 1.15].map((v) => mk(S.st, 0, v));
      save();
      ui("Your scouts return with three new rivals.");
    };
  const py = $("#pay");
  if (py)
    py.onclick = () => {
      const c = pcost(R[0]);
      if (S.gold < c) return;
      S.gold -= c;
      S.st++;
      S.riv = null;
      S.rest = 1;
      S.ev = 0;
      save();
      ui(
        `You toss ${R[0].n} a heavy purse. They melt back into the trees and you walk on to stage ${S.st}.`,
      );
    };
}
// The temple: offerings turn gold into Honor, banked at once
const tcostT = () => Math.round(120 * Math.pow(1.55, S.tp || 0) * (1 + 0.12 * S.st) * ascP()),
  tHon = () => Math.max(1, Math.round((2 + S.st / 5) * (1 + 0.25 * S.asc)));
const templeCard = () =>
  `<div class='card'><div class='evk'>寺</div><h2>Mountain temple</h2><p class='mute'>Make an offering and the monks bank Honor for you at once, so you keep it even if you fall. Each offering this run costs more than the last.</p><div class='row'><span>Offering<br><span class='mute'>${S.tp ? "Made " + S.tp + " this run · +" + (S.tph || 0) + " Honor" : "None made this run"}</span></span><button id='tpl' data-c='${tcostT()}'${S.gold < tcostT() ? " disabled" : ""}>+${tHon()} Honor · ${fmt(tcostT())} gold</button></div></div>`;
function bindTemple() {
  $("#tpl").onclick = () => {
    const c = tcostT(),
      h = tHon();
    if (S.gold < c) return;
    S.gold -= c;
    S.tp = (S.tp || 0) + 1;
    S.tph = (S.tph || 0) + h;
    M.honor += h;
    save();
    ui(`<b>The temple bell sounds.</b> The monks bank ${h} Honor in your name (total ${M.honor}).`);
  };
}
// The travelling merchant: a rare road stop with one strong item
const miGet = () => {
    if (!S.mi) {
      let r = Math.min(5, 2 + Math.floor(S.st / 9));
      if (r < 5 && Math.random() < 0.25) r++;
      const it = gen(r, pick(SLOTS), S.lvl);
      it.q = Math.max(it.q, 105);
      S.mi = it;
    }
    return S.mi;
  },
  miP = () => Math.round(SELLB[miGet().r] * 10 * (1 + 0.1 * S.st) * ascP());
EV.merchant = {
  k: "商",
  t: "A travelling merchant",
  get d() {
    const it = miGet();
    return `A pack-laden peddler waves you over. Under the oilcloth is one fine piece:</p><div class='item' style='border-color:${RC[it.r]};text-align:left'>${itHTML(it, 1)}</div><p class='mute'>He will not wait for you.`;
  },
  o: [
    [
      "Buy it",
      () => miP(),
      (c) => {
        const it = miGet();
        S.inv.push(it);
        S.mi = null;
        return `You pay ${fmt(c)} gold. The ${it.n} is in your pack.`;
      },
    ],
    [
      "Haggle",
      0,
      () => {
        const it = miGet(),
          p = Math.round(miP() * 0.7);
        S.mi = null;
        if (Math.random() < 0.5 && S.gold >= p) {
          S.gold -= p;
          S.inv.push(it);
          return `He sighs and takes ${fmt(p)} gold. The ${it.n} is in your pack.`;
        }
        return "He is offended, ties up his pack and walks off.";
      },
    ],
    [
      "Walk on",
      0,
      () => {
        S.mi = null;
        return "You nod politely and keep walking.";
      },
    ],
  ],
};

