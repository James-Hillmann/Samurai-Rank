// Once-a-second income tick and startup.
setInterval(() => {
  if (!S || (busy && false)) return;
  const n = Date.now(),
    dt = Math.min((n - S.ts) / 1000, 7200);
  S.ts = n;
  if (dt > 0) {
    S.gold += gps() * dt;
    upd();
  }
  if (++tk % 5 === 0) save();
}, 1000);
preload().then(() => {
  if (S && S.inf) {
    const fn = S.inf;
    S.losses++;
    endRun(false, "", { n: fn, fled: 1 });
  } else if (S) {
    const dt = Math.min((Date.now() - S.ts) / 1000, 7200),
      g = gps() * dt;
    if (dt > 60 && g >= 1) {
      S.gold += g;
      away = `While you were away, your dojo earned ${fmt(g)} gold.`;
    }
    S.ts = Date.now();
    ui(away);
  } else hall();
  $("#app").dataset.ok = 1;
});
