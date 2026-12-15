// The character art ships packed in assets/samurai.pak instead of as loose pictures.
// unpackArt() reads the pack once, keeps an in-memory copy of each picture in ARTPAK
// (keyed by its original path, such as "assets/fighters/kit/idle.png") and points
// PAINT's picture paths at those copies.
const ARTPAK = {};
// tools/pack_art.py makes the pack and can unpack it for editing.
function unpackArt() {
  const P = window.PAINT && PAINT.all;
  if (!P || !window.fetch || !window.URL || !URL.createObjectURL) return Promise.resolve();
  return fetch("assets/samurai.pak")
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("no pack"))))
    .then((buf) => {
      const u = new Uint8Array(buf),
        hl = new DataView(buf).getUint32(6),
        hd = JSON.parse(new TextDecoder().decode(u.subarray(10, 10 + hl))),
        base = 10 + hl,
        url = {};
      for (const [k, [o, n]] of Object.entries(hd.files)) {
        const b = new Uint8Array(n);
        for (let i = 0; i < n; i++) b[i] = u[base + o + i] ^ (((o + i) * 131 + 7) & 255) ^ 0x5a;
        url[k] = URL.createObjectURL(new Blob([b], { type: /\.png$/.test(k) ? "image/png" : "image/webp" }));
        ARTPAK[k] = url[k];
      }
      for (const a of Object.keys(P)) {
        const A = P[a];
        if (!A || typeof A !== "object") continue;
        if (url[A.src]) A.src = url[A.src];
        if (url[A.g]) A.g = url[A.g];
      }
    })
    .catch(() => {});
}
