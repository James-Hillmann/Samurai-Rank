// Tiny helpers: DOM lookup, random, number formatting, base colour palettes.
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
  pick = (a) => a[rnd(0, a.length - 1)],
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  // Jump to the top of the page when a new screen opens (not when a screen only refreshes).
  toTop = () => window.scrollTo(0, 0);
const fmt = (n) => {
    n = Math.floor(n);
    return n >= 1e6
      ? (n / 1e6).toFixed(1) + "M"
      : n >= 1e4
        ? (n / 1e3).toFixed(1) + "k"
        : String(n);
  },
  f1 = (n) => (n >= 100 ? fmt(n) : n.toFixed(1));
const RED = (() => {
    try {
      return matchMedia("(prefers-reduced-motion:reduce)").matches;
    } catch (e) {
      return false;
    }
  })(),
  NS = 35,
  BE = 7,
  LATE = 0.004;
const ARM = ["#a3262a", "#2e4a8a", "#2f6b4f", "#4a4a52", "#7a4fa0", "#c27a2c"],
  ACC = ["#d9b24c", "#e8e4d8", "#1c1c24", "#c0462e", "#5fb3b3", "#b87333"],
  SKIN = ["#f1d2b3", "#d9a679", "#8d5a3b"];
const look = () => ({
  a: pick(ARM),
  c: pick(ACC),
  s: pick(SKIN),
  h: rnd(0, 3),
  x: rnd(0, 1),
  m: rnd(0, 1),
});
let gid = 0;
