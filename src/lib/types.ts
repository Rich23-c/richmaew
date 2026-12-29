export type FestiveThemeId =
  | "newyear"
  | "christmas"
  | "cny"
  | "valentine"
  | "songkran"
  | "halloween"
  | "loykrathong"
  | "default";

export type SeasonalThemeSelection = "auto" | FestiveThemeId;

export type StepVisualType = "prep" | "place" | "paper" | "iron" | "flip" | "finish";

export type ColorToneTheme = "pastel" | "rainbow" | "warm" | "christmas" | "halloween";

export interface BeadColorSpec {
  id: string;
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
  grid: string[][];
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
  bulletSteps: string[];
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
  dateRangeLabelTh: string;
  isDarkSky: boolean;
  gradientClass: string;
  accentHexes: string[];
  motifs: Array<{
    title: string;
    matrix: string[][];
  }>;
}

export interface AssistantChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  pattern?: BeadPattern;
  createdAt: string;
}
