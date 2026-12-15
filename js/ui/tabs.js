// The Quest, Dojo, Shop and Hero tabs (and the old Gear tab, tabG0).
function tabQ() {
  const st = stats(),
    R = S.riv || (S.riv = newRiv()),
    p = (S.asc >= 4 ? 0.2 : 0.3) + 0.2 * pk("meditate");
  const elv = (f) => Math.max(1, Math.round(f.s * 1.1 * f.v)),
    row = (f, i) =>
      `<div class='row' style='padding:8px 0;border-top:1px solid var(--line);align-items:flex-start'><span style='display:flex;gap:10px'><span style='width:${f.b ? 70 : 56}px;flex:none;transform:scaleX(-1)'>${foeFig(f, f.b ? 0 : 1, 0)}</span><span><b>${f.n}</b> <span class='mute'>(${CL[f.cls].n}${f.fid && FTR[f.fid] ? " · " + FTR[f.fid].n : ""}) · ${f.tag}</span>${f.ti ? `<br><i class='bti'>${f.ti}</i>` : ""}<br><b style='color:#8b2a24'>${f.b ? "BOSS · " : ""}Level ${elv(f)}</b><br><span class='mute'>Health ${f.hp}${f.br ? " <b>(bribed)</b>" : ""} · Power ${pw(f.hp, f.atk, f.def)}<br>Reward ${fmt(rg(f))} gold, ${fmt(rx(f))} XP<br>${trTxt(f)}</span></span></span><span style='display:flex;flex-direction:column;gap:6px'><button class='fb' data-i='${i}'>${f.amb ? "Defend yourself" : "Fight"}</button>${brBtn(f, i)}</span></div>`;
  return [
    `<div class='card'><div class='row' style='justify-content:flex-start;gap:14px;flex-wrap:nowrap'><div style='width:70px;flex:none'>${pl(1)}</div><div style='flex:1'><b class='ttl'>${S.name}</b> <span class='mute'>${CL[S.cls].n} · ${rk()} · Level ${S.lvl}</span><div class='bar' style='margin-top:6px'><i style='width:${(S.hp / st.hp) * 100}%'></i></div><span class='mute'>Health ${S.hp} / ${st.hp}</span><div class='bar xp' style='margin-top:6px'><i style='width:${Math.min(100, (S.xp / need()) * 100)}%'></i></div><span class='mute'>XP ${S.xp} / ${need()}</span></div></div><div class='row' style='margin-top:8px'><span class='mute'>One rest is allowed between battles.</span><button id='rs'${S.rest && S.hp < st.hp && !R[0].amb ? "" : " disabled"}>Rest${S.rest ? " (+" + Math.round(p * 100) + "%)" : " (used)"}</button></div></div>${S.ev ? evCard() : `<div class='card'>${R[0].amb ? `<div class='evk'>襲</div><h2>Ambush!</h2><p>${AMB[S.st % AMB.length]}</p><p class='mute'>No choosing this time. They strike first, but the reward is half again as big.</p>` : `<h2>${S.st % BE === 0 ? "Boss duel" : "Choose your opponent"}</h2>`}${R.map(row).join("")}${roadRow(R)}</div>`}`,
    () => {
      $$(".fb").forEach((x) => (x.onclick = () => fight(+x.dataset.i)));
      $$(".evb").forEach((x) => (x.onclick = () => evPick(+x.dataset.i)));
      bindRoad(R);
      $("#rs").onclick = () => {
        const m = st.hp;
        S.hp = Math.min(m, S.hp + Math.ceil(m * p));
        S.rest = 0;
        ui("You rest and recover some health.");
      };
    },
  ];
}
function tabD() {
  const nx = (n) => MS.find((m) => m > n),
    rows = DB.map((b, i) => {
      const n = S.dj[i] || 0,
        x = dmul(n),
        nm = nx(n);
      return `<div class='row' style='padding:6px 0;border-top:1px solid var(--line)'><span>${b[0]} <span class='mute'>×${n}${x > 1 ? " · ×" + x + " bonus" : ""}</span><br><span class='mute'>${f1(b[2] * x)} gold/s each${nm ? " · income doubles at " + nm : ""}</span></span><button class='db' data-i='${i}' data-c='${dcost(i)}'${S.gold < dcost(i) ? " disabled" : ""}>${fmt(dcost(i))} gold</button></div>`;
    }).join("");
  return [
    `<div class='card' style='text-align:center'><button id='tap' class='big'>Train · +${t2(tapGold())} gold</button><p class='mute'>Training pays only a trickle. The real income comes from your students: each kind doubles its income at 10, 25, 50 and 100 owned. Your dojo keeps earning while you are away (up to 2 hours).</p></div><div class='card'><h2>Dojo upgrades</h2><div class='row' style='padding:6px 0'><span>Sharper Focus <span class='mute'>lvl ${S.tl}</span><br><span class='mute'>Next level: ${t2(tapGold())} → ${t2(tapAt(S.tl + 1))} gold per tap. Each level adds 0.5 base gold, your gold bonuses multiply it${(S.tl + 1) % 5 ? "" : ", and this level doubles it"}.</span></span><button id='tl' data-c='${tcost()}'${S.gold < tcost() ? " disabled" : ""}>${fmt(tcost())} gold</button></div>${rows}<p class='mute'>Income: ${f1(gps())} gold per second.</p></div>`,
    () => {
      $("#tap").onclick = () => {
        S.gold += tapGold();
        upd();
      };
      $("#tl").onclick = () => {
        if (S.gold >= tcost()) {
          S.gold -= tcost();
          S.tl++;
          ui();
        }
      };
      $$(".db").forEach(
        (x) =>
          (x.onclick = () => {
            const i = +x.dataset.i;
            if (S.gold >= dcost(i)) {
              S.gold -= dcost(i);
              S.dj[i] = (S.dj[i] || 0) + 1;
              ui();
            }
          }),
      );
    },
  ];
}
function tabS() {
  const st = stats(),
    hc = hcost();
  return [
    `<div class='card'><h2>Healer</h2><div class='row'><span>Full heal<br><span class='mute'>Restores all your health.</span></span><button id='hl'${S.gold < hc || S.hp >= st.hp ? " disabled" : ""}>Heal · ${fmt(hc)} gold</button></div></div>${retCard()}${templeCard()}<div class='card'><h2>Treasure chests</h2><p class='mute'>Each chest holds 4 randomly rolled items: a weapon or armour, a helmet or charm, and two of any kind. Hover or tap a chest name for odds and stat ranges. Prices rise as you progress.</p>${CH.map((c, i) => `<div class='row' style='padding:8px 0;border-top:1px solid var(--line)'><span class='hv' tabindex='0'>${c.n} <span class='mute'>(contents)</span><span class='tip'>${tipHTML(c)}</span></span><button class='bc' data-i='${i}' data-c='${lockd(i) ? 1e18 : cprice(i)}'${S.gold < cprice(i) || lockd(i) ? " disabled" : ""}>${lockd(i) ? "Unlocks at stage " + CH[i].u : fmt(cprice(i)) + " gold"}</button></div>`).join("")}</div>`,
    () => {
      $("#hl").onclick = () => {
        S.gold -= hc;
        S.hp = st.hp;
        ui("You are fully healed.");
      };
      $$(".bc").forEach((x) => (x.onclick = () => buy(+x.dataset.i)));
      bindTemple();
      bindRet();
    },
  ];
}
function tabG0() {
  const inv = [...S.inv].sort((x, y) => y.r - x.r || (y.v || y.d) - (x.v || x.d)),
    eq = (it) => `<div class='item' style='border-color:${RC[it.r]}'>${itHTML(it)}</div>`;
  return [
    `<div class='card'><h2>Equipped</h2><p class='mute'>Weapon</p>${eq(S.w)}<p class='mute'>Armour</p>${eq(S.a)}</div><div class='card'><div class='row'><h2>Inventory (${inv.length})</h2><button class='alt' id='sa'>Sell Common &amp; Uncommon</button></div><p class='mute'>Numbers in brackets compare with what you are wearing.</p><div style='max-height:460px;overflow:auto'>${inv.length ? inv.map((it) => `<div class='item row' style='border-color:${RC[it.r]}'><span>${itHTML(it, 1)}</span><span><button class='eqb' data-e='${it.id}'>Equip</button> <button class='alt slb' data-s='${it.id}'>Sell ${sellV(it)}</button></span></div>`).join("") : '<p class="mute">Nothing here yet. Open chests in the Shop.</p>'}</div></div>`,
    () => {
      $$(".eqb").forEach(
        (x) =>
          (x.onclick = () => {
            const it = S.inv.find((i) => i.id === x.dataset.e),
              cur = it.s === "w" ? S.w : S.a,
              pc = S.hp / stats().hp;
            S.inv = S.inv.filter((i) => i.id !== it.id);
            S.inv.push(cur);
            if (it.s === "w") S.w = it;
            else S.a = it;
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
      $("#sa").onclick = () => {
        const lo = S.inv.filter((i) => i.r <= 1);
        S.gold += lo.reduce((t, i) => t + sellV(i), 0);
        S.inv = S.inv.filter((i) => i.r > 1);
        ui(lo.length ? "Sold " + lo.length + " items." : "");
      };
    },
  ];
}
function tabH() {
  const st = stats(),
    c = CL[S.cls];
  return [
    `<div class='card' style='text-align:center'><div style='width:120px;margin:0 auto'>${pl()}</div><h2>${S.name}</h2><p class='mute'>${S.g} ${c.n} · ${rk()} · Level ${S.lvl}</p><p class='mute'>${c.d}</p><button class='alt' id='cz'>Customize</button></div><div class='card'><h2>Attributes</h2><div class='grid2'><span>Health</span><b>${S.hp} / ${st.hp}</b><span>Attack</span><b>${st.atk}</b><span>Defense</span><b>${st.def}</b><span>Critical chance</span><b>${Math.round(st.crit * 100)}%</b><span>Lifesteal</span><b>${Math.round(st.leech * 100)}%</b><span>Armour piercing</span><b>${Math.round(st.pierce * 100)}%</b><span>Evasion</span><b>${Math.round((st.dodge + 0.07 * pk("wind")) * 100)}%</b><span>Healing after a win</span><b>${Math.round(abS("mend") * 100)}%</b><span>XP bonus</span><b>+${Math.round(((1 + 0.2 * pk("scholar")) * (1 + abS("wis")) - 1) * 100)}%</b><span>Gold bonus</span><b>+${Math.round((goldMult() - 1) * 100)}%</b><span>Power rating</span><b>${pw(st.hp, st.atk, st.def)}</b><span>Experience</span><b>${S.xp} / ${need()}</b></div></div>${perkCard()}<div class='card'><h2>This run</h2><p class='mute'>Wins ${S.wins} · Defeats ${S.losses} · Ascension ${S.asc} · Honor banked ${M.honor}${lpTxt()}</p><button class='alt' id='rt'>Retire this run</button></div>`,
    () => {
      $("#cz").onclick = () => {
        $("#app").innerHTML =
          `<h1>Customize</h1><div id='pv'></div><div class='card' id='cu'></div><button id='dn'>Done</button>`;
        toTop();
        custUI($("#cu"), S.lk, save, S.cls, $("#pv"));
        $("#dn").onclick = () => (ui(), toTop());
      };
      $("#rt").onclick = () => {
        const b = $("#rt");
        if (b.dataset.c) endRun(false, "You retired from the path.");
        else {
          b.dataset.c = 1;
          b.textContent = "Tap again to end this run";
        }
      };
    },
  ];
}
