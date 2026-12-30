export type EditorialThemeId = "minimal-light" | "minimal-dark" | "christmas" | "newyear";

export interface EditorialThemeConfig {
  id: EditorialThemeId;
  label: string;
  labelTh: string;
  shortLabel: string;
  isDark: boolean;
  pageBg: string;
  cardBg: string;
  textPrimary: string;
  accentHex: string;
  secondaryAccentHex: string;
  swatches: [string, string, string];
  beadColors: string[];
  rippleColor: string;
}

export const EDITORIAL_THEME_STORAGE_KEY = "richshop_editorial_theme_v1";

export const EDITORIAL_THEMES: Record<EditorialThemeId, EditorialThemeConfig> = {
  "minimal-light": {
    id: "minimal-light",
    label: "Minimal Light",
    labelTh: "ขาวมินิมอล",
    shortLabel: "Light",
    isDark: false,
    pageBg: "#FFFFFF",
    cardBg: "#F7F7F7",
    textPrimary: "#111111",
    accentHex: "#111111",
    secondaryAccentHex: "#525252",
    swatches: ["#FFFFFF", "#D4D4D8", "#111111"],
    beadColors: ["#F4F4F5", "#E4E4E7", "#D4D4D8", "#A1A1AA", "#27272A"],
    rippleColor: "rgba(17, 17, 17, 0.22)",
  },
  "minimal-dark": {
    id: "minimal-dark",
    label: "Minimal Dark",
    labelTh: "ดำมินิมอล",
    shortLabel: "Dark",
    isDark: true,
    pageBg: "#0A0A0A",
    cardBg: "#161616",
    textPrimary: "#F5F5F5",
    accentHex: "#F5F5F5",
    secondaryAccentHex: "#A3A3A3",
    swatches: ["#0A0A0A", "#3F3F46", "#F5F5F5"],
    beadColors: ["#27272A", "#3F3F46", "#52525B", "#A1A1AA", "#F4F4F5"],
    rippleColor: "rgba(245, 245, 245, 0.24)",
  },
  christmas: {
    id: "christmas",
    label: "Christmas",
    labelTh: "คริสต์มาส",
    shortLabel: "Xmas",
    isDark: false,
    pageBg: "#FFFFFF",
    cardBg: "#F7F7F7",
    textPrimary: "#111111",
    accentHex: "#C92A2A",
    secondaryAccentHex: "#1B5E3C",
    swatches: ["#FFFFFF", "#C92A2A", "#1B5E3C"],
    beadColors: ["#F5F5F4", "#E5E7EB", "#C92A2A", "#1B5E3C", "#D4AF37", "#1F2937"],
    rippleColor: "rgba(201, 42, 42, 0.26)",
  },
  newyear: {
    id: "newyear",
    label: "New Year",
    labelTh: "ปีใหม่",
    shortLabel: "NYE",
    isDark: true,
    pageBg: "#0C0C0E",
    cardBg: "#161619",
    textPrimary: "#F5F5F5",
    accentHex: "#D4AF37",
    secondaryAccentHex: "#E5E5E5",
    swatches: ["#0C0C0E", "#D4AF37", "#E5E5E5"],
    beadColors: ["#D4AF37", "#EBD07C", "#E5E5E5", "#A1A1AA", "#27272A"],
    rippleColor: "rgba(212, 175, 55, 0.34)",
  },
};

export const EDITORIAL_THEME_ORDER: EditorialThemeId[] = [
  "minimal-light",
  "minimal-dark",
  "christmas",
  "newyear",
];

export function isValidEditorialTheme(value: string | null | undefined): value is EditorialThemeId {
  return Boolean(value && value in EDITORIAL_THEMES);
}

export function loadSavedTheme(): EditorialThemeId {
  if (typeof window === "undefined") return "minimal-light";
  try {
    const param = new URLSearchParams(window.location.search).get("theme");
    if (isValidEditorialTheme(param)) return param;
    const stored = window.localStorage.getItem(EDITORIAL_THEME_STORAGE_KEY);
    if (isValidEditorialTheme(stored)) return stored;
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return "minimal-light";
}

export function applyThemeToDocument(themeId: EditorialThemeId): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", themeId);
  try {
    window.localStorage.setItem(EDITORIAL_THEME_STORAGE_KEY, themeId);
  } catch {
    // Ignore private-mode storage errors
  }
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
