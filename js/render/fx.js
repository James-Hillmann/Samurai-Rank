// Battle effects: slashes, damage numbers, flashes, screen shake.
// Effects
const fxSlash = (host, col, ang, big) => {
  if (RED) return;
  const s = document.createElement("i");
  s.className = "slashfx";
  s.style.cssText = `--a:${ang}deg;--c:${col};${big ? "height:10px;width:150%;left:-25%" : ""}`;
  host.appendChild(s);
  setTimeout(() => s.remove(), 500);
};
const fxNum = (host, t, col, big) => {
  const p = document.createElement("span");
  p.className = "pop2";
  p.style.color = col;
  if (big) p.style.fontSize = "34px";
  p.textContent = t;
  host.appendChild(p);
  setTimeout(() => p.remove(), 900);
};
const fxFlash = (host, col) => {
  if (RED) return;
  const f = document.createElement("i");
  f.className = "flash2";
  f.style.background = col;
  host.appendChild(f);
  setTimeout(() => f.remove(), 500);
};
const fxShake = (el) => {
  if (RED) return;
  el.classList.remove("quake");
  void el.offsetWidth;
  el.classList.add("quake");
};

