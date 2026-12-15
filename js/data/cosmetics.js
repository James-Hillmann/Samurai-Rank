// Extra colours, unlockable cosmetics, preset looks.
ARM.push("#1b6f8a", "#d4af37", "#e8e4d8", "#4d5d73", "#2a2a30");
ACC.push("#8f1d2c", "#2d6a4f", "#f4d35e");
const UL = [
  { k: "mt", v: 1, n: "Mantle", lv: 5 },
  { k: "cr", v: 1, n: "Gold crescent crest", lv: 8 },
  { k: "bs", v: 1, n: "Twin back swords", lv: 11 },
  { k: "fn", v: 1, n: "Gilded finish", lv: 14 },
  { k: "cr", v: 2, n: "Dragon crest", lv: 16 },
  { k: "sun", v: 1, n: "Red sun halo", asc: 1 },
  { k: "au", v: 1, n: "Spirit aura", asc: 3 },
  { k: "fn", v: 2, n: "Obsidian finish", asc: 5 },
];
const ulk = (u) =>
    !u || (u.lv ? Math.max(S ? S.lvl : 1, M.maxLvl || 1) >= u.lv : M.ascMax >= u.asc),
  ulMsg = (l) => {
    const n = UL.filter((u) => u.lv === l).map((u) => u.n);
    return n.length ? " Cosmetic unlocked: " + n.join(", ") + "." : "";
  };
const PRE = [
  { n: "Indigo Ashigaru", a: "#4d5d73", c: "#1c1c24", h: 0, m: 0, x: 0, o: 2 },
  { n: "Crimson Shogun", a: "#a3262a", c: "#d9b24c", h: 2, m: 1, x: 0, o: 2 },
  { n: "Rain Ronin", a: "#2a2a30", c: "#c0462e", h: 3, m: 0, x: 1, o: 1 },
];
