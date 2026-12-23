import { BEAD_COLORS, computeBeadStats, createRainbowHeartPattern15 } from "./perlerData";
import type { BeadPattern, ColorToneTheme } from "./types";

export interface PresetDescriptor {
  id: string;
  labelTh: string;
  emoji: string;
  build: () => BeadPattern;
}

export interface LocalAssistantReply {
  replyText: string;
  pattern: BeadPattern | null;
}

export function sanitizePlainText(value: string, maxLen = 500): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

function fromAsciiRows(name: string, rows: string[], charMap: Record<string, string>): BeadPattern {
  const height = rows.length;
  const width = rows[0]?.length || 12;
  return {
    name,
    width,
    height,
    grid: rows.map((row) =>
      row.split("").map((ch) => charMap[ch] ?? "")
    ),
  };
}

function createStarPattern(): BeadPattern {
  return fromAsciiRows(
    "ดาวแคนดี้ 15×15",
    [
      ".......K.......",
      "......KYK......",
      "......KYK......",
      ".....KYYYK.....",
      ".KKKKYYYYYKKKK.",
      "KYYYYYYWYYYYYYK",
      ".KYYYYYYYYYYYK.",
      "..KYYYYPYYYYK..",
      "...KYYYYYYYK...",
      "..KYYYYKYYYYK..",
      ".KYYYKK.KKYYYK.",
      ".KYYK.....KYYK.",
      ".KKK.......KKK.",
      "...............",
      "...............",
    ],
    { ".": "", K: "P18", Y: "P03", W: "P01", P: "P79" }
  );
}

function createOrangeCatPattern(): BeadPattern {
  return fromAsciiRows(
    "แมวส้มน่ารัก 20×20",
    [
      "....................",
      "...KK..........KK...",
      "..KOOK........KOOK..",
      "..KOPK........KPOK..",
      "..KOOOKKKKKKKKOOOK..",
      ".KOOOOOOOOOOOOOOOOOK",
      ".KOOCCOOOOOOOOCOOOK.",
      ".KOOWKOOOOOOOKWOOK..",
      ".KOOKKOOOOOOOKKOOK..",
      ".KOOOOOOOPOOOOOOOK..",
      "..KOOOOOKKKOOOOOK...",
      "...KKKKOOOOOKKKK....",
      "....KOOCCCCOOOK.....",
      "...KOOCCCCCCOOOK....",
      "...KOOCCCCCCOOOK..KK",
      "...KOOOOOOOOOOOK.KOK",
      "....KOOOKKKOOOKKKOK.",
      "....KOOOK.KOOOOOOK..",
      ".....KKK...KKKKKK...",
      "....................",
    ],
    { ".": "", K: "P18", O: "P04", C: "P02", P: "P79", W: "P01" }
  );
}

function createFlowerPattern(): BeadPattern {
  return fromAsciiRows(
    "ดอกไม้ยิ้มแฉ่ง 15×15",
    [
      ".....KKKKK.....",
      "....KPPPPPK....",
      "..KKPPPWPPPKK..",
      ".KPPKPPPPPPRPK.",
      "KPPPKYYYYYKPPPK",
      "KPPKYYYYYYYKPPK",
      ".KKYYKYYYKYYKK.",
      "...KYYYYYYYK...",
      "..KPPKYYYKPPK..",
      ".KPPPPKKKPPPPK.",
      ".KPPPK.K.KPPPK.",
      "..KKK..G..KKK..",
      "....KKKGGKK....",
      "......KGK......",
      ".......K.......",
    ],
    { ".": "", K: "P18", P: "P79", W: "P06", R: "P01", Y: "P03", G: "P61" }
  );
}

function createMushroomPattern(): BeadPattern {
  return fromAsciiRows(
    "เห็ดน้อยแคนดี้ 15×15",
    [
      "....KKKKKKK....",
      "..KKRRRRRRRKK..",
      ".KRWWRRRRRWWKK.",
      "KRWWWRRRRRWWWRK",
      "KRRRRWWWRRRRRRK",
      "KRRRRWWWRRRWWRK",
      "KRRRRRRRRRRWWRK",
      ".KKKKKKKKKKKKK.",
      "...KCCCKCCCK...",
      "...KCCCKCCCK...",
      "...KCCCCCCCk...",
      "...KCCCCCCCK...",
      "....KCCCCCK....",
      ".....KKKKK.....",
      "...............",
    ],
    { ".": "", K: "P18", k: "P18", R: "P05", W: "P01", C: "P02" }
  );
}

function createStrawberryPattern(): BeadPattern {
  return fromAsciiRows(
    "สตรอว์เบอร์รี 15×15",
    [
      "......KKK......",
      "....KKGGGKK....",
      "...KGGGGGGGK...",
      "..KKRRGGGGRKK..",
      ".KRRRRRRRRRRRK.",
      "KRRRYRRRRRYRRRK",
      "KRRRRRRRRRRRRRK",
      "KRYRRRRRYRRRRYK",
      ".KRRRRRRRRRRRK.",
      ".KRRRYRRRRYRRK.",
      "..KRRRRRRRRRK..",
      "...KRRRYRRRK...",
      "....KRRRRRK....",
      ".....KRRRK.....",
      "......KKK......",
    ],
    { ".": "", K: "P18", G: "P61", R: "P05", Y: "P03" }
  );
}

function createTreePattern(): BeadPattern {
  return fromAsciiRows(
    "ต้นคริสต์มาส 15×15",
    [
      "......KYK......",
      ".....KYYYK.....",
      "......KPK......",
      ".....KGGGK.....",
      "....KGRGGGK....",
      "...KGGGGGYGK...",
      "....KGGGGGK....",
      "...KGGGBGGGK...",
      "..KGGGGGGGGGK..",
      ".KGRGGGYGGGGRK.",
      "KGGGGGGGGGGGGGK",
      ".KKKKKKKKKKKKK.",
      ".....KBBBK.....",
      ".....KBBBK.....",
      ".....KKKKK.....",
    ],
    { ".": "", K: "P18", Y: "P03", P: "P03", G: "P61", R: "P05", B: "P92" }
  );
}

function createPumpkinPattern(): BeadPattern {
  return fromAsciiRows(
    "ฟักทองฮาโลวีน 15×15",
    [
      "......KKK......",
      "......KGK......",
      "....KKKGKKK....",
      "..KKOOOOOOOKK..",
      ".KOOOOOOOOOOOK.",
      "KOOCOOOOOOOCOOK",
      "KOOKKOOOOOKKOOK",
      "KOOOOOOKOOOOOOK",
      "KOOYOOOOOOOOYOK",
      "KOOKYYKYYKYYKOK",
      ".KOOOKKKKKOOOK.",
      "..KOOOOOOOOOK..",
      "...KKKKKKKKK...",
      "...............",
      "...............",
    ],
    { ".": "", K: "P18", G: "P61", O: "P57", C: "P04", Y: "P03" }
  );
}

export const BUILTIN_PRESETS: PresetDescriptor[] = [
  { id: "heart", labelTh: "หัวใจพาสเทล", emoji: "💖", build: createRainbowHeartPattern15 },
  { id: "star", labelTh: "ดาวแคนดี้", emoji: "⭐", build: createStarPattern },
  { id: "cat", labelTh: "แมวส้มน่ารัก", emoji: "🐱", build: createOrangeCatPattern },
  { id: "flower", labelTh: "ดอกไม้ยิ้มแฉ่ง", emoji: "🌸", build: createFlowerPattern },
  { id: "mushroom", labelTh: "เห็ดมินิ", emoji: "🍄", build: createMushroomPattern },
  { id: "fruit", labelTh: "สตรอว์เบอร์รี", emoji: "🍓", build: createStrawberryPattern },
  { id: "tree", labelTh: "ต้นคริสต์มาส", emoji: "🎄", build: createTreePattern },
  { id: "pumpkin", labelTh: "ฟักทองฮาโลวีน", emoji: "🎃", build: createPumpkinPattern },
];

export function resizePatternGrid(base: BeadPattern, targetSize: number): BeadPattern {
  const size = Math.min(29, Math.max(6, Math.round(targetSize)));
  const grid: string[][] = [];
  for (let r = 0; r < size; r++) {
    const srcR = Math.min(base.height - 1, Math.floor((r / size) * base.height));
    const row: string[] = [];
    for (let c = 0; c < size; c++) {
      const srcC = Math.min(base.width - 1, Math.floor((c / size) * base.width));
      row.push(base.grid[srcR]?.[srcC] || "");
    }
    grid.push(row);
  }
  const cleanTitle = base.name.replace(/\s*\d+[×x]\d+$/i, "").trim();
  return {
    name: `${cleanTitle} ${size}×${size}`,
    width: size,
    height: size,
    grid,
  };
}

const TONE_PALETTES: Record<ColorToneTheme, { label: string; colors: string[] }> = {
  pastel: {
    label: "พาสเทล",
    colors: ["P06", "P54", "P92", "P53", "P56", "P02"].map((c) => (c === "P56" ? "P03" : c)),
  },
  rainbow: {
    label: "เรนโบว์",
    colors: ["P05", "P57", "P03", "P61", "P08", "P54", "P79"],
  },
  warm: {
    label: "อบอุ่น",
    colors: ["P05", "P57", "P04", "P03", "P02", "P79"],
  },
  christmas: {
    label: "คริสต์มาส",
    colors: ["P05", "P61", "P03", "P01", "P21"],
  },
  halloween: {
    label: "ฮาโลวีน",
    colors: ["P57", "P04", "P54", "P61", "P03"],
  },
};

export function remapPatternTone(base: BeadPattern, tone: ColorToneTheme): BeadPattern {
  const { label, colors } = TONE_PALETTES[tone];
  const mappedColors = new Map<string, string>();
  let idx = 0;

  const grid = base.grid.map((row) =>
    row.map((cell) => {
      if (!cell) return "";
      if (cell === "P18" || cell === "P01") return cell;
      if (!mappedColors.has(cell)) {
        mappedColors.set(cell, colors[idx % colors.length]);
        idx += 1;
      }
      return mappedColors.get(cell)!;
    })
  );

  return {
    name: `${base.name.replace(/\s*\(โทน.*?\)$/, "")} (โทน${label})`,
    width: base.width,
    height: base.height,
    grid,
  };
}

/**
 * Generates a balanced symmetric pixel-art charm locally (zero external APIs).
 */
export function generateProceduralCandyPattern(tone: ColorToneTheme, size = 15): BeadPattern {
  const { label, colors } = TONE_PALETTES[tone];
  const dim = Math.min(29, Math.max(11, size));
  const half = Math.ceil(dim / 2);
  const grid: string[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => ""));

  // Deterministic/random symmetric sprite fill with rounded diamond mask
  const center = (dim - 1) / 2;
  for (let r = 1; r < dim - 1; r++) {
    for (let c = 1; c < half; c++) {
      const dist = Math.abs(r - center) / center + Math.abs(c - center) / center;
      if (dist <= 1.05 && (Math.random() > 0.25 || dist < 0.45)) {
        const picked = colors[Math.floor(Math.random() * colors.length)];
        grid[r][c] = picked;
        grid[r][dim - 1 - c] = picked;
      }
    }
  }

  return addBlackOutlineToPattern({
    name: `ลายสุ่มโทน${label} ${dim}×${dim}`,
    width: dim,
    height: dim,
    grid,
  });
}

export function addPinkBowToPattern(base: BeadPattern): BeadPattern {
  const grid = base.grid.map((row) => [...row]);
  const midX = Math.floor(base.width / 2);
  let topRow = grid.findIndex((row) => row.some(Boolean));
  if (topRow < 0) topRow = 2;
  const bowY = Math.max(1, topRow - 1);

  const offsets: Array<[number, number, string]> = [
    [-2, -1, "P79"],
    [-2, 0, "P79"],
    [-2, 1, "P79"],
    [-1, 0, "P06"],
    [0, 0, "P79"],
    [1, 0, "P06"],
    [2, -1, "P79"],
    [2, 0, "P79"],
    [2, 1, "P79"],
  ];

  for (const [dx, dy, color] of offsets) {
    const x = midX + dx;
    const y = bowY + dy;
    if (y >= 0 && y < base.height && x >= 0 && x < base.width) {
      grid[y][x] = color;
    }
  }

  return {
    name: `${base.name.replace(" + โบว์ชมพู", "")} + โบว์ชมพู`,
    width: base.width,
    height: base.height,
    grid,
  };
}

export function addBlackOutlineToPattern(base: BeadPattern): BeadPattern {
  const grid = base.grid.map((row) => [...row]);
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let r = 0; r < base.height; r++) {
    for (let c = 0; c < base.width; c++) {
      if (base.grid[r][c]) continue;
      const touchesBead = dirs.some(([dr, dc]) => {
        const nr = r + dr;
        const nc = c + dc;
        return nr >= 0 && nr < base.height && nc >= 0 && nc < base.width && Boolean(base.grid[nr][nc]);
      });
      if (touchesBead) {
        grid[r][c] = "P18";
      }
    }
  }

  return {
    name: `${base.name.replace(" (ขอบดำ)", "")} (ขอบดำ)`,
    width: base.width,
    height: base.height,
    grid,
  };
}

export function floodFillGrid(
  grid: string[][],
  startR: number,
  startC: number,
  fillColor: string
): string[][] {
  const h = grid.length;
  const w = grid[0]?.length || 0;
  if (startR < 0 || startR >= h || startC < 0 || startC >= w) return grid;

  const target = grid[startR][startC];
  if (target === fillColor) return grid;

  const next = grid.map((r) => [...r]);
  const queue: Array<[number, number]> = [[startR, startC]];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    if (r < 0 || r >= h || c < 0 || c >= w || next[r][c] !== target) continue;
    next[r][c] = fillColor;
    queue.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
  }

  return next;
}

export function findNearestBeadColorId(r: number, g: number, b: number): string {
  let bestId = BEAD_COLORS[0].id;
  let bestDist = Infinity;
  for (const spec of BEAD_COLORS) {
    const dr = r - spec.rgb[0];
    const dg = g - spec.rgb[1];
    const db = b - spec.rgb[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      bestId = spec.id;
    }
  }
  return bestId;
}

/**
 * Pure client-side HTML5 Canvas Image-to-Bead Converter (zero network uploads).
 */
export function convertImageToBeadPattern(
  img: HTMLImageElement,
  resolution: number,
  skipNearWhiteBg: boolean,
  fileName = "ภาพอัปโหลด"
): BeadPattern {
  const size = Math.min(29, Math.max(8, Math.round(resolution)));
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return createRainbowHeartPattern15();
  }

  ctx.clearRect(0, 0, size, size);
  // Fit image neatly into square canvas preserving aspect ratio
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const offsetX = (size - drawW) / 2;
  const offsetY = (size - drawH) / 2;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const pixels = ctx.getImageData(0, 0, size, size).data;
  const grid: string[][] = [];

  for (let r = 0; r < size; r++) {
    const row: string[] = [];
    for (let c = 0; c < size; c++) {
      const idx = (r * size + c) * 4;
      const pr = pixels[idx];
      const pg = pixels[idx + 1];
      const pb = pixels[idx + 2];
      const pa = pixels[idx + 3];

      if (pa < 80) {
        row.push("");
        continue;
      }
      if (skipNearWhiteBg && pr > 240 && pg > 240 && pb > 240) {
        row.push("");
        continue;
      }
      row.push(findNearestBeadColorId(pr, pg, pb));
    }
    grid.push(row);
  }

  const safeTitle = sanitizePlainText(fileName.replace(/\.[^.]+$/, ""), 36) || "ลายจากรูปภาพ";
  return {
    name: `${safeTitle} ${size}×${size}`,
    width: size,
    height: size,
    grid,
  };
}

/**
 * 100% Client-side Rule-based Local Command Assistant (zero API keys or server requests).
 */
export function runLocalCommandAssistant(
  rawCommand: string,
  currentPattern: BeadPattern
): LocalAssistantReply {
  const clean = sanitizePlainText(rawCommand, 300);
  const q = clean.toLowerCase();

  if (!clean) {
    return { replyText: "กรุณาพิมพ์คำสั่งหรือกดเลือก Quick Chip ครับ", pattern: null };
  }

  // 1. Bead summary command
  if (q.includes("สรุป") || q.includes("ต้องซื้อ") || q.includes("กี่เม็ด") || q.includes("นับ")) {
    const { items, totalBeads, recommendedBoard } = computeBeadStats(currentPattern, false);
    const lines = items
      .slice(0, 8)
      .map(
        (i) =>
          `• ${i.spec.nameTh} (${i.spec.perlerCode}/${i.spec.hamaCode}): ${i.count} เม็ด (เผื่อ +10% = ${Math.ceil(i.count * 1.1)})`
      );
    return {
      replyText: [
        `สรุปจำนวนเม็ดบีดของลาย "${currentPattern.name}" (${currentPattern.width}×${currentPattern.height}):`,
        ...lines,
        `รวมทั้งหมด ${totalBeads} เม็ด | แนะนำ: ${recommendedBoard}`,
      ].join("\n"),
      pattern: null,
    };
  }

  // 2. Edit operations on current pattern
  if (q.includes("โบว์") || q.includes("bow")) {
    const updated = addPinkBowToPattern(currentPattern);
    return {
      replyText: `เติมโบว์สีชมพูบับเบิลกัมบนลาย "${currentPattern.name}" เรียบร้อยแล้วครับ! กด "นำไปวางบนกระดาน 3D" เพื่อแสดงผล 3 มิติได้เลย`,
      pattern: updated,
    };
  }

  if (q.includes("ขอบสีดำ") || q.includes("ขอบดำ") || q.includes("outline")) {
    const updated = addBlackOutlineToPattern(currentPattern);
    return {
      replyText: `เพิ่มเส้นขอบสีดำสนิท (P18/H18) รอบลาย "${currentPattern.name}" ให้คมชัดขึ้นแล้วครับ!`,
      pattern: updated,
    };
  }

  // 3. Tone remap commands
  if (q.includes("อบอุ่น") || q.includes("warm")) {
    return {
      replyText: "สลับเฉดสีของลายปัจจุบันเป็นโทนสีอบอุ่น (แดง-ส้ม-เหลือง-ครีม) เรียบร้อยครับ!",
      pattern: remapPatternTone(currentPattern, "warm"),
    };
  }
  if (q.includes("พาสเทล") && !q.includes("หัวใจ")) {
    return {
      replyText: "ปรับพาเลตต์สีของลายเป็นโทนพาสเทลหวานละมุนแล้วครับ!",
      pattern: remapPatternTone(currentPattern, "pastel"),
    };
  }
  if (q.includes("เรนโบว์") || q.includes("สายรุ้ง") || q.includes("rainbow")) {
    return {
      replyText: "สลับเป็นโทนสีเรนโบว์สดใส 7 เฉดแล้วครับ!",
      pattern: remapPatternTone(currentPattern, "rainbow"),
    };
  }
  if (q.includes("ฮาโลวีน") && !q.includes("ฟักทอง")) {
    return {
      replyText: "ปรับโทนสีเป็นธีมฮาโลวีน (ส้ม-ม่วง-เขียว-ดำ) แล้วครับ!",
      pattern: remapPatternTone(currentPattern, "halloween"),
    };
  }
  if (q.includes("คริสต์มาส") && !q.includes("ต้น")) {
    return {
      replyText: "สลับเป็นโทนสีคริสต์มาส (แดง-เขียว-ทอง-ขาว) แล้วครับ!",
      pattern: remapPatternTone(currentPattern, "christmas"),
    };
  }

  // 4. Resize commands
  const sizeMatch = q.match(/(\d{1,2})\s*[x×*]\s*(\d{1,2})/) || q.match(/\b(12|15|20|29)\b/);
  if (q.includes("ลดขนาด") || q.includes("ย่อ") || q.includes("ขยาย") || q.includes("ขนาด")) {
    const nextSize = sizeMatch ? Number(sizeMatch[1]) : 12;
    const resized = resizePatternGrid(currentPattern, nextSize);
    return {
      replyText: `ปรับขนาดกระดานลายเป็น ${resized.width}×${resized.height} เรียบร้อยครับ!`,
      pattern: resized,
    };
  }

  // 5. Built-in preset lookup
  const presetKeywordMap: Array<[string[], string]> = [
    [["หัวใจ", "heart"], "heart"],
    [["แมว", "cat"], "cat"],
    [["ดาว", "star"], "star"],
    [["ดอกไม้", "flower"], "flower"],
    [["เห็ด", "mushroom"], "mushroom"],
    [["ผลไม้", "สตรอ", "strawberry", "fruit"], "fruit"],
    [["คริสต์มาส", "ต้นไม้", "tree"], "tree"],
    [["ฟักทอง", "pumpkin", "ฮาโลวีน"], "pumpkin"],
  ];

  for (const [keywords, presetId] of presetKeywordMap) {
    if (keywords.some((kw) => q.includes(kw))) {
      const found = BUILTIN_PRESETS.find((p) => p.id === presetId)!;
      let built = found.build();
      if (sizeMatch) {
        built = resizePatternGrid(built, Number(sizeMatch[1]));
      }
      return {
        replyText: `ดึงลาย "${built.name}" จากคลังลายสำเร็จรูปในเครื่องมาให้แล้วครับ กด "นำไปวางบนกระดาน 3D" ได้ทันที!`,
        pattern: built,
      };
    }
  }

  // 6. Random procedural generation fallback
  if (q.includes("สุ่ม") || q.includes("สร้างลาย") || q.includes("random")) {
    const generated = generateProceduralCandyPattern("pastel", 15);
    return {
      replyText: `สร้างลายสมมาตร "${generated.name}" ให้ใหม่แล้วครับ กดนำไปวางบนกระดาน 3D หรือสั่งเติมขอบสีดำต่อได้เลย!`,
      pattern: generated,
    };
  }

  return {
    replyText:
      'ลองสั่งด้วยคำง่ายๆ เช่น "ลายหัวใจพาสเทล", "ลายแมวส้ม", "ลายเห็ด", "เติมขอบสีดำ", "ลดขนาด 12x12", "สลับเป็นโทนสีอบอุ่น" หรือ "สรุปจำนวนเม็ดบีด" ได้เลยครับ!',
    pattern: null,
  };
}
