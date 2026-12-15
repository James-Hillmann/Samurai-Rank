// Ranks, dojo students, ascension handicaps, Hall of Legacy upgrades.
const RK = [
  "Ashigaru",
  "Samurai",
  "Hatamoto",
  "Gokenin",
  "Taisho",
  "Karo",
  "Daimyo",
  "Bannerman",
  "Warlord",
  "Shogun",
];
const DB = [
    ["Training Dummy", 15, 0.07],
    ["Apprentice", 100, 0.5],
    ["Sensei", 700, 3.6],
    ["Shrine Keeper", 5200, 24],
    ["Grandmaster", 40000, 180],
  ],
  MS = [10, 25, 50, 100],
  dmul = (n) => Math.pow(2, MS.filter((m) => n >= m).length);
const ASC = [
  "Enemies have 12% more health",
  "Enemies have 8% more attack",
  "Enemies have one fewer weakness",
  "Rest heals 20% instead of 30%",
  "Enemies hit 10% harder",
  "Chests cost 25% more",
  "Bosses gain an extra strength and 25% more health",
];
const LG = [
  { k: "dmg", n: "Bushido Spirit", d: "+5% damage per rank", m: 10 },
  { k: "hp", n: "Iron Constitution", d: "+5% health per rank", m: 10 },
  { k: "gold", n: "Golden Legacy", d: "+10% gold per rank", m: 10 },
  { k: "idle", n: "Dojo Heritage", d: "+10% dojo income per rank", m: 10 },
  { k: "start", n: "Wealthy Start", d: "+100 starting gold per rank", m: 5 },
];
