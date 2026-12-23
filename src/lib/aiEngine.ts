import {
  BEAD_COLOR_MAP,
  BEAD_COLORS,
  computeBeadStats,
  createRainbowHeartPattern15,
} from "./perlerData";
import type { BeadPattern } from "./types";

export interface ParsedAIResult {
  replyText: string;
  pattern: BeadPattern | null;
}

const MAX_AI_RESPONSE_CHARS = 60_000;
const MAX_GRID_DIMENSION = 29;
const MIN_GRID_DIMENSION = 4;

export function sanitizePlainText(value: string, maxLen = 2000): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function buildGeminiSystemInstruction(currentPattern: BeadPattern): string {
  const paletteDesc = BEAD_COLORS.map((c) => `${c.id}(${c.nameEn}/${c.nameTh})`).join(", ");
  return [
    "You are Perler AI Studio 3D Assistant, an expert pixel-art Perler/Hama beads pattern designer speaking friendly natural Thai.",
    `Available Bead Color IDs: ${paletteDesc}. Use "" (empty string) for empty pegs.`,
    `Current 3D Board Pattern: "${sanitizePlainText(currentPattern.name, 60)}" (${currentPattern.width}x${currentPattern.height}).`,
    `Current Grid JSON: ${JSON.stringify(currentPattern)}`,
    "When creating or modifying a bead pattern, reply with a concise Thai explanation AND include a single ```json ... ``` code block matching:",
    '{"name":"Pattern Name","width":15,"height":15,"grid":[["","P79",...],...]}',
    "Ensure grid has exact `height` rows and `width` columns (width/height between 6 and 25). When asked only for bead counts or tips, reply clearly in Thai without altering the grid.",
  ].join("\n");
}

function mapRawCellToColorId(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell !== "string" && typeof cell !== "number") return "";
  const raw = String(cell).trim().slice(0, 24);
  if (!raw || raw === "." || raw === "-" || raw === "0" || raw.toLowerCase() === "empty") {
    return "";
  }
  const upper = raw.toUpperCase();
  if (BEAD_COLOR_MAP.has(upper)) return upper;

  // Match by Hama or Artkal code or Hex
  const found = BEAD_COLORS.find(
    (c) =>
      c.hamaCode.toUpperCase() === upper ||
      c.artkalCode.toUpperCase() === upper ||
      c.hex.toUpperCase() === upper ||
      c.nameEn.toLowerCase() === raw.toLowerCase() ||
      c.nameTh === raw
  );
  return found ? found.id : "P79";
}

export function normalizeGridPattern(candidate: unknown, fallbackName = "AI Custom Pattern"): BeadPattern | null {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return null;
  const obj = candidate as Record<string, unknown>;
  const rawGrid = Array.isArray(obj.grid) ? obj.grid : null;
  if (!rawGrid || rawGrid.length === 0 || rawGrid.length > 64) return null;

  const parsedHeight = Math.min(
    MAX_GRID_DIMENSION,
    Math.max(MIN_GRID_DIMENSION, Math.round(Number(obj.height) || rawGrid.length))
  );
  const firstRowLen = Array.isArray(rawGrid[0]) ? rawGrid[0].length : 12;
  const parsedWidth = Math.min(
    MAX_GRID_DIMENSION,
    Math.max(MIN_GRID_DIMENSION, Math.round(Number(obj.width) || firstRowLen))
  );

  const grid: string[][] = [];
  for (let r = 0; r < parsedHeight; r++) {
    const srcRow = Array.isArray(rawGrid[r]) ? (rawGrid[r] as unknown[]).slice(0, MAX_GRID_DIMENSION) : [];
    const row: string[] = [];
    for (let c = 0; c < parsedWidth; c++) {
      row.push(mapRawCellToColorId(srcRow[c]));
    }
    grid.push(row);
  }

  const safeName =
    typeof obj.name === "string" ? sanitizePlainText(obj.name, 60) : "";

  return {
    name: safeName || fallbackName,
    width: parsedWidth,
    height: parsedHeight,
    grid,
  };
}

/**
 * Safely splits AI conversational text and structured { width, height, grid } JSON payload.
 * Enforces input size caps and strict grid validation to guard against malformed JSON / DoS.
 */
export function parseAIResponse(rawText: string): ParsedAIResult {
  const text = String(rawText ?? "").trim().slice(0, MAX_AI_RESPONSE_CHARS);
  if (!text) {
    return { replyText: "", pattern: null };
  }

  // 1. Try fenced ```json ... ``` or ``` ... ``` block first
  const fenceStart = text.search(/```(?:json)?/i);
  if (fenceStart !== -1) {
    const firstNewline = text.indexOf("\n", fenceStart);
    const fenceEnd = firstNewline !== -1 ? text.indexOf("```", firstNewline) : -1;
    if (firstNewline !== -1 && fenceEnd > firstNewline) {
      const jsonBlock = text.slice(firstNewline + 1, fenceEnd).trim();
      try {
        const parsed = JSON.parse(jsonBlock);
        const pattern = normalizeGridPattern(parsed);
        const replyText = sanitizePlainText(
          (text.slice(0, fenceStart) + " " + text.slice(fenceEnd + 3)).trim(),
          2000
        );
        return {
          replyText: replyText || "ออกแบบแพทเทิร์นเม็ดบีดเรียบร้อยแล้วครับ กดปุ่ม 'นำไปวางบนกระดาน 3D' ได้เลย!",
          pattern,
        };
      } catch {
        // fall through to inline JSON detection
      }
    }
  }

  // 2. Fallback: find outermost JSON object containing "grid"
  const gridIdx = text.indexOf('"grid"');
  if (gridIdx !== -1) {
    const startBrace = text.lastIndexOf("{", gridIdx);
    const endBrace = text.lastIndexOf("}");
    if (startBrace !== -1 && endBrace > startBrace) {
      const jsonCandidate = text.slice(startBrace, endBrace + 1);
      try {
        const parsed = JSON.parse(jsonCandidate);
        const pattern = normalizeGridPattern(parsed);
        const cleaned = sanitizePlainText(
          (text.slice(0, startBrace) + " " + text.slice(endBrace + 1)).trim(),
          2000
        );
        return {
          replyText: cleaned || "ออกแบบแพทเทิร์นเม็ดบีดเรียบร้อยแล้วครับ!",
          pattern,
        };
      } catch {
        // invalid JSON inside response — safely return conversational text only
      }
    }
  }

  return { replyText: sanitizePlainText(text, 2000), pattern: null };
}

function createPastelHeart15(): BeadPattern {
  const rows = [
    "...............",
    "..PPP.....PPP..",
    ".PLLLP...PLLLP.",
    "PLWWLLP.PLLLTTP",
    "PLWWLLLPLLLTTTP",
    "PLLLLLLLLLTTTTP",
    ".PLLLLMMMTTTTP.",
    "..PLLLMMMTTTP..",
    "...PLLMTTTTP...",
    "....PLLTTTP....",
    ".....PLTTP.....",
    "......PTP......",
    ".......P.......",
    "...............",
    "...............",
  ];
  const map: Record<string, string> = {
    ".": "",
    P: "P79",
    L: "P06",
    W: "P01",
    T: "P92",
    M: "P53",
  };
  return {
    name: "หัวใจพาสเทล 15×15",
    width: 15,
    height: 15,
    grid: rows.map((r) => r.split("").map((ch) => map[ch] ?? "")),
  };
}

function createOrangeCat20(): BeadPattern {
  const rows = [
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
  ];
  const map: Record<string, string> = {
    ".": "",
    K: "P18",
    O: "P04",
    C: "P02",
    P: "P79",
    W: "P01",
  };
  return {
    name: "น้องแมวส้มน่ารัก 20×20",
    width: 20,
    height: 20,
    grid: rows.map((r) => r.split("").map((ch) => map[ch] ?? "")),
  };
}

function addPinkBowToPattern(base: BeadPattern): BeadPattern {
  const grid = base.grid.map((row) => [...row]);
  const midX = Math.floor(base.width / 2);
  // Find topmost occupied row so the bow sits neatly on top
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

function addBlackOutlineToPattern(base: BeadPattern): BeadPattern {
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

function resizePatternGrid(base: BeadPattern, targetSize: number): BeadPattern {
  const size = Math.min(29, Math.max(6, targetSize));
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
  return {
    name: `${base.name.replace(/\s*\d+[×x]\d+$/i, "")} ${size}×${size}`,
    width: size,
    height: size,
    grid,
  };
}

export function runMockPerlerAI(prompt: string, currentPattern: BeadPattern): ParsedAIResult {
  const q = prompt.trim().toLowerCase();

  // 1. Summary / Shopping inquiry on current pattern
  if (q.includes("สรุป") || q.includes("ต้องซื้อ") || q.includes("กี่เม็ด") || q.includes("summary")) {
    const { items, totalBeads, recommendedBoard } = computeBeadStats(currentPattern, false);
    const lines = items
      .slice(0, 8)
      .map(
        (i) =>
          `• ${i.spec.nameTh} (${i.spec.perlerCode}/${i.spec.hamaCode}): ${i.count} เม็ด (แนะนำเผื่อ 10%: ${Math.ceil(i.count * 1.1)} เม็ด)`
      );
    return {
      replyText: [
        `สรุปจำนวนเม็ดบีดสำหรับลาย "${currentPattern.name}" (${currentPattern.width}×${currentPattern.height}) ครับ:`,
        ...lines,
        `รวมทั้งหมด ${totalBeads} เม็ด | แนะนำ: ${recommendedBoard}`,
      ].join("\n"),
      pattern: null,
    };
  }

  // 2. Multi-turn edits on existing grid
  if (q.includes("โบว์") || q.includes("bow")) {
    const updated = addPinkBowToPattern(currentPattern);
    return {
      replyText: `เพิ่มโบว์สีชมพูบับเบิลกัม (P79/P06) ด้านบนของลาย "${currentPattern.name}" เรียบร้อยแล้วครับ กด "นำไปวางบนกระดาน 3D" เพื่อดูผลลัพธ์ 3 มิติได้เลย!`,
      pattern: updated,
    };
  }

  if (q.includes("ขอบสีดำ") || q.includes("ขอบดำ") || q.includes("outline")) {
    const updated = addBlackOutlineToPattern(currentPattern);
    return {
      replyText: `เติมเส้นขอบสีดำสนิท (P18/H18) รอบลาย "${currentPattern.name}" เพื่อตัดขอบให้ลายเด่นขึ้นแล้วครับ!`,
      pattern: updated,
    };
  }

  const sizeMatch = q.match(/(\d{1,2})\s*[x×*]\s*(\d{1,2})/);
  if (q.includes("ลดขนาด") || q.includes("ย่อ") || q.includes("12x12") || (q.includes("ขนาด") && sizeMatch)) {
    const nextSize = sizeMatch ? Number(sizeMatch[1]) : 12;
    const updated = resizePatternGrid(currentPattern, nextSize);
    return {
      replyText: `ปรับขนาดลายเป็น ${updated.width}×${updated.height} เรียบร้อยแล้วครับ เหมาะสำหรับทำพวงกุญแจหรือแม่เหล็กติดตู้เย็น กดวางบนกระดาน 3D ได้เลย!`,
      pattern: updated,
    };
  }

  // 3. New pattern generation presets
  if (q.includes("แมว") || q.includes("cat") || q.includes("20x20")) {
    const cat = createOrangeCat20();
    return {
      replyText:
        'ออกแบบลาย "น้องแมวส้มน่ารัก 20×20" เสร็จแล้วครับ ใช้สีส้มเชดดาร์ (P04), ครีม (P02), ชมพูจมูก (P79) และตัดขอบดำ (P18) กด "นำไปวางบนกระดาน 3D" ได้เลย!',
      pattern: cat,
    };
  }

  if (q.includes("หัวใจ") || q.includes("heart") || q.includes("พาสเทล") || q.includes("15x15")) {
    const heart = q.includes("สายรุ้ง") ? createRainbowHeartPattern15() : createPastelHeart15();
    return {
      replyText: `ออกแบบลาย "${heart.name}" ให้แล้วครับ โทนพาสเทลสดใสไล่เฉดชมพู-เขียวมินต์-ฟ้าเทอร์ควอยซ์ กด "นำไปวางบนกระดาน 3D" เพื่อหมุนดูแบบ 3 มิติได้เลย!`,
      pattern: heart,
    };
  }

  // 4. Generic bright star/candy pattern fallback
  const rows = [
    "......YY......",
    ".....YKKY.....",
    "....YKWWKY....",
    ".KKKKTTTTKKKK.",
    "KPPPPTTTTPPPPK",
    ".KPPPPMMPPPPK.",
    "..KPPPMMPPPK..",
    "...KPPMMPPK...",
    "..KPPK..KPPK..",
    ".KPPK....KPPK.",
    ".KKK......KKK.",
    "..............",
  ];
  const starMap: Record<string, string> = {
    ".": "",
    K: "P18",
    Y: "P03",
    W: "P01",
    T: "P92",
    P: "P79",
    M: "P53",
  };
  const star: BeadPattern = {
    name: "ดาวแคนดี้พาสเทล 14×12",
    width: 14,
    height: 12,
    grid: rows.map((r) => r.split("").map((ch) => starMap[ch] ?? "")),
  };

  return {
    replyText: `สร้างแพทเทิร์นแคนดี้สีสดใสขนาด ${star.width}×${star.height} จากคำขอ "${prompt.trim()}" ให้แล้วครับ คุณสามารถพิมพ์สั่งแก้ต่อได้ เช่น "เพิ่มโบว์สีชมพู", "เติมขอบสีดำ" หรือ "ลดขนาดเหลือ 12x12" ได้ทันที!`,
    pattern: star,
  };
}
