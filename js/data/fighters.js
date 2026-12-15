// Rival fighters drawn from the CraftPix pixel-art packs (frames live in assets/samurai.pak).
// a = frames in each animation strip; every frame is 128 x 128 pixels.
// nm = names for yokai (samurai rivals keep the usual random names); hu = may be recoloured.
const FTR = {
  sam: { n: "Ashigaru", hu: 1, a: { idle: 6, attack1: 4, attack2: 5, attack3: 4, block: 2, hurt: 3, dead: 6 } },
  arc: { n: "Archer", hu: 1, a: { idle: 9, attack1: 5, attack2: 5, attack3: 6, hurt: 3, dead: 5 } },
  cmd: { n: "Banner captain", hu: 1, a: { idle: 5, attack1: 4, attack2: 5, attack3: 4, block: 2, hurt: 2, dead: 6 } },
  kar: {
    n: "Karasu tengu",
    nm: ["Kurohane", "Kagetsume", "Sobo", "Ukiha", "Yamigarasu"],
    a: { idle: 6, attack1: 6, attack2: 4, attack3: 3, hurt: 3, dead: 6 },
  },
  yam: {
    n: "Yamabushi tengu",
    nm: ["Tarobo", "Hakuun", "Kongobo", "Akahana", "Sojobo's disciple"],
    a: { idle: 6, attack1: 3, attack2: 6, attack3: 4, hurt: 3, dead: 6 },
  },
  kit: {
    n: "Kitsune",
    nm: ["Kuzunoha", "Tamamo", "Byakko", "Akogi", "Kohaku"],
    a: { idle: 8, attack1: 10, attack2: 10, attack3: 7, hurt: 2, dead: 10 },
  },
};
// Who you meet on each stretch of the climb (stages 1-7, 8-14, 15-21, 22-28, 29-35).
const FBAND = [
  ["sam", "sam", "arc"],
  ["sam", "arc", "cmd"],
  ["cmd", "arc", "kar"],
  ["kar", "yam", "cmd"],
  ["yam", "kit", "kar"],
];
// Hue turns for recoloured samurai rivals, so the same fighter comes in different armour.
const FHUE = [0, 0, 35, 150, 200, 280, 320];
