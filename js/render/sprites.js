// Pixel-art rivals (FTR in js/data/fighters.js). sprite(fid, tint, hue) returns HTML for one,
// playing its idle loop; playAnim(el, "attack2" / "hurt" / "dead" / ...) works on it too.
const sprSrc = (fid, a) => ARTPAK["assets/fighters/" + fid + "/" + a + ".png"] || "assets/fighters/" + fid + "/" + a + ".png";
const sprite = (fid, tint, hue) => {
  const F = FTR[fid];
  if (!F) return `<div class='sam'></div>`;
  const h = hue ? `filter:hue-rotate(${hue}deg);` : "";
  return `<div class='sam spr${tint ? " " + tint : ""}' data-fid='${fid}' data-a='idle' data-f='0' data-t='0'><i style="${h}background-image:url(${sprSrc(fid, "idle")});background-size:${F.a.idle * 100}% 100%"></i></div>`;
};
// Frames step every tick (12 a second) for actions and every second tick when idle.
// An action plays once and goes back to idle; "dead" stays on its last frame.
function drawSpr(e, adv) {
  const F = FTR[e.dataset.fid];
  if (!F) return;
  let a = e.dataset.a,
    n = F.a[a],
    f = +e.dataset.f;
  if (!n) {
    a = e.dataset.a = "idle";
    n = F.a.idle;
  }
  if (adv) {
    const t = (+e.dataset.t || 0) + 1;
    e.dataset.t = t;
    if (a === "idle" && t % 2 && f >= 0) return;
    f++;
    if (f >= n) {
      if (a === "dead") f = n - 1;
      else if (a === "idle") f = 0;
      else {
        a = e.dataset.a = "idle";
        n = F.a.idle;
        f = 0;
      }
    }
    e.dataset.f = f;
  }
  f = Math.max(0, f);
  const i = e.querySelector("i"),
    src = sprSrc(e.dataset.fid, a);
  if (!i) return;
  if (i.dataset.s !== src) {
    i.dataset.s = src;
    i.style.backgroundImage = `url(${src})`;
    i.style.backgroundSize = `${n * 100}% 100%`;
  }
  i.style.backgroundPosition = `${n > 1 ? (f / (n - 1)) * 100 : 0}% 0`;
}
setInterval(() => {
  document.querySelectorAll(".spr").forEach((e) => {
    try {
      drawSpr(e, 1);
    } catch (x) {}
  });
}, 1000 / 12);
// The rival's figure: a pixel fighter if it has one, otherwise a painted samurai.
const foeFig = (f, bust, at) =>
  f.fid && FTR[f.fid]
    ? sprite(f.fid, f.b ? "boss" : "foe", f.hu)
    : samurai(f.lk, f.cls, fr(f), bust, at, f.b ? "boss" : "foe");
