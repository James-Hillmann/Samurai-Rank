// XP gain, road events, ambushes, and rolling what waits at each stage.
// ---- Ambushes and road events (added) ----
const evG = () => Math.round((11 + 5.7 * S.st) * goldMult()),
  evX = () => Math.round((12 + 7 * S.st) * (1 + 0.2 * pk("scholar")) * (1 + abS("wis")));
function addXP(x) {
  S.xp += x;
  let m = ` You gain ${fmt(x)} XP.`,
    up = 0;
  while (S.lvl < 30 && S.xp >= need()) {
    S.xp -= need();
    S.lvl++;
    S.pend++;
    up = 1;
    m += `<br><b>Level ${S.lvl}.</b> You are now ${rk()}. You earned a boon.${ulMsg(S.lvl)}`;
  }
  if (up) S.hp = stats().hp;
  M.maxLvl = Math.max(M.maxLvl || 1, S.lvl);
  return m;
}
const hl = (h) => (h > 0 ? ` You recover ${h} health.` : " You were already at full health.");
const evHeal = (p) => {
    const m = stats().hp,
      b = S.hp;
    S.hp = Math.min(m, S.hp + Math.ceil(m * p));
    return S.hp - b;
  },
  evHurt = (p) => {
    const b = S.hp;
    S.hp = Math.max(1, S.hp - Math.ceil(stats().hp * p));
    return b - S.hp;
  };
const EV = {
  monk: {
    k: "僧",
    t: "A wandering monk",
    d: "A komusō, his face hidden under a woven basket hat, plays his shakuhachi flute by the road and holds out a begging bowl.",
    o: [
      [
        "Give alms",
        () => Math.ceil(evG() / 2),
        () => {
          const h = evHeal(1);
          return (
            `You drop coins in the monk's bowl. The song settles over you like warm rain, and your spirit eases.` +
            hl(h)
          );
        },
      ],
      ["Walk past", 0, () => "The flute follows you down the road, then fades."],
    ],
  },
  onsen: {
    k: "湯",
    t: "A hidden hot spring",
    d: "Steam curls up from an onsen tucked among mountain rocks. Snow monkeys watch you from the far side.",
    o: [
      ["Bathe", 0, () => `You soak in the steaming water.` + hl(evHeal(0.4))],
      [
        "Train on the trail",
        0,
        () => "You run the mountain path instead of resting." + addXP(evX()),
      ],
    ],
  },
  dice: {
    k: "賽",
    t: "Chō or han",
    d: 'In a smoky roadside hut, gamblers shake two dice under a bamboo cup. "Even or odd, samurai? Double or nothing."',
    o: [
      ["Bet on chō (even)", () => evG(), (g) => chohan(0, g)],
      ["Bet on han (odd)", () => evG(), (g) => chohan(1, g)],
      ["Leave the table", 0, () => "You leave them to their dice."],
    ],
  },
  field: {
    k: "戦",
    t: "An old battlefield",
    d: "Torn banners and rusted armour lie in the tall grass where two clans once clashed.",
    o: [
      [
        "Search the fallen",
        0,
        () => {
          if (Math.random() < 0.55) {
            const r = Math.min(4, rnd(0, 1) + Math.floor(S.st / 12)),
              it = gen(r, pick(["w", "a"]), S.lvl);
            S.inv.push(it);
            return `Under a broken shield you find <b style='color:${RC[it.r]}'>${it.n}</b>. It is in your Gear.`;
          }
          return `A looter leaps from the grass. You drive him off but lose ${evHurt(0.15)} health.`;
        },
      ],
      [
        "Bow and pay respects",
        0,
        () => "You bow to the fallen and walk on with a clear mind." + addXP(evX()),
      ],
    ],
  },
  smith: {
    k: "鍛",
    t: "The village swordsmith",
    d: "An old smith at a glowing forge offers to polish and sharpen your blade.",
    o: [
      [
        "Have it sharpened",
        () => evG(),
        () => {
          const b = S.w.v;
          S.w.v = Math.round(S.w.v * 1.1) + 1;
          return `Your ${S.w.n} gleams. Its attack rises from ${b} to ${S.w.v}.`;
        },
      ],
      ["Decline", 0, () => "You thank him and keep walking."],
    ],
  },
  kitsune: {
    k: "狐",
    t: "The white fox",
    d: "At a mossy Inari shrine, a white fox sits between the stone guardians and stares at you. Locals say it rewards the generous.",
    o: [
      [
        "Leave an offering",
        () => Math.ceil(evG() / 2),
        (g) => {
          if (Math.random() < 0.6) {
            const w = g * 3;
            S.gold += w;
            return `The fox bows its head. Later you find ${fmt(w)} gold in your pack that was not there before.`;
          }
          return "The fox snatches the offering and vanishes into the cedars.";
        },
      ],
      ["Bow and leave", 0, () => "The fox watches you go."],
    ],
  },
  tea: {
    k: "茶",
    t: "A tea house on the Tōkaidō",
    d: "The tea master invites you to kneel for a quiet ceremony while rain taps the paper screens.",
    o: [
      [
        "Share tea",
        () => Math.ceil(evG() / 4),
        () => `The bitter matcha steadies you.` + hl(evHeal(0.25)) + addXP(Math.round(evX() / 2)),
      ],
      [
        "Listen to rumours",
        0,
        () => "Travellers whisper about the warlords ahead. You learn their habits." + addXP(evX()),
      ],
    ],
  },
  ronin: {
    k: "浪",
    t: "A hungry ronin",
    d: 'A thin masterless samurai blocks the bridge. "Pay the toll, or draw your sword."',
    o: [
      ["Pay him", () => Math.ceil(evG() / 2), () => "He bows low and lets you pass."],
      [
        "Draw your sword",
        0,
        () => {
          if (Math.random() < 0.7) {
            const g = evG();
            S.gold += g;
            return `A short, sharp duel. He yields and hands over his purse of ${fmt(g)} gold, but you lose ${evHurt(0.1)} health.`;
          }
          return `He is faster than he looks. You win the bridge but lose ${evHurt(0.25)} health.`;
        },
      ],
    ],
  },
};
function chohan(odd, g) {
  const a = rnd(1, 6),
    b = rnd(1, 6),
    win = (a + b) % 2 === odd;
  if (win) S.gold += g * 2;
  return `The cup lifts: ${a} and ${b}, ${(a + b) % 2 ? "han" : "chō"}. ${win ? "You win " + fmt(g * 2) + " gold." : "You lose your bet."}`;
}
// Rolls what waits at a new stage: a boss, an ambush, or rivals to choose from (sometimes with an event first).
function newRiv() {
  if (S.st % BE === 0) return [mk(S.st, 1, 1)];
  const r = Math.random();
  if (S.st > 1 && r < 0.2) {
    const f = mk(S.st, 0, pick([1, 1, 1.15]));
    f.amb = 1;
    f.rm *= 1.5;
    f.tag = "Ambush";
    return [f];
  }
  if (S.st > 1 && r < 0.32) S.ev = pick(Object.keys(EV));
  return [0.9, 1, 1.15].map((v) => mk(S.st, 0, v));
}
const AMB = [
  "Bandits burst out of the bamboo!",
  "Arrows hiss from the tree line, and a rider charges!",
  "A blade flashes from the shadows of a shrine gate!",
  "Someone leaps from the rooftops above the road!",
];
function evCard() {
  const E = EV[S.ev];
  if (!E) {
    S.ev = 0;
    return "";
  }
  return `<div class='card evc'><div class='evk'>${E.k}</div><h2>${E.t}</h2><p>${E.d}</p><div class='evo'>${E.o
    .map((o, i) => {
      const c = typeof o[1] === "function" ? o[1]() : 0;
      return `<button class='${i ? "alt " : ""}evb' data-i='${i}'${c > S.gold ? " disabled" : ""}>${o[0]}${c ? " · " + fmt(c) + " gold" : ""}</button>`;
    })
    .join("")}</div></div>`;
}
function evPick(i) {
  const E = EV[S.ev];
  if (!E) return;
  const o = E.o[i],
    c = typeof o[1] === "function" ? o[1]() : 0;
  if (c > S.gold) return;
  S.gold -= c;
  S.ev = 0;
  const m = o[2](c);
  save();
  ui(`<b>${E.t}.</b> ` + m);
  toTop();
}

