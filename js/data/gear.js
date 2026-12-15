// Names, classes, rarities, weapon and armour names, weapon abilities, chest tiers.
const GN = ["Kenji", "Haru", "Raiden", "Goro", "Tomoe", "Ayame", "Shiro", "Masa"],
  FN = ["Takeda", "Oda", "Mori", "Sanada", "Date", "Hattori", "Kuroda", "Ishida"];
const CL = {
  ronin: {
    n: "Ronin",
    d: "+20% attack, +1 attack per level, +5% critical chance",
    atk: 1.2,
    hp: 1,
    def: 1,
    gold: 1,
    crit: 0.05,
    pa: 1,
    ph: 0,
  },
  bushi: {
    n: "Bushi",
    d: "+30% health, +20% defense, +8% attack, +4 health per level",
    atk: 1.08,
    hp: 1.3,
    def: 1.2,
    gold: 1,
    crit: 0,
    pa: 0,
    ph: 4,
  },
  merchant: {
    n: "Merchant",
    d: "+50% gold (+2% per level), +25% dojo income, +15% health, +12% attack, +10% defense",
    atk: 1.12,
    hp: 1.15,
    def: 1.1,
    gold: 1.5,
    crit: 0,
    pa: 0,
    ph: 0,
    idle: 1.25,
    gpl: 0.02,
  },
};
const RN = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"],
  RC = ["#8d97a6", "#3fae68", "#3b8fe0", "#a24bd6", "#e8891c", "#e0405f"],
  RMU = [0.5, 0.8, 1.2, 1.8, 2.7, 4],
  SELLB = [6, 15, 40, 110, 300, 800];
const WN = [
  ["Bamboo Sword", "Rusty Katana", "Iron Tanto", "Hunter’s Blade", "Dull Wakizashi"],
  ["Steel Katana", "Fine Wakizashi", "Ashigaru Blade", "Temple Sword", "Hunter’s Odachi"],
  ["Folded-Steel Katana", "Mountain Cleaver", "Crane Blade", "Storm Tachi", "Heron Odachi"],
  ["Thunder Katana", "Oni Slayer", "Frostfang Blade", "Shadow Wakizashi", "Heron Tachi"],
  ["Kusanagi", "Dragon-Tooth Katana", "Phoenix Blade", "Muramasa’s Echo", "Moonlit Tachi"],
  ["Masamune", "Amaterasu’s Edge", "Void Katana", "Celestial Tachi", "Kitsune Fang"],
];
const AN = [
  ["Straw Cloak", "Cloth Robe", "Hemp Vest", "Padded Jacket", "Wanderer’s Garb"],
  ["Leather Do", "Hide Vest", "Ashigaru Armour", "Cotton Haori", "Bamboo Plate"],
  ["Lamellar Armour", "Iron Do", "Temple Guard Plate", "Sentinel Harness", "Mountain Mail"],
  ["Samurai Do", "Oni Plate", "Crane Armour", "Thunder Lamellar", "Shadow Garb"],
  ["Dragon Plate", "Phoenix Armour", "Moonlit Do", "Daimyo’s Harness", "Jade Lamellar"],
  ["Shogun Plate", "Celestial Armour", "Amaterasu Do", "Void Harness", "Kitsune Garb"],
];
const POOL = [...WN, ...AN].flatMap((a, i) => a.map((n) => ({ n, r: i % 6 })));
const AB = {
  crit: ["Critical chance", (r) => 0.04 + 0.03 * r],
  leech: ["Lifesteal", (r) => 0.02 + 0.02 * r],
  pierce: ["Armour piercing", (r) => 0.05 * r],
};
const CH = [
  { n: "Bronze chest", p: 70, w: [60, 28, 9, 3, 0, 0], u: 1 },
  { n: "Silver chest", p: 240, w: [30, 38, 22, 9, 1, 0], u: 1 },
  { n: "Gold chest", p: 800, w: [10, 25, 35, 22, 7, 1], u: 6 },
  { n: "Jade chest", p: 3200, w: [0, 10, 30, 35, 20, 5], u: 15 },
  { n: "Dragon chest", p: 12000, w: [0, 0, 15, 35, 35, 15], u: 24 },
];
const CC = ["#b87333", "#b8c0cc", "#e0b84a", "#3fb58a", "#c0392b"],
  CD = ["#7a4a22", "#7d8794", "#a8842a", "#26785a", "#7a1f1f"];
