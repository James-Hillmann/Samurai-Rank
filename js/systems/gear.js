// Helmets and charms, gear abilities, item generation and item cards.
// ---- Helmets and charms, the forge, reforging, scouts and bribes, the temple and the travelling merchant (added) ----
const SN = { w: "Weapon", a: "Armour", k: "Helmet", o: "Charm" },
  SLOTS = ["w", "a", "k", "o"];
const KN = [
  ["Straw Jingasa", "Cloth Hachimaki", "Wicker Hat", "Bamboo Cap", "Leather Headband"],
  ["Iron Jingasa", "Ashigaru Helm", "Padded Hood", "Lacquered Cap", "Riveted Helm"],
  ["Steel Kabuto", "Crested Helm", "Mountain Helm", "Temple Guard Helm", "Heron Kabuto"],
  ["Oni Mask Helm", "Thunder Kabuto", "Crane Crest", "Shadow Hood", "Frost Kabuto"],
  ["Dragon Kabuto", "Phoenix Crest", "Moonlit Helm", "Daimyo’s Kabuto", "Jade Mempo"],
  ["Shogun’s Kabuto", "Celestial Crest", "Amaterasu Helm", "Void Mempo", "Kitsune Mask"],
];
const ON = [
  ["Paper Omamori", "Wooden Bead", "River Stone", "Cord Knot", "Rice Charm"],
  ["Silk Omamori", "Fox Bell", "Pine Token", "Prayer Beads", "Copper Coin"],
  ["Shrine Omamori", "Crane Talisman", "Jade Bead", "Lucky Daruma", "Wind Bell"],
  ["Oni Ward", "Thunder Seal", "Moon Rabbit Charm", "Koi Talisman", "Tengu Feather"],
  ["Dragon Pearl", "Phoenix Feather", "Inari’s Key", "Golden Maneki", "Mirror Shard"],
  ["Magatama of Dawn", "Celestial Seal", "Amaterasu’s Tear", "Void Pearl", "Nine-Tail Charm"],
];
POOL.push(...[...KN, ...ON].flatMap((a, i) => a.map((n) => ({ n, r: i % 6 }))));
AB.dodge = ["Evasion", (r) => 0.015 + 0.01 * r];
AB.gold = ["Gold find", (r) => 0.05 + 0.05 * r];
AB.wis = ["Wisdom", (r) => 0.05 + 0.05 * r];
AB.mend = ["Mending", (r) => 0.02 + 0.015 * r];
const ABP = {
  w: ["crit", "leech", "pierce"],
  a: [],
  k: ["crit", "dodge", "mend"],
  o: ["gold", "wis", "crit", "leech", "dodge", "mend", "pierce"],
};
const abN = (s, r) =>
  s === "o" ? 1 + (r >= 2) + (r >= 4) : s === "a" ? 0 : r >= 4 ? 2 : r >= 2 ? 1 : 0;
const eqI = () => (S ? SLOTS.map((s) => S[s]).filter(Boolean) : []);
const fst = (it, k) => {
  const v = it[k] || 0,
    f = it.f || 0;
  return v ? Math.max(Math.round(v * (1 + 0.1 * f)), v + f) : 0;
};
// helmets and charms give half the weapon value for crit, lifesteal and piercing; charms scale with their roll and forge level
function abV(it, k) {
  const half = it.s !== "w" && ABP.w.includes(k) ? 0.5 : 1;
  return AB[k][1](it.r) * half * (it.s === "o" ? (it.q / 100) * (1 + 0.1 * (it.f || 0)) : 1);
}
function abS(k) {
  return eqI().reduce((t, it) => t + ((it.ab || []).includes(k) ? abV(it, k) : 0), 0);
}
const gs = (k) => eqI().reduce((t, it) => t + fst(it, k), 0);
function gen(r, s, L) {
  if (s === "w" || s === "a") return gen0(r, s, L);
  const roll = 0.8 + Math.random() * 0.45,
    it = { id: Date.now() + "-" + rnd(0, 1e6), s, r, l: L, q: Math.round(roll * 100) };
  if (s === "k") {
    it.n = pick(KN[r]);
    it.d = Math.max(1, Math.round(RMU[r] * (1 + 0.5 * L) * roll));
    it.h = Math.round(RMU[r] * (5 + 2 * L) * (0.8 + Math.random() * 0.45));
  } else it.n = pick(ON[r]);
  it.ab = [...ABP[s]].sort(() => Math.random() - 0.5).slice(0, abN(s, r));
  return it;
}
const chSlot = (k) => (k === 0 ? pick(["w", "a"]) : k === 1 ? pick(["k", "o"]) : pick(SLOTS));
const reelTxt = (it) =>
  it.s === "w"
    ? "+" + it.v + " atk"
    : it.s === "o"
      ? (it.ab || []).map((k) => AB[k][0] + " " + Math.round(abV(it, k) * 100) + "%").join("<br>")
      : "+" + it.d + " def, +" + it.h + " hp";
function itHTML(it, cmp) {
  const cur = S[it.s],
    c = (k, lab) => {
      const a = fst(it, k),
        b = cur ? fst(cur, k) : 0;
      return `${lab} <b>${a}</b>${cmp ? " (" + dv(a, b) + ")" : ""}`;
    };
  const t =
      it.s === "w"
        ? c("v", "Attack")
        : it.s === "o"
          ? ""
          : c("d", "Defense") + " · " + c("h", "Health"),
    ab = abTxt(it);
  return `<b style='color:${RC[it.r]}'>${it.n}${it.f ? " +" + it.f : ""}</b> <span class='mute'>${SN[it.s]} · ${RN[it.r]} · roll ${it.q}% · lvl ${it.l}</span>${t ? "<br>" + t : ""}${ab ? "<br>" + ab : ""}${cmp && !cur ? '<br><span class="up">Fills an empty slot</span>' : ""}`;
}
const ipw = (it) =>
  fst(it, "v") * 3 +
  fst(it, "d") * 3 +
  fst(it, "h") / 2 +
  (it.ab || []).length * 20 +
  (it.f || 0) * 5;
