// Boss dialogue: speech boxes over the battle scene.
// talk(f, lines) shows each line in turn. A tap moves on, and each line also moves on by itself.
// A line starting with "@" is spoken by the player.
function talk(f, lines) {
  return new Promise((done) => {
    const st = $("#stage");
    if (!st || !lines || !lines.length) return done();
    const box = document.createElement("div");
    st.appendChild(box);
    let i = 0,
      tm = 0;
    const next = () => {
      clearTimeout(tm);
      if (i >= lines.length) {
        box.remove();
        st.onclick = null;
        return done();
      }
      const l = lines[i++],
        me = l[0] === "@",
        t = me ? l.slice(1) : l;
      box.className = "talk " + (me ? "me" : "foe");
      box.innerHTML = `<b>${me ? S.name : f.n}</b><p>${t}</p><span class='tap'>Tap to continue</span>`;
      tm = setTimeout(next, RED ? 1500 : (1600 + 45 * t.length) / Math.max(1, (spd || 1) * 0.75));
    };
    st.onclick = next;
    next();
  });
}
// The boss's lines, or null for a normal rival.
const bossD = (f) => (f && f.b && f.bi != null ? BOSSD[f.bi] : null);
