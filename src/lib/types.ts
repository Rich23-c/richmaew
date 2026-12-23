export type FestiveThemeId = "newyear" | "valentine" | "cny" | "songkran" | "halloween";

export type StepVisualType = "prep" | "place" | "paper" | "iron" | "flip" | "finish";

export interface BeadColorSpec {
  id: string; // Primary Perler-style code e.g. "P01"
  perlerCode: string;
  hamaCode: string;
  artkalCode: string;
  nameTh: string;
  nameEn: string;
  hex: string;
  rgb: [number, number, number];
}

export interface BeadPattern {
  name: string;
  width: number;
  height: number;
  grid: string[][]; // Empty string "" = empty peg; otherwise color id like "P79"
}

export interface BeadColorCountItem {
  spec: BeadColorSpec;
  count: number;
  countWithSpare: number;
  percentage: number;
}

export interface TutorialStepDetail {
  step: number;
  title: string;
  shortLabel: string;
  tools: string[];
  description: string;
  tip: string;
  warning?: string;
  visualType: StepVisualType;
  accentHex: string;
}

export interface FestiveThemeSpec {
  id: FestiveThemeId;
  labelTh: string;
  labelEn: string;
  badgeEmoji: string;
  gradientClass: string;
  accentHexes: string[];
  motifs: Array<{
    title: string;
    matrix: string[][]; // grid of hex or ""
  }>;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  pattern?: BeadPattern;
  mode?: "gemini" | "demo";
  createdAt: string;
}
