// Retainers: up to two hired followers per run, their effects, costs and the Shop card.
// Retainers: up to two followers per run, hired and trained with gold.
const RT = {
  kag: {
    k: "影",
    n: "Kagemusha",
    r: "Body double",
    d: (L) =>
      `Once per run, takes a killing blow for you. You fight on at ${Math.round(100 * (0.25 + 0.05 * L))}% health.`,
  },
  soh: {
    k: "僧",
    n: "Sōhei",
    r: "Warrior monk",
    d: (L) =>
      `Turns aside ${Math.round(100 * (0.06 + 0.02 * L))}% of enemy strikes with his naginata.`,
  },
  wak: {
    k: "若",
    n: "Wakatō",
    r: "Squire",
    d: (L) =>
      `Strikes beside you every turn for ${Math.round(100 * (0.06 + 0.02 * L))}% of your attack, and grows bolder with each win this run.`,
  },
  yar: {
    k: "槍",
    n: "Yari ashigaru",
    r: "Spearman",
    d: (L) =>
      `Opens every fight with a spear thrust for ${Math.round(100 * (0.2 + 0.05 * L))}% of your attack that ignores armour. Double against bosses.`,
  },
  chu: {
    k: "僕",
    n: "Chūgen",
    r: "Servant",
    d: (L) =>
      `After each win, tends your wounds for ${Math.round(100 * (0.04 + 0.01 * L))}% health and gathers ${Math.round(100 * (0.03 + 0.02 * L))}% more gold.`,
  },
  shi: {
    k: "忍",
    n: "Shinobi",
    r: "Spy",
    d: (L) =>
      `Scouts cost ${Math.round(100 * Math.min(0.6, 0.27 + 0.03 * L))}% less, ambushers lose their first strike, and ${Math.round(100 * (0.12 + 0.03 * L))}% of your strikes poison the foe.`,
  },
};
const RTK = Object.keys(RT),
  RTMAX = 2,
  RTLV = 5;
const rtL = (k) => (S.rt && S.rt[k]) || 0;
const rtN = () => (S.rt ? Object.keys(S.rt).filter((k) => S.rt[k] > 0).length : 0);
const rtV = (k) => {
  const L = rtL(k.slice(0, 3));
  if (!L) return 0;
  return {
    kag: 0.25 + 0.05 * L,
    soh: 0.06 + 0.02 * L,
    wak: 0.06 + 0.02 * L,
    yar: 0.2 + 0.05 * L,
    chuH: 0.04 + 0.01 * L,
    chuG: 0.03 + 0.02 * L,
    shiS: Math.min(0.6, 0.27 + 0.03 * L),
    shiP: 0.12 + 0.03 * L,
  }[k];
};
const rtBase = () => (90 + 18 * S.st) * goldMult() * ascP();
const rtHire = () => Math.round(rtBase() * (rtN() ? 1.6 : 1));
const rtTrain = (k) => Math.round(rtBase() * 0.7 * Math.pow(1.6, rtL(k)));
const retCard = () => {
  const n = rtN();
  return (
    `<div class='card'><div class='evk'>従</div><h2>Retainers</h2><p class='mute'>Up to ${RTMAX} followers travel with you this run${n ? " (" + n + " hired)" : ""}. Train them with gold, up to level ${RTLV}.</p>` +
    RTK.map((k) => {
      const L = rtL(k),
        R = RT[k];
      let b;
      if (L) {
        b =
          L >= RTLV
            ? `<button disabled>Fully trained</button>`
            : `<button class='rtt' data-k='${k}' data-c='${rtTrain(k)}'${S.gold < rtTrain(k) ? " disabled" : ""}>Train · ${fmt(rtTrain(k))} gold</button>`;
        b += ` <button class='alt rtd' data-k='${k}'>Dismiss</button>`;
      } else
        b = `<button class='rth' data-k='${k}'${n >= RTMAX ? "" : ` data-c='${rtHire()}'`}${S.gold < rtHire() || n >= RTMAX ? " disabled" : ""}>Hire · ${fmt(rtHire())} gold</button>`;
      return `<div class='row rtr'><span><b>${R.k} ${R.n}</b> · ${R.r}${L ? " · Lv " + L : ""}${k === "kag" && L && S.kgu ? " · used this run" : ""}<br><span class='mute'>${R.d(Math.max(1, L))}</span></span><span class='rtb'>${b}</span></div>`;
    }).join("") +
    `</div>`
  );
};
function bindRet() {
  $$(".rth").forEach(
    (x) =>
      (x.onclick = () => {
        const k = x.dataset.k,
          c = rtHire();
        if (S.gold < c || rtN() >= RTMAX || rtL(k)) return;
        S.gold -= c;
        S.rt = S.rt || {};
        S.rt[k] = 1;
        save();
        ui(
          `<b>${RT[k].n} joins you.</b> Your ${RT[k].r.toLowerCase()} will travel with you for the rest of this run.`,
        );
      }),
  );
  $$(".rtt").forEach(
    (x) =>
      (x.onclick = () => {
        const k = x.dataset.k,
          c = rtTrain(k);
        if (S.gold < c || !rtL(k) || rtL(k) >= RTLV) return;
        S.gold -= c;
        S.rt[k]++;
        save();
        ui(`<b>${RT[k].n} trains hard.</b> Now level ${S.rt[k]}.`);
      }),
  );
  $$(".rtd").forEach(
    (x) =>
      (x.onclick = () => {
        const k = x.dataset.k;
        if (!rtL(k)) return;
        if (!x.dataset.sure) {
          x.dataset.sure = 1;
          x.textContent = "Tap again to dismiss";
          return;
        }
        delete S.rt[k];
        save();
        ui(`${RT[k].n} bows and leaves your service.`);
      }),
  );
}

