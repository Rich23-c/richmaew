export type ThemeCategory = "base" | "thai" | "global" | "chinese";

export interface FestivalThemeConfig {
  id: string;
  category: ThemeCategory;
  name: string;
  subtitle?: string;
  dateLabel: string;
  emoji: string;
  greeting: string;
  bg: string;
  accent: string;
  secondaryAccent: string;
  beads: string[];
  items: string[];
  spriteKeys: string[];
  isDark: boolean;
}

export declare const BASE_THEMES: FestivalThemeConfig[];
export declare const FESTIVALS: FestivalThemeConfig[];
export declare const ALL_THEMES: FestivalThemeConfig[];
export declare const THEME_BY_ID: Record<string, FestivalThemeConfig>;
export declare function detectFestivalForDate(date?: Date): FestivalThemeConfig | null;
