// The duel loop and what happens when it ends.
async function fight(i) {
  if (busy) return;
  const f = JSON.parse(JSON.stringify(S.riv[i]));
  f.used = 0;
  S.inf = f.n;
  save();
  busy = true;
  spd = M.spd || 1;
  const st = stats(),
    me = { hp: Math.max(1, S.hp), max: st.hp, rage: 0 },
    fo = { hp: f.hp, max: f.hp },
    nap = (ms) => sleep(ms / spd),
    tm = (1 - 0.04 * pk("scales")) * (pk("orochi") ? 0.88 : 1);
  let turn = 0;
  $("#app").innerHTML =
    `<div class='card row'><b class='ttl'>Stage ${S.st}${f.b ? " · Boss" : f.amb ? " · Ambush" : ""}</b><button class='alt' id='sp'>Speed ×${spd}</button></div><div class='stage' id='stage' style="background-image:url(${ART["BG/battle"]})"><div class='arena2'><div class='fighter' id='fm'><div class='fig2'><div>${samurai(S.lk, S.cls, wrOf(), 0, arOf())}</div></div></div><div class='fighter' id='ff'><div class='fig2'><div style='transform:scaleX(-1)'>${foeFig(f, 0, fr(f))}</div></div></div></div></div><div class='card'><div class='arena'><div><b>${S.name}</b><div class='mute' id='hm'>${me.hp} / ${me.max}</div><div class='bar'><i id='bm' style='width:${(me.hp / me.max) * 100}%'></i></div></div><div><b>${f.n}</b><div class='mute' id='hf'>${fo.hp} / ${fo.max}</div><div class='bar foe'><i id='bf' style='width:100%'></i></div></div></div><p class='log' id='lg' aria-live='polite'>${f.amb ? (rtL("shi") ? "Ambush! Your shinobi saw it coming." : "Ambush! " + f.n + " strikes first.") : "Steel is drawn."}</p></div>`;
  toTop();
  $("#sp").onclick = () => {
    spd = spd >= 3 ? 1 : spd + 1;
    M.spd = spd;
    save();
    $("#sp").textContent = "Speed ×" + spd;
  };
  const note = (t) => {
      $("#lg").textContent = t;
    },
    bars = () => {
      $("#bm").style.width = (me.hp / me.max) * 100 + "%";
      $("#bf").style.width = (fo.hp / fo.max) * 100 + "%";
      $("#hm").textContent = me.hp + " / " + me.max;
      $("#hf").textContent = fo.hp + " / " + fo.max;
    };
  const hit = async (isMe) => {
    const att = $(isMe ? "#fm" : "#ff"),
      el = $(isMe ? "#ff" : "#fm"),
      tgt = isMe ? fo : me;
    let d,
      crit = false,
      tag = "";
    if (isMe) {
      d = Math.max(
        1,
        Math.round(
          st.atk * (0.85 + Math.random() * 0.3) - f.def * (1 - Math.min(0.8, st.pierce)) * 0.5,
        ),
      );
      if (Math.random() < st.crit) {
        d = Math.round(d * 1.8);
        crit = true;
      }
      if (pk("draw") && turn === 0) {
        d *= pk("thunderdraw") ? 3 : 2;
        if (pk("thunderdraw") && !crit) {
          d = Math.round(d * 1.8);
          crit = true;
        }
      }
      if (pk("radiance") && me.hp > me.max * 0.7) d = Math.round(d * 1.15);
      if (me.rage && pk("rage")) {
        d = Math.round(d * (1 + 0.25 * pk("rage")));
        me.rage = 0;
        tag += " Thunder Drum!";
      }
      if (pk("thun") && Math.random() < 0.12 * pk("thun") + (pk("tempest") ? 0.1 : 0)) {
        const l = Math.round(st.atk * 0.5);
        d += l;
        tag += " Lightning!";
        if (pk("maelstrom")) me.hp = Math.min(me.max, me.hp + Math.ceil(l * 0.5));
      }
      if (f.b) d = Math.min(d, Math.ceil(fo.max * 0.3));
    } else {
      if (f.ps && fo.hp > 0) {
        const p = Math.max(1, Math.ceil(fo.max * 0.03));
        fo.hp = Math.max(0, fo.hp - p);
        fxNum($("#ff"), "−" + p, "#9af0b4");
        bars();
        if (fo.hp <= 0) {
          note(f.n + " falls to the poison.");
          await nap(450);
          return;
        }
      }
      if (f.b && !f.en && fo.hp < fo.max * 0.5) {
        f.en = 1;
        f.atk = Math.round(f.atk * 1.25);
        note(f.n + " enrages!");
        fxFlash($("#stage"), "rgba(255,40,20,.35)");
        burst($("#ff"), "#ff5a3a", 18);
        await nap(600);
        if (bossD(f)) await talk(f, [bossD(f).rage]);
      }
      if (f.tr.includes("clumsy") && Math.random() < 0.2) {
        $("#ff").classList.add("stum");
        setTimeout(() => $("#ff") && $("#ff").classList.remove("stum"), 450);
        fxNum($("#ff"), "Miss", "#fff");
        note(f.n + " stumbles and misses!");
        await nap(500);
        return;
      }
      if (rtL("soh") && Math.random() < rtV("soh")) {
        playAnim($("#fm"), "block");
        fxNum($("#fm"), "Blocked", "#bfefff");
        note("Your warrior monk turns aside " + f.n + "’s strike!");
        await nap(600);
        return;
      }
      if (Math.random() < 0.07 * pk("wind") + st.dodge) {
        let t = "You dodge " + f.n + "’s strike!";
        if (pk("tempest")) {
          const l = Math.round(st.atk * 0.8);
          fo.hp = Math.max(0, fo.hp - l);
          t += " Lightning strikes back for " + l + ".";
          if (pk("maelstrom")) me.hp = Math.min(me.max, me.hp + Math.ceil(l * 0.5));
        }
        $("#fm").classList.add("dodge");
        playAnim($("#fm"), "block");
        setTimeout(() => $("#fm") && $("#fm").classList.remove("dodge"), 450);
        fxNum($("#fm"), "Dodged", "#bfefff");
        if (pk("tempest")) {
          fxFlash($("#stage"), "rgba(255,250,170,.6)");
          fxSlash($("#ff"), "#fff27a", 90, 1);
        }
        bars();
        note(t);
        await nap(700);
        return;
      }
      d = Math.max(1, Math.round((f.atk * (0.85 + Math.random() * 0.3) - st.def * 0.5) * tm));
      if (f.tr.includes("duelist") && Math.random() < 0.2) {
        d = Math.round(d * 1.7);
        crit = true;
      }
    }
    att.classList.add(isMe ? "lunge-l" : "lunge-r");
    playAnim(att, "attack" + rnd(1, 3));
    await nap(180);
    att.classList.remove("lunge-l", "lunge-r");
    tgt.hp = Math.max(0, tgt.hp - d);
    if (isMe && tgt.hp <= 0 && f.tr.includes("standfast") && !f.used) {
      f.used = 1;
      tgt.hp = 1;
    }
    if (!isMe && tgt.hp <= 0 && pk("second") && !me.used) {
      me.used = 1;
      tgt.hp = pk("moonveil") ? Math.ceil(me.max * 0.4) : 1;
      tag += " Undying Spirit!";
    }
    if (!isMe && tgt.hp <= 0 && rtL("kag") && !S.kgu) {
      S.kgu = 1;
      tgt.hp = Math.ceil(me.max * rtV("kag"));
      tag += " Your kagemusha takes the blow!";
    }
    if (!isMe) me.rage = 1;
    if (!isMe && f.tr.includes("regen")) fo.hp = Math.min(fo.max, fo.hp + Math.ceil(fo.max * 0.03));
    if (isMe && fo.hp > 0 && f.tr.includes("counter") && Math.random() < 0.25)
      me.hp = Math.max(0, me.hp - Math.max(1, Math.round(f.atk / 2)));
    if (
      !isMe &&
      me.hp > 0 &&
      pk("kaeshi") &&
      Math.random() < 0.2 * pk("kaeshi") + (pk("orochi") ? 0.2 : 0)
    )
      fo.hp = Math.max(0, fo.hp - Math.max(1, Math.round(st.atk / 2)));
    if (isMe && st.leech) me.hp = Math.min(me.max, me.hp + Math.ceil(d * st.leech));
    if (isMe && fo.hp > 0 && rtL("wak")) {
      const w = Math.max(1, Math.round(st.atk * rtV("wak") * (1 + Math.min(0.1, 0.005 * S.wins))));
      fo.hp = Math.max(0, fo.hp - w);
      tag += " Your squire adds " + w + ".";
    }
    if (isMe && fo.hp > 0 && rtL("shi") && !f.ps && Math.random() < rtV("shiP")) {
      f.ps = 1;
      tag += " Poisoned!";
    }
    el.classList.add("hit");
    playAnim(el, "hurt");
    fxSlash(
      el,
      isMe ? ["#cfd8e3", "#8fd3ff", "#9af0b4", "#ffd166"][wrOf()] : "#ff5a4a",
      isMe ? -28 : 208,
      crit,
    );
    burst(el, crit ? "#ffd166" : isMe ? "#ffffff" : "#ff8a7a", crit ? 16 : 8);
    fxNum(el, (crit ? "CRIT −" : "−") + d, crit ? "#ffd166" : "#fff", crit);
    if (crit) fxShake($("#stage"));
    if (tag.includes("Lightning")) fxFlash($("#stage"), "rgba(255,250,170,.6)");
    bars();
    note((isMe ? S.name : f.n) + " strikes for " + d + (crit ? " — a critical hit!" : ".") + tag);
    await nap(450);
    el.classList.remove("hit");
  };
  if (bossD(f)) {
    note(f.n + ", " + f.ti + ".");
    await talk(f, bossD(f).intro);
    note("Steel is drawn.");
  }
  if (rtL("yar")) {
    await nap(350);
    let j = Math.max(1, Math.round(st.atk * rtV("yar") * (f.b ? 2 : 1)));
    if (f.b) j = Math.min(j, Math.ceil(fo.max * 0.3));
    fo.hp = Math.max(0, fo.hp - j);
    $("#ff").classList.add("hit");
    playAnim($("#ff"), "hurt");
    fxNum($("#ff"), "−" + j, "#fff");
    bars();
    note("Your spearman opens with a thrust for " + j + ".");
    await nap(450);
    $("#ff").classList.remove("hit");
  }
  let guard = 0;
  while (me.hp > 0 && fo.hp > 0 && guard++ < 300) {
    await hit((turn + (f.amb && !rtL("shi") ? 1 : 0)) % 2 === 0);
    turn++;
  }
  if (bossD(f)) await talk(f, [me.hp > 0 ? bossD(f).lose : bossD(f).win]);
  await nap(300);
  if (me.hp > 0) {
    // A pixel rival plays its own death; a painted one topples over.
    if ($("#ff .spr")) playAnim($("#ff"), "dead");
    else $("#ff").classList.add("down");
    fxSlash($("#ff"), "#fff", -28, 1);
    $("#fm").classList.add("win");
    burst($("#fm"), "#ffd166", 20);
  } else {
    $("#fm").classList.add("down");
    fxFlash($("#stage"), "rgba(120,0,0,.5)");
  }
  await sleep(RED ? 200 : 1200);
  busy = false;
  endFight(me.hp > 0, me, f, st);
}
function endFight(won, me, f, st) {
  S.rest = 1;
  S.inf = 0;
  if (!won) {
    S.losses++;
    return endRun(false, "", f);
  }
  S.hp = Math.max(1, me.hp);
  if (abS("mend")) S.hp = Math.min(st.hp, S.hp + Math.ceil(st.hp * abS("mend")));
  if (rtL("chu")) S.hp = Math.min(st.hp, S.hp + Math.ceil(st.hp * rtV("chuH")));
  const g = Math.round(rg(f) * (1 + rtV("chuG"))),
    xp = rx(f);
  S.xp += xp;
  S.gold += g;
  S.wins++;
  if (pk("resolve"))
    S.hp = Math.min(
      st.hp,
      S.hp + Math.ceil(st.hp * 0.15 * pk("resolve") * (pk("moonveil") ? 2 : 1)),
    );
  let msg = `<b>Victory.</b> You defeated ${f.n} and earned ${fmt(g)} gold and ${fmt(xp)} XP.`,
    up = 0;
  while (S.lvl < 30 && S.xp >= need()) {
    S.xp -= need();
    S.lvl++;
    S.pend++;
    up = 1;
    msg += `<br><b>Level ${S.lvl}.</b> You are now ${rk()}. You earned a boon.${ulMsg(S.lvl)}`;
  }
  if (up) S.hp = stats().hp;
  M.maxLvl = Math.max(M.maxLvl || 1, S.lvl);
  S.st++;
  S.riv = null;
  save();
  const fin = () => {
    if (S.st > NS) endRun(true, msg);
    else (ui(msg), toTop());
  };
  if (f.b) {
    msg += "<br>The warlord’s treasure is yours.";
    const t = Math.min(4, f.s / BE),
      got = rollChest(t);
    save();
    openChest(t, got, fin);
  } else fin();
}
