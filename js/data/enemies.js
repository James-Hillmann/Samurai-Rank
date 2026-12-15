// Enemy weaknesses and strengths, boss names.
const TW = {
  wound: ["Wounded", "25% less health"],
  clumsy: ["Clumsy", "misses 20% of strikes"],
  bare: ["Unarmoured", "30% less defense"],
  rusty: ["Rusty blade", "20% less attack"],
};
const TS = {
  plate: ["Plate armour", "40% more defense"],
  fury: ["Fury", "25% more attack"],
  counter: ["Counter-strike", "25% chance to hit back"],
  regen: ["Regeneration", "heals 3% health per turn"],
  duelist: ["Duelist", "20% critical hits"],
  standfast: ["Stand fast", "survives one fatal blow"],
};
const BOSS = [
  "Tomoe the Bandit Queen",
  "Kuro the Iron Monk",
  "Oda the Warlord",
  "Akechi the Shadow",
  "Shogun Ashikaga",
];
// Boss characters: a fixed look, a title and lines of dialogue.
// In "intro", lines starting with "@" are spoken by the player.
const BOSSD = [
  {
    ti: "Queen of the Mountain Pass",
    lk: { a: "#7a4fa0", c: "#f4d35e", s: "#d9a679", h: 3, m: 0, x: 1, o: 1, mt: 1 },
    intro: [
      "This pass belongs to me. Every traveller pays the toll, in coin or in blood.",
      "@I carry no coin for bandits.",
      "Then you will pay the other way.",
    ],
    rage: "You fight like a real warrior. Good. I was getting bored.",
    lose: "Hah... take the pass, then. The road ahead is crueller than I am.",
    win: "Another toll paid.",
  },
  {
    ti: "Abbot of the Iron Temple",
    lk: { a: "#4a4a52", c: "#b87333", s: "#8d5a3b", h: 1, m: 1, x: 0, o: 0, fn: 2, au: 1 },
    intro: [
      "I have broken a hundred blades on this staff. Turn back, child.",
      "@Then mine will be the hundred and first.",
      "Pride is the heaviest armour. Let us see you carry it.",
    ],
    rage: "The iron in me wakes!",
    lose: "Your blade is sharper than my faith. Go with the gods.",
    win: "Pray for a wiser next life.",
  },
  {
    ti: "Demon King of the Sixth Heaven",
    lk: { a: "#a3262a", c: "#d9b24c", s: "#f1d2b3", h: 2, m: 1, x: 0, o: 2, cr: 1, bs: 1, mt: 1 },
    intro: [
      "Kneel, and I may let you carry my banner.",
      "@I kneel to no warlord.",
      "Then you will lie down instead.",
    ],
    rage: "Enough games. Burn it all!",
    lose: "So this is how the flame goes out.",
    win: "Hang this one's helmet with the others.",
  },
  {
    ti: "The Traitor's Shadow",
    lk: { a: "#2a2a30", c: "#8f1d2c", s: "#f1d2b3", h: 0, m: 1, x: 0, o: 2, au: 1 },
    intro: [
      "You never heard me coming. No one ever does.",
      "@I hear you now.",
      "Then listen closely. It is the last thing you will hear.",
    ],
    rage: "The shadows close in!",
    lose: "The shadow fades with the dawn.",
    win: "Betrayal is quick. So was your end.",
  },
  {
    ti: "Shogun of the Realm",
    lk: { a: "#e8e4d8", c: "#d9b24c", s: "#f1d2b3", h: 2, m: 1, x: 0, o: 2, cr: 2, sun: 1, fn: 1, mt: 1, bs: 1 },
    intro: [
      "So the little ronin has climbed my mountain.",
      "@I came for your seat, Shogun.",
      "Many came. Their bones hold up my castle walls.",
      "Draw, and let us end this.",
    ],
    rage: "You dare wound the Shogun? Feel the might of the realm!",
    lose: "The realm is yours. Rule it better than I did.",
    win: "The throne remains mine.",
  },
];
