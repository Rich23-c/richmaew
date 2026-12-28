import type {
  BeadColorCountItem,
  BeadColorSpec,
  BeadPattern,
  FestiveThemeId,
  FestiveThemeSpec,
  TutorialStepDetail,
} from "./types";

export const BEAD_COLORS: BeadColorSpec[] = [
  {
    id: "P01",
    perlerCode: "P01",
    hamaCode: "H01",
    artkalCode: "S01",
    nameTh: "ขาวบริสุทธิ์",
    nameEn: "White",
    hex: "#FFFFFF",
    rgb: [255, 255, 255],
  },
  {
    id: "P02",
    perlerCode: "P02",
    hamaCode: "H02",
    artkalCode: "S02",
    nameTh: "ครีมอบอุ่น",
    nameEn: "Cream",
    hex: "#FEF3C7",
    rgb: [254, 243, 199],
  },
  {
    id: "P03",
    perlerCode: "P03",
    hamaCode: "H03",
    artkalCode: "S03",
    nameTh: "เหลืองเลมอน",
    nameEn: "Lemon Yellow",
    hex: "#FDE047",
    rgb: [253, 224, 71],
  },
  {
    id: "P04",
    perlerCode: "P04",
    hamaCode: "H60",
    artkalCode: "S06",
    nameTh: "ส้มแมวส้ม / เชดดาร์",
    nameEn: "Cheddar Orange",
    hex: "#FB923C",
    rgb: [251, 146, 60],
  },
  {
    id: "P57",
    perlerCode: "P57",
    hamaCode: "H04",
    artkalCode: "S07",
    nameTh: "ส้มคอรัลสดใส",
    nameEn: "Coral Orange",
    hex: "#F97316",
    rgb: [249, 115, 22],
  },
  {
    id: "P05",
    perlerCode: "P05",
    hamaCode: "H05",
    artkalCode: "S08",
    nameTh: "แดงทับทิม",
    nameEn: "Cherry Red",
    hex: "#EF4444",
    rgb: [239, 68, 68],
  },
  {
    id: "P79",
    perlerCode: "P79",
    hamaCode: "H06",
    artkalCode: "S14",
    nameTh: "ชมพูบับเบิลกัม",
    nameEn: "Bubblegum Pink",
    hex: "#EC4899",
    rgb: [236, 72, 153],
  },
  {
    id: "P06",
    perlerCode: "P06",
    hamaCode: "H44",
    artkalCode: "S39",
    nameTh: "ชมพูพาสเทล",
    nameEn: "Pastel Pink",
    hex: "#F9A8D4",
    rgb: [249, 168, 212],
  },
  {
    id: "P54",
    perlerCode: "P54",
    hamaCode: "H45",
    artkalCode: "S18",
    nameTh: "ม่วงลาเวนเดอร์",
    nameEn: "Pastel Lavender",
    hex: "#C084FC",
    rgb: [192, 132, 252],
  },
  {
    id: "P92",
    perlerCode: "P92",
    hamaCode: "H46",
    artkalCode: "S24",
    nameTh: "ฟ้าเทอร์ควอยซ์",
    nameEn: "Turquoise",
    hex: "#06B6D4",
    rgb: [6, 182, 212],
  },
  {
    id: "P08",
    perlerCode: "P08",
    hamaCode: "H09",
    artkalCode: "S22",
    nameTh: "ฟ้าสดใส",
    nameEn: "Sky Blue",
    hex: "#38BDF8",
    rgb: [56, 189, 248],
  },
  {
    id: "P53",
    perlerCode: "P53",
    hamaCode: "H47",
    artkalCode: "S31",
    nameTh: "เขียวมินต์พาสเทล",
    nameEn: "Pastel Mint",
    hex: "#34D399",
    rgb: [52, 211, 153],
  },
  {
    id: "P61",
    perlerCode: "P61",
    hamaCode: "H10",
    artkalCode: "S33",
    nameTh: "เขียวกีวีสด",
    nameEn: "Kiwi Lime",
    hex: "#22C55E",
    rgb: [34, 197, 94],
  },
  {
    id: "P21",
    perlerCode: "P21",
    hamaCode: "H21",
    artkalCode: "S10",
    nameTh: "น้ำตาลโกโก้",
    nameEn: "Cocoa Brown",
    hex: "#92400E",
    rgb: [146, 64, 14],
  },
  {
    id: "P17",
    perlerCode: "P17",
    hamaCode: "H17",
    artkalCode: "S11",
    nameTh: "เทาอ่อนสโตน",
    nameEn: "Light Gray",
    hex: "#94A3B8",
    rgb: [148, 163, 184],
  },
  {
    id: "P18",
    perlerCode: "P18",
    hamaCode: "H18",
    artkalCode: "S12",
    nameTh: "ดำสนิท",
    nameEn: "Jet Black",
    hex: "#0F172A",
    rgb: [15, 23, 42],
  },
];

export const BEAD_COLOR_MAP = new Map<string, BeadColorSpec>(
  BEAD_COLORS.map((c) => [c.id, c])
);

export const TUTORIAL_STEPS: TutorialStepDetail[] = [
  {
    step: 1,
    title: "เตรียมอุปกรณ์และเลือกแบบ",
    shortLabel: "เตรียมอุปกรณ์",
    tools: [
      "เม็ดบีด 5 มม. หรือมินิ 2.6 มม.",
      "แผ่นแม่พิมพ์ (Pegboard)",
      "คีมคีบ (Tweezers)",
      "กระดาษรองรีด / กระดาษไข",
      "เตารีดโหมดแห้ง (ห้ามใส่น้ำ/ไอน้ำ)",
      "หนังสือหนาสำหรับกดทับ",
    ],
    description:
      "จัดโต๊ะทำงานให้เรียบ มีแสงสว่างเพียงพอ และคัดแยกสีเม็ดบีดใส่กล่องแบ่งช่องให้หยิบง่าย พร้อมเลือกแพทเทิร์นที่ต้องการบนกระดาน 3D ก่อนลงมือวาง",
    bulletSteps: [
      "เช็ดพื้นโต๊ะให้เรียบและทนความร้อน พร้อมโคมไฟสว่างเพียงพอ",
      "เตรียมเม็ดบีดขนาด 5 มม. (หรือ 2.6 มม.) แยกสีลงกล่องแบ่งช่อง",
      "วางแผ่นแม่พิมพ์ (Pegboard), คีมคีบปลายแหลม และกระดาษไขให้ใกล้มือ",
      "ตรวจเตารีดให้แน่ใจว่าเทน้ำออกหมดแล้วและปิดระบบไอน้ำสนิท",
    ],
    tip: "ตรวจให้แน่ใจว่าถาดแม่พิมพ์วางบนพื้นแข็งเรียบ และคัดแยกเม็ดบีดสีที่ต้องใช้จริงตามตารางสเปกสีด้านล่างไว้ล่วงหน้า",
    warning: "ห้ามเติมน้ำในเตารีดเด็ดขาด เพราะไอน้ำและความชื้นจะทำให้กระดาษไขเปื่อยและเม็ดบีดหลอมไม่สม่ำเสมอ",
    visualType: "prep",
    accentHex: "#FACC15",
  },
  {
    step: 2,
    title: "วางเม็ดบีดลงบนแม่พิมพ์",
    shortLabel: "วางเม็ดบีด",
    tools: ["แผ่นแม่พิมพ์ (Pegboard)", "คีมคีบปลายแหลม", "เทปกาวกระดาษ (สำหรับลายใหญ่)"],
    description:
      "วางจากกรอบนอกหรือตรงกลาง ไล่ทีละสีหรือทีละแถวด้วยคีมคีบ ตรวจเช็กให้ทุกเม็ดตั้งตรงและครบช่อง",
    bulletSteps: [
      "ใช้คีมคีบหยิบเม็ดบีดสวมลงบนหมุดพลาสติกทีละเม็ดตามตารางลาย",
      "เริ่มวางจากขอบโครงนอกหรือจุดศูนย์กลางเพื่อลดโอกาสวางคลาดแถว",
      "สังเกตหมุดพลาสติกในช่องที่ว่างเพื่อตรวจเช็กความครบถ้วนของรูปทรง",
      "หากเป็นลายใหญ่เกิน 15×15 แปะเทปกาวกระดาษแล้วยกออกจากถาดก่อนรีด",
    ],
    tip: "สำหรับลายขนาดใหญ่ แนะนำให้ใช้เทปกาวกระดาษ (Masking Tape) แปะยึดด้านบนแล้วยกออกจากถาดก่อนรีด เพื่อป้องกันความร้อนทำให้แผ่นแม่พิมพ์บิดงอ",
    warning: "อย่ากดคีมแรงเกินไปจนเม็ดบีดข้างเคียงกระเด็นหลุดออกจากหมุดพลาสติก",
    visualType: "place",
    accentHex: "#06B6D4",
  },
  {
    step: 3,
    title: "วางกระดาษรองรีด",
    shortLabel: "ปูกระดาษรอง",
    tools: ["กระดาษรองรีด Perler / กระดาษไขทนความร้อน"],
    description:
      "ปูกระดาษรองรีดหรือกระดาษไขให้คลุมทั่วทั้งชิ้นงานโดยเหลือขอบยื่นออกมาโดยรอบ เพื่อไม่ให้หน้าเตารีดสัมผัสเม็ดบีดพลาสติกโดยตรง",
    bulletSteps: [
      "ตัดกระดาษรองรีดให้ใหญ่กว่าขนาดลายอย่างน้อยด้านละ 3–5 ซม.",
      "ค่อยๆ หย่อนแผ่นกระดาษลงทับเม็ดบีดในแนวตรง ไม่ไถลกระดาษไปด้านข้าง",
      "ใช้ปลายนิ้วแตะมุมกระดาษเบาๆ ก่อนวางเตารีดเพื่อกันกระดาษเลื่อน",
    ],
    tip: "วางกระดาษอย่างแผ่วเบาและกดปลายมุมไว้เล็กน้อย กันลมหรือขอบกระดาษเกี่ยวเม็ดบีดล้ม",
    warning: "ห้ามวางเตารีดลงบนเม็ดบีดโดยไม่มีกระดาษรองเด็ดขาด เพราะพลาสติกจะละลายติดหน้าเตารีดทันที",
    visualType: "paper",
    accentHex: "#EC4899",
  },
  {
    step: 4,
    title: "รีดด้วยเตารีดให้เม็ดบีดละลายติดกัน",
    shortLabel: "รีดให้ละลาย",
    tools: ["เตารีดไฟฟ้า (โหมดแห้ง ~150–180°C)"],
    description:
      "ตั้งความร้อนปานกลาง–สูง (โหมด Cotton/Wool หรือ ~150–180°C ปิดไอน้ำสนิท) กดเบาๆ แล้ววนเป็นวงกลมช้าๆ สม่ำเสมอ 10–20 วินาทีต่อจุด เลือกได้ทั้งแบบเห็นรูเล็กน้อย (Classic Pixel) หรือปิดสนิทเรียบเนียน (Flat Melt)",
    bulletSteps: [
      "อุ่นเตารีดแบบแห้งที่ระดับปานกลาง–สูง (~150–180°C)",
      "วางทาบเบาๆ โดยไม่กดน้ำหนักมาก วนเป็นวงกลมช้าๆ 10–20 วินาที",
      "รีดจนเห็นรูตรงกลางเล็กลง (Classic Pixel) หรือรีดซ้ำให้รูเชื่อมสนิท (Flat Melt)",
      "สังเกตสีเม็ดบีดที่ทะลุผ่านกระดาษไขว่าเชื่อมติดกันครบทุกเม็ดแล้ว",
    ],
    tip: "สังเกตสีเม็ดบีดที่ทะลุผ่านกระดาษไข เมื่อขอบวงกลมเริ่มเชื่อมติดกันทั่วแผ่นถือว่าได้ที่แล้ว",
    warning: "ระวังความร้อนจากหน้าเตารีดและชิ้นงานที่เพิ่งรีดเสร็จ เด็กควรมีผู้ใหญ่ดูแลอย่างใกล้ชิด",
    visualType: "iron",
    accentHex: "#F97316",
  },
  {
    step: 5,
    title: "ทับด้วยของหนักและรอให้เย็นตัว",
    shortLabel: "ทับให้เย็น",
    tools: ["หนังสือปกแข็งหนา", "พื้นผิวโต๊ะเรียบ"],
    description:
      "ยกชิ้นงานพร้อมกระดาษไปวางบนพื้นเรียบ วางหนังสือหนาทับทันทีเพื่อป้องกันการโค้งงอ รอให้เย็นสนิท 3–5 นาทีแล้วค่อยลอกกระดาษออก หากต้องการความแข็งแรงให้พลิกรีดอีกด้านและทับให้เย็นซ้ำ",
    bulletSteps: [
      "เลื่อนชิ้นงานที่ยังติดกระดาษไขไปวางบนพื้นโต๊ะเรียบแข็ง",
      "วางหนังสือปกแข็งหนาหรือแผ่นกดทับน้ำหนักสม่ำเสมอลงไปทันที",
      "รอให้พลาสติกเย็นตัวสนิท 3–5 นาทีก่อนลอกกระดาษไขออก",
      "หากต้องการความแข็งแรงสองด้าน ให้พลิกรีดอีกด้านแล้วทับให้เย็นซ้ำ",
    ],
    tip: "การทับทันทีขณะที่พลาสติกยังอุ่นอยู่จะทำให้ชิ้นงานแบนสนิท ไม่บิดเป็นคลื่น",
    warning: "ห้ามลอกกระดาษไขออกขณะที่เม็ดบีดยังร้อนนิ่ม เพราะชิ้นงานอาจยืดเสียรูปหรือหลุดออกจากกัน",
    visualType: "flip",
    accentHex: "#10B981",
  },
  {
    step: 6,
    title: "แกะออกจากแม่พิมพ์และเก็บรายละเอียด",
    shortLabel: "เสร็จสมบูรณ์",
    tools: ["ห่วงพวงกุญแจ / แม่เหล็ก / กาวงานฝีมือ"],
    description:
      "เช็กจุดที่เม็ดบีดติดไม่แน่น ถ้ามีให้วางกระดาษรองแล้วกดปลายเตารีดซ้ำเฉพาะจุด 5–10 วินาที จากนั้นแกะออกจากถาด นำไปทำพวงกุญแจ แม่เหล็กติดตู้เย็น หรือที่รองแก้วได้ทันที",
    bulletSteps: [
      "ยกแผ่นเม็ดบีดที่เย็นสนิทขึ้นจากถาดแม่พิมพ์อย่างเบามือ",
      "ตรวจขอบรอบด้าน หากจุดใดยังไม่เชื่อมแน่นให้ปูกระดาษแล้วกดซ้ำ 5–10 วินาที",
      "คล้องห่วงโซ่พวงกุญแจในรูมุมชิ้นงาน หรือติดแม่เหล็กด้านหลังเพื่อใช้งาน",
    ],
    tip: "หลังใช้งานสามารถเช็ดกระดาษรองรีดเก็บไว้ใช้ซ้ำได้หลายครั้งจนกว่ากระดาษจะยับหรือมีรอยไหม้",
    warning: "หากชิ้นงานยังมีรอยแยกเล็กน้อย อย่าฝืนงอแผ่น ให้ใช้กระดาษไขรองรีดซ้ำเฉพาะจุดก่อน",
    visualType: "finish",
    accentHex: "#A855F7",
  },
];

export const FESTIVE_THEMES: Record<FestiveThemeId, FestiveThemeSpec> = {
  newyear: {
    id: "newyear",
    labelTh: "คริสต์มาส / ปีใหม่",
    labelEn: "Christmas & New Year",
    badgeEmoji: "🎄",
    gradientClass: "from-[#EAF0FF] via-[#DFE8FF] to-[#D3DFFE]",
    accentHexes: ["#E11D48", "#F59E0B", "#0284C7", "#7C3AED"],
    motifs: [
      {
        title: "ต้นคริสต์มาส",
        matrix: [
          ["", "", "#FDE047", "", ""],
          ["", "#22C55E", "#22C55E", "#22C55E", ""],
          ["#22C55E", "#EF4444", "#22C55E", "#FDE047", "#22C55E"],
          ["", "", "#92400E", "", ""],
        ],
      },
      {
        title: "กล่องของขวัญ",
        matrix: [
          ["", "#FDE047", "", "#FDE047", ""],
          ["#EF4444", "#FDE047", "#EF4444", "#FDE047", "#EF4444"],
          ["#EF4444", "#FDE047", "#EF4444", "#FDE047", "#EF4444"],
          ["#EF4444", "#EF4444", "#EF4444", "#EF4444", "#EF4444"],
        ],
      },
    ],
  },
  cny: {
    id: "cny",
    labelTh: "ตรุษจีน",
    labelEn: "Chinese New Year",
    badgeEmoji: "🏮",
    gradientClass: "from-[#FFFDF8] via-[#FFF1E6] to-[#FFE4D6]",
    accentHexes: ["#EF4444", "#F59E0B", "#FDE047", "#FB7185"],
    motifs: [
      {
        title: "โคมแดงมงคล",
        matrix: [
          ["", "", "#FDE047", "", ""],
          ["", "#EF4444", "#FDE047", "#EF4444", ""],
          ["#EF4444", "#EF4444", "#FDE047", "#EF4444", "#EF4444"],
          ["", "#EF4444", "#FDE047", "#EF4444", ""],
          ["", "", "#FDE047", "", ""],
        ],
      },
      {
        title: "ทองแท่ง",
        matrix: [
          ["", "#FDE047", "#FDE047", "#FDE047", ""],
          ["#FB923C", "#FDE047", "#FEF3C7", "#FDE047", "#FB923C"],
          ["", "#FB923C", "#FB923C", "#FB923C", ""],
        ],
      },
    ],
  },
  songkran: {
    id: "songkran",
    labelTh: "สงกรานต์",
    labelEn: "Songkran Splash",
    badgeEmoji: "💦",
    gradientClass: "from-[#F5FCFF] via-[#E5F7FF] to-[#D4F0FF]",
    accentHexes: ["#06B6D4", "#38BDF8", "#60A5FA", "#34D399"],
    motifs: [
      {
        title: "หยดน้ำสงกรานต์",
        matrix: [
          ["", "", "#38BDF8", "", ""],
          ["", "#38BDF8", "#FFFFFF", "#06B6D4", ""],
          ["#06B6D4", "#38BDF8", "#06B6D4", "#06B6D4", "#38BDF8"],
          ["", "#06B6D4", "#06B6D4", "#06B6D4", ""],
        ],
      },
      {
        title: "ดอกมะลิ & พวงมาลัย",
        matrix: [
          ["", "#FDE047", "#FFFFFF", "#FDE047", ""],
          ["#34D399", "#FFFFFF", "#FDE047", "#FFFFFF", "#34D399"],
          ["", "#34D399", "#EC4899", "#34D399", ""],
        ],
      },
    ],
  },
  loykrathong: {
    id: "loykrathong",
    labelTh: "ลอยกระทง",
    labelEn: "Loy Krathong",
    badgeEmoji: "🪷",
    gradientClass: "from-[#F4F7FF] via-[#E6EDFF] to-[#DBE4FE]",
    accentHexes: ["#F59E0B", "#FDE047", "#38BDF8", "#F472B6"],
    motifs: [
      {
        title: "โคมลอยทอง",
        matrix: [
          ["", "#F59E0B", "#FDE047", "#F59E0B", ""],
          ["#F59E0B", "#FDE047", "#FEF3C7", "#FDE047", "#F59E0B"],
          ["", "#F59E0B", "#FDE047", "#F59E0B", ""],
          ["", "", "#F97316", "", ""],
        ],
      },
      {
        title: "กระทงดอกบัว",
        matrix: [
          ["", "", "#FDE047", "", ""],
          ["", "#F472B6", "#F9A8D4", "#F472B6", ""],
          ["#34D399", "#22C55E", "#34D399", "#22C55E", "#34D399"],
        ],
      },
    ],
  },
  valentine: {
    id: "valentine",
    labelTh: "วาเลนไทน์",
    labelEn: "Valentine's",
    badgeEmoji: "💖",
    gradientClass: "from-[#FFF9FB] via-[#FFECF3] to-[#FCE2EE]",
    accentHexes: ["#EC4899", "#F9A8D4", "#38BDF8", "#EF4444"],
    motifs: [
      {
        title: "หัวใจพาสเทล",
        matrix: [
          ["", "#EC4899", "", "#EC4899", ""],
          ["#EC4899", "#F9A8D4", "#EC4899", "#F9A8D4", "#EC4899"],
          ["", "#EC4899", "#F9A8D4", "#EC4899", ""],
          ["", "", "#EC4899", "", ""],
        ],
      },
      {
        title: "จดหมายรัก",
        matrix: [
          ["#FFFFFF", "#FFFFFF", "#EC4899", "#FFFFFF", "#FFFFFF"],
          ["#FFFFFF", "#F9A8D4", "#EF4444", "#F9A8D4", "#FFFFFF"],
          ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"],
        ],
      },
    ],
  },
  halloween: {
    id: "halloween",
    labelTh: "ฮาโลวีน",
    labelEn: "Halloween",
    badgeEmoji: "🎃",
    gradientClass: "from-[#F7F5FF] via-[#EDE9FE] to-[#E3DCFE]",
    accentHexes: ["#F97316", "#C084FC", "#0F172A", "#FDE047"],
    motifs: [
      {
        title: "ฟักทองแจ็ก",
        matrix: [
          ["", "", "#22C55E", "", ""],
          ["", "#F97316", "#F97316", "#F97316", ""],
          ["#F97316", "#FDE047", "#F97316", "#FDE047", "#F97316"],
          ["#F97316", "#0F172A", "#FDE047", "#0F172A", "#F97316"],
        ],
      },
      {
        title: "ผีน้อยมินิมอล",
        matrix: [
          ["", "#FFFFFF", "#FFFFFF", "#FFFFFF", ""],
          ["#FFFFFF", "#0F172A", "#FFFFFF", "#0F172A", "#FFFFFF"],
          ["#FFFFFF", "#FFFFFF", "#C084FC", "#FFFFFF", "#FFFFFF"],
          ["#FFFFFF", "", "#FFFFFF", "", "#FFFFFF"],
        ],
      },
    ],
  },
};

/**
 * Automatically selects the seasonal theme based on current calendar month.
 */
export function getSeasonalThemeByMonth(date = new Date()): FestiveThemeId {
  const month = date.getMonth(); // 0 = Jan ... 11 = Dec
  const day = date.getDate();
  if (month === 11 || month === 0) return "newyear";
  if (month === 1) return day >= 13 && day <= 18 ? "valentine" : "cny";
  if (month === 3) return "songkran";
  if (month === 9) return "halloween";
  if (month === 10) return "loykrathong";
  return "songkran";
}

export function createRainbowHeartPattern15(): BeadPattern {
  const rows = [
    "...............",
    "..KKKK...KKKK..",
    ".KPPPPK.KPPPPK.",
    "KPPWWPPKPPYYPPK",
    "KPPWWPPPPYYYYPK",
    "KPPPPPPPPTTTTPK",
    "KPPPPMMMMTTTTPK",
    ".KPPPMMMMTTTPK.",
    "..KPPPMMTTTPK..",
    "...KPPPMTTPK...",
    "....KPPPTPK....",
    ".....KPPPK.....",
    "......KPK......",
    ".......K.......",
    "...............",
  ];
  const map: Record<string, string> = {
    ".": "",
    K: "P18",
    P: "P79",
    W: "P01",
    Y: "P03",
    T: "P92",
    M: "P53",
  };
  return {
    name: "หัวใจแคนดี้พาสเทล 15×15",
    width: 15,
    height: 15,
    grid: rows.map((r) => r.split("").map((ch) => map[ch] ?? "")),
  };
}

export const DEFAULT_PATTERN: BeadPattern = createRainbowHeartPattern15();

export function computeBeadStats(
  pattern: BeadPattern,
  includeSpare10Pct: boolean
): {
  items: BeadColorCountItem[];
  totalBeads: number;
  totalWithSpare: number;
  recommendedBoard: string;
} {
  const counts = new Map<string, number>();
  let totalBeads = 0;

  for (const row of pattern.grid) {
    for (const cell of row) {
      if (cell && BEAD_COLOR_MAP.has(cell)) {
        counts.set(cell, (counts.get(cell) || 0) + 1);
        totalBeads += 1;
      }
    }
  }

  const items: BeadColorCountItem[] = Array.from(counts.entries())
    .map(([colorId, count]) => {
      const spec = BEAD_COLOR_MAP.get(colorId)!;
      const countWithSpare = includeSpare10Pct ? Math.ceil(count * 1.1) : count;
      const percentage = totalBeads > 0 ? Math.round((count / totalBeads) * 1000) / 10 : 0;
      return { spec, count, countWithSpare, percentage };
    })
    .sort((a, b) => b.count - a.count);

  const totalWithSpare = items.reduce((sum, item) => sum + item.countWithSpare, 0);
  const maxDim = Math.max(pattern.width, pattern.height);
  const recommendedBoard =
    maxDim <= 14
      ? "ถาดจัตุรัสขนาดเล็ก 14×14 ปุ่ม (1 แผ่น)"
      : maxDim <= 29
      ? "ถาดมาตรฐาน 29×29 ปุ่ม (14.5×14.5 ซม. 1 แผ่น)"
      : "ถาดมาตรฐาน 29×29 ปุ่ม ต่อขยาย 2–4 แผ่น";

  return { items, totalBeads, totalWithSpare, recommendedBoard };
}

export function formatShoppingListText(
  pattern: BeadPattern,
  items: BeadColorCountItem[],
  includeSpare10Pct: boolean
): string {
  const total = items.reduce((sum, i) => sum + i.countWithSpare, 0);
  const lines = [
    `📦 รายการสั่งซื้อเม็ดบีด: ${pattern.name} (${pattern.width}×${pattern.height})`,
    includeSpare10Pct ? "รวมเผื่อสำรอง +10% แล้ว" : "จำนวนพอดีตามแบบ",
    "--------------------------------",
    ...items.map(
      (i) =>
        `• [${i.spec.perlerCode}/${i.spec.hamaCode}] ${i.spec.nameTh} (${i.spec.nameEn}) — ${i.countWithSpare} เม็ด (${i.spec.hex})`
    ),
    "--------------------------------",
    `รวมทั้งหมด: ${total} เม็ด`,
  ];
  return lines.join("\n");
}

/**
 * Escape CSV cells against RFC-4180 quoting and spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function sanitizeCsvCell(rawValue: string): string {
  const cleaned = String(rawValue ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\r\n]+/g, " ");
  const safeFormula = /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
  return `"${safeFormula.replace(/"/g, '""')}"`;
}

export function buildCsvExportContent(
  pattern: BeadPattern,
  items: BeadColorCountItem[],
  includeSpare10Pct: boolean
): string {
  const header = [
    "Pattern",
    "Standard_Code_Perler",
    "Hama_Code",
    "Artkal_Code",
    "Color_TH",
    "Color_EN",
    "Hex",
    "RGB",
    "Base_Count",
    includeSpare10Pct ? "Count_Plus_10Pct" : "Order_Count",
    "Share_Percent",
  ];
  const rows = items.map((i) => [
    sanitizeCsvCell(pattern.name),
    sanitizeCsvCell(i.spec.perlerCode),
    sanitizeCsvCell(i.spec.hamaCode),
    sanitizeCsvCell(i.spec.artkalCode),
    sanitizeCsvCell(i.spec.nameTh),
    sanitizeCsvCell(i.spec.nameEn),
    sanitizeCsvCell(i.spec.hex),
    sanitizeCsvCell(`rgb(${i.spec.rgb.join(", ")})`),
    sanitizeCsvCell(String(i.count)),
    sanitizeCsvCell(String(i.countWithSpare)),
    sanitizeCsvCell(`${i.percentage}%`),
  ]);
  return "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
