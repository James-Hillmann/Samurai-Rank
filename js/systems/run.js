// End of a run, the Hall of Legacy, and character creation.
// The big start button: a kanji, a call to battle and a small line under it.
const GOQ = [
  ["抜刀", "Draw your blade"],
  ["出陣", "March to battle"],
  ["武士道", "Heed the call of Bushidō"],
  ["剣の道", "Walk the Way of the Sword"],
];
const bigGo = (id, q, sub) =>
  `<div class='gowrap'>${"<i class='petal'></i>".repeat(7)}<button id='${id}' class='bigo'><span class='gk'>${q[0]}</span><span class='gt'>${q[1]}</span><span class='gs'>${sub}</span></button></div>`;
const CREDITS = `<p class='credits'>Credits · Samurai character art: “Samurai Character” by <a href='https://bytebox.itch.io/samurai-character' target='_blank' rel='noopener'>ByteBox</a>. Rival and yokai art: “Free Samurai Pixel Art Sprite Sheets” and “Free Yokai Pixel Art Character Sprites” by <a href='https://craftpix.net/' target='_blank' rel='noopener'>CraftPix.net</a>.</p>`;
function endRun(v, msg, foe) {
  window.scrollTo(0, 0);
  M.maxLvl = Math.max(M.maxLvl || 1, S.lvl);
  const h = Math.round(
    (Math.pow(Math.max(0, S.st - 1), 1.2) * 1.4 + (v ? 60 : 0)) * (1 + 0.25 * S.asc),
  );
  M.honor += h;
  M.best = Math.max(M.best, v ? NS : S.st);
  let ex = "";
  if (v && S.asc === M.ascMax && M.ascMax < 7) {
    M.ascMax++;
    ex = `<p><b>Ascension ${M.ascMax} unlocked.</b>${UL.filter((u) => u.asc === M.ascMax)
      .map((u) => " Cosmetic unlocked: " + u.n + ".")
      .join("")}</p>`;
  }
  const info = `<div class='hero'><div class='kanji'>${v ? "将軍" : "敗"}</div><h1>${v ? "You are Shogun" : "Your run has ended"}</h1></div><div class='card'><p>${msg}</p><p class='mute'>Reached stage ${Math.min(S.st, NS)} · ${S.wins} wins · ${S.losses} defeats</p><p><b>+${h} Honor</b> <span class='mute'>(total ${M.honor})</span></p>${ex}</div>${bigGo("again", v ? ["再戦", "Climb the mountain again"] : ["七転八起", "Fall seven times, rise eight"], v ? "Begin a new run · harder ascensions wait in the Hall" : "Begin a new run")}<div class='gohall'><button class='alt' id='hh'>Return to the Hall</button></div>${CREDITS}`;
  const fig = S.lk ? pl() : "",
    st = Math.min(S.st, NS),
    wins = S.wins;
  const sn = S.name,
    foeN = foe ? foe.n : "a rival",
    fled = foe && foe.fled;
  S = null;
  save();
  if (v || !foe) {
    $("#app").innerHTML = info;
    $("#hh").onclick = () => hall();
    $("#again").onclick = create;
    return;
  }
  $("#app").innerHTML =
    `<div class='death'><div class='dfig'>${fig}<i class='slash'></i></div><div class='dtxt'><div class='kanji'>敗</div><h1>${sn} has fallen</h1><p>${fled ? "You fled the duel. A samurai does not run." : "Slain by a better shogun."}<br><span class='mute'>${fled ? foeN + " stood unbroken." : foeN + " cut you down."}</span>${!fled && bossD(foe) ? `<br><i class='bq'>“${bossD(foe).win}”</i>` : ""}</p><p class='lg'>Try again to become a legend.</p><div class='card'><p class='mute' style='margin:0'>${wins} wins · reached stage ${st} · <b>+${h} Honor</b> (total ${M.honor})</p></div>${bigGo("again", ["七転八起", "Fall seven times, rise eight"], "Rise again · begin a new run")}<div class='gohall'><button class='alt' id='hh'>Return to the Hall</button></div>${CREDITS}</div></div>`;
  $("#hh").onclick = () => hall();
  $("#again").onclick = create;
}
function hall(msg) {
  const a = M.asc;
  $("#app").innerHTML =
    `<div class='hero'><div class='kanji'>侍</div><h1>Samurai Rank</h1><p class='mute'>Climb ${NS} stages and defeat five warlords to become Shogun. You have one life: fall once and the run ends, but your Honor lasts.</p></div>${msg ? `<div class='card'>${msg}</div>` : ""}${bigGo("go", pick(GOQ), M.best ? "Begin a new run · best stage " + M.best : "Begin your first run")}<div class='card'><div class='row'><h2>Hall of Legacy</h2><span>Honor <b>${M.honor}</b></span></div><p class='mute'>Best stage: ${M.best}. Honor permanently strengthens every future run.</p>${LG.map(
      (g) => {
        const r = lg(g.k),
          c = g.k === "life" ? 60 : 5 * (r + 1);
        return `<div class='row' style='padding:6px 0;border-top:1px solid var(--line)'><span>${g.n} <span class='mute'>${r}/${g.m}</span><br><span class='mute'>${g.d}</span></span><button class='lgb' data-k='${g.k}'${r >= g.m || M.honor < c ? " disabled" : ""}>${r >= g.m ? "Max" : c + " Honor"}</button></div>`;
      },
    ).join(
      "",
    )}</div><div class='card'><h2>Ascension</h2><p class='mute'>Beat the final boss to unlock a harder ascension. Higher ascensions earn more Honor.</p><div class='row' style='justify-content:flex-start'>${Array.from({ length: M.ascMax + 1 }, (_, i) => `<button class='alt asb${i === a ? " on" : ""}' data-a='${i}'>${i}</button>`).join("")}</div><ul class='mute'>${
      ASC.slice(0, a)
        .map((t, i) => `<li>A${i + 1}: ${t}</li>`)
        .join("") || "<li>No modifiers</li>"
    }</ul></div>`;
  $$(".lgb").forEach(
    (b) =>
      (b.onclick = () => {
        const g = LG.find((x) => x.k === b.dataset.k),
          c = g.k === "life" ? 60 : 5 * (lg(g.k) + 1);
        if (M.honor >= c && lg(g.k) < g.m) {
          M.honor -= c;
          M.leg[g.k] = lg(g.k) + 1;
          save();
          hall();
        }
      }),
  );
  $$(".asb").forEach(
    (b) =>
      (b.onclick = () => {
        M.asc = +b.dataset.a;
        save();
        hall();
      }),
  );
  $("#go").onclick = create;
}
function create() {
  let g = "Woman",
    c = "ronin",
    lk = Object.assign({ a: ARM[0], c: ACC[0], s: SKIN[0], h: 0, x: 1, m: 0 }, M.lk || {});
  $("#app").innerHTML =
    `<div class='hero'><h1>Create your samurai</h1></div><div id='pv'></div><div class='card'><h2>Name</h2><input id='nm' maxlength='14' placeholder='Your name' style='font:inherit;padding:8px;width:100%;background:transparent;color:var(--ink);border:1px solid var(--line);border-radius:6px'></div><div class='card'><h2>Gender</h2><div class='row' id='gs'><button class='opt on' data-v='Woman'>Woman</button><button class='opt' data-v='Man'>Man</button></div></div><div class='card'><h2>Samurai type</h2><div class='row' id='cs'>${Object.entries(
      CL,
    )
      .map(
        ([k, v], i) =>
          `<button class='opt${i ? "" : " on"}' data-v='${k}'><b>${v.n}</b><br><span class='mute'>${v.d}</span></button>`,
      )
      .join(
        "",
      )}</div></div><div class='card'><h2>Appearance</h2><div id='cu'></div></div><button id='go'>Begin the climb</button>`;
  window.scrollTo(0, 0);
  const cu = () => custUI($("#cu"), lk, null, c, $("#pv")),
    sel = (id, f) =>
      $$(id + " .opt").forEach(
        (b) =>
          (b.onclick = () => {
            $$(id + " .opt").forEach((x) => x.classList.remove("on"));
            b.classList.add("on");
            f(b.dataset.v);
          }),
      );
  lk.h = 0;
  cu();
  sel("#gs", (v) => {
    g = v;
    lk.x = v === "Woman" ? 1 : 0;
    cu();
  });
  sel("#cs", (v) => {
    c = v;
    lk.h = { ronin: 0, bushi: 1, merchant: 3 }[v];
    cu();
  });
  $("#go").onclick = () => {
    const ml = 1;
    M.lk = lk;
    S = {
      name: $("#nm").value.trim() || "Nameless",
      g,
      cls: c,
      lk,
      lvl: 1,
      xp: 0,
      gold: 70 + 100 * lg("start"),
      st: 1,
      w: { id: "s1", s: "w", n: "Bamboo Sword", r: 0, v: 3, ab: [], l: 1, q: 100 },
      a: { id: "s2", s: "a", n: "Cloth Robe", r: 0, d: 1, h: 6, ab: [], l: 1, q: 100 },
      inv: [],
      pk: {},
      pend: 0,
      hp: 0,
      rest: 1,
      lives: ml,
      mlv: ml,
      asc: M.asc,
      wins: 0,
      losses: 0,
      dj: [0, 0, 0, 0, 0],
      tl: 0,
      ts: Date.now(),
      riv: null,
    };
    const ns = S;
    S = null;
    tab = "q";
    lpPick(ns);
  };
}
