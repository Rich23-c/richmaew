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
    beadColors: ["#D4D4D8", "#A1A1AA", "#71717A", "#3F3F46", "#18181B"],
    rippleColor: "rgba(17, 17, 17, 0.24)",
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
    beadColors: ["#52525B", "#71717A", "#A1A1AA", "#D4D4D8", "#F4F4F5"],
    rippleColor: "rgba(245, 245, 245, 0.26)",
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
    beadColors: ["#D4D4D8", "#A1A1AA", "#C92A2A", "#1B5E3C", "#D4AF37", "#1F2937"],
    rippleColor: "rgba(201, 42, 42, 0.28)",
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
    beadColors: ["#D4AF37", "#EBD07C", "#E5E5E5", "#A1A1AA", "#71717A"],
    rippleColor: "rgba(212, 175, 55, 0.34)",
  },
};

export const EDITORIAL_THEME_ORDER: EditorialThemeId[] = [
  "minimal-light",
  "minimal-dark",
  "christmas",
  "newyear",
];

const VALID_THEME_SET: ReadonlySet<string> = new Set(EDITORIAL_THEME_ORDER);

export function isValidEditorialTheme(value: string | null | undefined): value is EditorialThemeId {
  return (
    typeof value === "string" &&
    VALID_THEME_SET.has(value) &&
    Object.prototype.hasOwnProperty.call(EDITORIAL_THEMES, value)
  );
}

export function getEditorialTheme(themeId: string | null | undefined): EditorialThemeConfig {
  return isValidEditorialTheme(themeId)
    ? EDITORIAL_THEMES[themeId]
    : EDITORIAL_THEMES["minimal-light"];
}

export function loadSavedTheme(): { theme: EditorialThemeId; fromQuery: boolean } {
  if (typeof window === "undefined") {
    return { theme: "minimal-light", fromQuery: false };
  }
  try {
    const param = new URLSearchParams(window.location.search).get("theme");
    if (isValidEditorialTheme(param)) {
      return { theme: param, fromQuery: true };
    }
    const stored = window.localStorage.getItem(EDITORIAL_THEME_STORAGE_KEY);
    if (isValidEditorialTheme(stored)) {
      return { theme: stored, fromQuery: false };
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return { theme: "minimal-light", fromQuery: false };
}

export function applyThemeToDocument(themeId: EditorialThemeId, persist = true): void {
  if (typeof document === "undefined") return;
  const safeTheme: EditorialThemeId = isValidEditorialTheme(themeId) ? themeId : "minimal-light";
  document.documentElement.setAttribute("data-theme", safeTheme);
  if (persist) {
    try {
      window.localStorage.setItem(EDITORIAL_THEME_STORAGE_KEY, safeTheme);
    } catch {
      // Ignore private-mode storage errors
    }
  }
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  const full = /^[0-9a-fA-F]{3}$/.test(clean)
    ? clean
        .split("")
        .map((c) => c + c)
        .join("")
    : /^[0-9a-fA-F]{6}$/.test(clean)
      ? clean
      : "111111";
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
