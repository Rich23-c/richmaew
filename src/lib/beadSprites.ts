/**
 * Pre-rendered Perler-Bead Pixel Art Gimmick Sprites (100% Solid Opaque Beads)
 * Each sprite is defined as a tiny 7x7 bead-grid matrix using semantic color slots:
 *   '.' = empty, 'A' = accent, 'B' = secondaryAccent, 'C' = bead[0], 'D' = bead[1],
 *   'W' = pearl white, 'G' = gold, 'K' = charcoal, 'R' = crimson, 'E' = emerald
 *
 * Pre-baked once per theme change onto offscreen canvases (zero per-frame gradient allocations!)
 * and released cleanly on unmount/switch.
 */

const SPRITE_GRIDS: Record<string, string[]> = {
  balloon: [
    "..AAA..",
    ".AWAWA.",
    ".AAAAA.",
    ".AAAAA.",
    "..AAA..",
    "...K...",
    "...K...",
  ],
  star: [
    "...G...",
    "...G...",
    "GGGGGGG",
    ".GGWGG.",
    "..GGG..",
    ".GG.GG.",
    "G.....G",
  ],
  gift: [
    ".W...W.",
    "..WWW..",
    "AAAWAAA",
    "WWWWWWW",
    "AAAWAAA",
    "AAAWAAA",
    "AAAWAAA",
  ],
  orchid: [
    "..ABA..",
    ".A.A.A.",
    "AAWGWAA",
    ".AAAAA.",
    "..ABA..",
    "...E...",
    "...E...",
  ],
  book: [
    ".AAAAA.",
    ".AWWWA.",
    ".AWWWA.",
    ".AAAAA.",
    ".AWWWA.",
    ".AAAAA.",
    ".......",
  ],
  pencil: [
    ".....RR",
    "....GGR",
    "...GGG.",
    "..GGG..",
    ".GGW...",
    "KWW....",
    "K......",
  ],
  candle: [
    "...G...",
    "..GWG..",
    "...G...",
    "..WWW..",
    "..WAA..",
    "..WWW..",
    "..WWW..",
  ],
  lotus: [
    "...W...",
    "..WAW..",
    ".WAAAW.",
    "WAAAAAW",
    ".WAAAW.",
    "..EEE..",
    ".EEEEE.",
  ],
  waterdrop: [
    "...A...",
    "..AAA..",
    ".AWAAA.",
    ".AWAAA.",
    "AAAAAAA",
    ".AAAAA.",
    "..AAA..",
  ],
  waterbowl: [
    "..A.A..",
    ".A.W.A.",
    "WWWWWWW",
    "GGGGGGG",
    ".GWGWG.",
    "..GGG..",
    ".......",
  ],
  jasmine: [
    "...W...",
    ".W.W.W.",
    "..WGW..",
    ".W.W.W.",
    "...W...",
    "..EEE..",
    "...E...",
  ],
  rice: [
    "....GG.",
    "...GG..",
    "..GG...",
    ".GGE...",
    ".GE....",
    "EE.....",
    "E......",
  ],
  leaf: [
    "....EE.",
    "...EEE.",
    "..EEWE.",
    ".EEE...",
    ".EE....",
    "E......",
    ".......",
  ],
  rocket: [
    "...R...",
    "..RWR..",
    "..AAA..",
    "..AAA..",
    ".RAAAR.",
    "..G.G..",
    ".G...G.",
  ],
  cloud: [
    ".......",
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "WWWWWWW",
    ".WWWWW.",
    ".......",
  ],
  bodhi: [
    "...E...",
    "..EEE..",
    ".EEWEE.",
    "EEEEEEE",
    ".EEEEE.",
    "..EEE..",
    "...E...",
  ],
  heart: [
    ".......",
    ".AA.AA.",
    "AAWAAAA",
    "AAAAAAA",
    ".AAAAA.",
    "..AAA..",
    "...A...",
  ],
  atom: [
    "..A.A..",
    ".A...A.",
    "A..G..A",
    "A.GWG.A",
    "A..G..A",
    ".A...A.",
    "..A.A..",
  ],
  flask: [
    "..WWW..",
    "...W...",
    "..W.W..",
    ".WAAAW.",
    "WAAWAAW",
    "WAAAAAW",
    ".WWWWW.",
  ],
  planet: [
    "....AA.",
    "..BBBA.",
    ".BBWBB.",
    "ABBBBBA",
    "A.BBB..",
    "..AAA..",
    ".......",
  ],
  marigold: [
    "..GGG..",
    ".GAAAG.",
    "GAAWAAG",
    "GAAAAAG",
    ".GAAAG.",
    "..EEE..",
    "...E...",
  ],
  rose: [
    "..AAA..",
    ".AAWAA.",
    ".AAAAA.",
    "..AAA..",
    "...E...",
    "..EEE..",
    "...E...",
  ],
  krathong: [
    "...G...",
    "...W...",
    ".AAWAA.",
    "EEEEEEE",
    ".EGEGE.",
    "..EEE..",
    ".......",
  ],
  lantern: [
    "...G...",
    "..GGG..",
    ".RGRGR.",
    ".RGRGR.",
    ".RGRGR.",
    "..GGG..",
    "...G...",
  ],
  firework: [
    "G..A..G",
    ".G.A.G.",
    "..GWG..",
    "AAWWWAA",
    "..GWG..",
    ".G.A.G.",
    "G..A..G",
  ],
  rainbow: [
    ".......",
    ".RRRRR.",
    "RGGGGG.",
    "RGEEEEE",
    "RGEAAAA",
    "RGEA...",
    ".......",
  ],
  envelope: [
    ".......",
    "WWWWWWW",
    "W.WWW.W",
    "WW.A.WW",
    "W.WWW.W",
    "WWWWWWW",
    ".......",
  ],
  clover: [
    "..E.E..",
    ".EEEEE.",
    "EEEWEEE",
    ".EEEEE.",
    "..E.E..",
    "...E...",
    "...E...",
  ],
  coin: [
    "..GGG..",
    ".GGGGG.",
    "GG.G.GG",
    "GG...GG",
    "GG.G.GG",
    ".GGGGG.",
    "..GGG..",
  ],
  egg: [
    "..AAA..",
    ".ABABA.",
    "AAAWAAA",
    "ABABABA",
    "AAAAAAA",
    ".AAAAA.",
    "..AAA..",
  ],
  bunny: [
    ".W...W.",
    ".W...W.",
    ".WWWWW.",
    "WWKWWKW",
    "WWWWWWW",
    ".WWPWW.".replace("P", "A"),
    "..WWW..",
  ],
  smiley: [
    "..GGG..",
    ".GGGGG.",
    "GGKGGKG",
    "GGGGGGG",
    "GKGGGKG",
    ".GKKKG.",
    "..GGG..",
  ],
  question: [
    "..AAA..",
    ".A...A.",
    "....AA.",
    "...AA..",
    "...A...",
    ".......",
    "...A...",
  ],
  earth: [
    "..BBB..",
    ".BEEBB.",
    "BBEBBBB",
    "BBBBBEE",
    "BBEBBBE",
    ".BBBBB.",
    "..BBB..",
  ],
  sun: [
    "...G...",
    "G.GGG.G",
    ".GGWGG.",
    "GGGGGGG",
    ".GGGGG.",
    "G.GGG.G",
    "...G...",
  ],
  sunglasses: [
    ".......",
    ".......",
    "KKK.KKK",
    "KAKKKAK",
    "KKK.KKK",
    ".......",
    ".......",
  ],
  icecream: [
    "..AAA..",
    ".AAWAA.",
    ".AAAAA.",
    "..GGG..",
    "..GGG..",
    "...G...",
    "...G...",
  ],
  catpaw: [
    ".A...A.",
    "A..A..A",
    "..AAA..",
    ".AAAAA.",
    ".AAAAA.",
    "..AAA..",
    ".......",
  ],
  catface: [
    "A.....A",
    "AA...AA",
    "AAAAAAA",
    "AKAAAKA",
    "AAAWAAA",
    ".AAAAA.",
    ".......",
  ],
  pumpkin: [
    "...E...",
    "..AAA..",
    ".AAAAA.",
    "AKAAAKA",
    "AAAAAAA",
    "AAKKKAA",
    ".AAAAA.",
  ],
  ghost: [
    "..WWW..",
    ".WWWWW.",
    "WWKWWKW",
    "WWWWWWW",
    "WWWWWWW",
    "W.WWW.W",
    "W..W..W",
  ],
  bat: [
    ".......",
    "K.....K",
    "KK.K.KK",
    "KKKKKKK",
    ".KAKAK.",
    "..KKK..",
    ".......",
  ],
  maple: [
    "...A...",
    ".A.A.A.",
    "AAAAAAA",
    ".AAAAA.",
    "..AAA..",
    "...A...",
    "...K...",
  ],
  tree: [
    "...G...",
    "...E...",
    "..ERE..",
    ".EEEEE.",
    "EGEEREE",
    "EEEEEEE",
    "...K...",
  ],
  snowflake: [
    "W..W..W",
    ".W.W.W.",
    "..WWW..",
    "WWWWWWW",
    "..WWW..",
    ".W.W.W.",
    "W..W..W",
  ],
  clock: [
    "..GGG..",
    ".GWWWG.",
    "GWWKWWG",
    "GWWKKWG",
    "GWWWWWG",
    ".GWWWG.",
    "..GGG..",
  ],
  firecracker: [
    "...G...",
    "..RRR..",
    "..RGR..",
    "..RRR..",
    "..RGR..",
    "..RRR..",
    "..G.G..",
  ],
  redenvelope: [
    ".RRRRR.",
    ".RGGGR.",
    ".RRGRR.",
    ".RRRRR.",
    ".RRRRR.",
    ".RRRRR.",
    ".......",
  ],
  tangyuan: [
    ".......",
    "..W.A..",
    ".WWWAA.",
    "WWWWAAA",
    ".GGGGG.",
    "..GGG..",
    ".......",
  ],
  zongzi: [
    "...E...",
    "..EEE..",
    ".EWGWE.",
    ".EEEEE.",
    "EEEEEEE",
    ".EEEEE.",
    ".......",
  ],
  moon: [
    "..GGG..",
    ".GGWGG.",
    "GGGGGGG",
    "GGGGGGG",
    "GGGGGGG",
    ".GGGGG.",
    "..GGG..",
  ],
  mountain: [
    ".......",
    "....A..",
    "...AAA.",
    ".A.AAA.",
    "AAAAAAA",
    "AAAAAAA",
    ".......",
  ],
  flag: [
    "KGGGGGG",
    "KGGGRGG",
    "KGGGGGG",
    "K......",
    "K......",
    "K......",
    "K......",
  ],
};

/**
 * Renders a 7x7 Perler-bead pixel art motif into an offscreen crisp canvas sprite
 * where each lit cell is drawn as a miniature solid fused bead with center pinhole.
 */
export function buildFestivalBeadSprites(
  spriteKeys: string[],
  accent: string,
  secondaryAccent: string,
  beadPalette: string[]
): HTMLCanvasElement[] {
  if (typeof document === "undefined" || spriteKeys.length === 0) return [];

  const colorMap: Record<string, string> = {
    A: accent,
    B: secondaryAccent,
    C: beadPalette[0] || accent,
    D: beadPalette[1] || secondaryAccent,
    W: "#F8FAFC",
    G: "#FACC15",
    K: "#1E293B",
    R: "#DC2626",
    E: "#16A34A",
  };

  const cellPx = 8;
  const gridN = 7;
  const pad = 4;
  const size = gridN * cellPx + pad * 2; // 64x64 crisp sprite

  return spriteKeys.map((key) => {
    const grid = SPRITE_GRIDS[key] || SPRITE_GRIDS.star;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        const fill = colorMap[ch] || accent;
        const cx = pad + c * cellPx + cellPx / 2;
        const cy = pad + r * cellPx + cellPx / 2;

        // Miniature solid fused Perler bead cell (100% opaque!)
        ctx.beginPath();
        ctx.arc(cx, cy, cellPx * 0.47, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
        ctx.lineWidth = 0.7;
        ctx.stroke();

        // Tiny hollow pinhole center
        ctx.beginPath();
        ctx.arc(cx, cy, cellPx * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
        ctx.fill();

        // Specular bead glint
        ctx.beginPath();
        ctx.arc(cx - 1.1, cy - 1.1, 0.9, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
        ctx.fill();
      }
    }

    return canvas;
  });
}
