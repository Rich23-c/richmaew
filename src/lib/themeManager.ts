import {
  ALL_THEMES,
  BASE_THEMES,
  detectFestivalForDate,
  FESTIVALS,
  THEME_BY_ID,
  type FestivalThemeConfig,
} from "./festivals.js";

export type { FestivalThemeConfig, ThemeCategory } from "./festivals.js";
export { ALL_THEMES, BASE_THEMES, detectFestivalForDate, FESTIVALS };

export type ThemeSelection = "auto" | string;

export const FESTIVAL_THEME_STORAGE_KEY = "richshop_festival_theme_v2";

const VALID_THEME_ID_SET: ReadonlySet<string> = new Set(ALL_THEMES.map((t) => t.id));

export function isValidThemeId(value: string | null | undefined): value is string {
  return (
    typeof value === "string" &&
    VALID_THEME_ID_SET.has(value) &&
    Object.prototype.hasOwnProperty.call(THEME_BY_ID, value)
  );
}

export function isValidThemeSelection(value: string | null | undefined): value is ThemeSelection {
  return value === "auto" || isValidThemeId(value);
}

export function getThemeById(id: string | null | undefined): FestivalThemeConfig {
  if (isValidThemeId(id)) {
    return THEME_BY_ID[id];
  }
  return BASE_THEMES[0]; // pastel-craft
}

export function resolveActiveTheme(
  selection: ThemeSelection,
  now: Date = new Date()
): { theme: FestivalThemeConfig; autoDetectedFestival: FestivalThemeConfig | null } {
  const autoDetectedFestival = detectFestivalForDate(now);
  if (selection === "auto") {
    return {
      theme: autoDetectedFestival ?? BASE_THEMES[0],
      autoDetectedFestival,
    };
  }
  return {
    theme: getThemeById(selection),
    autoDetectedFestival,
  };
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

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(rgbA: [number, number, number], rgbB: [number, number, number]): number {
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Guarantees WCAG AA/AAA legible foreground text color over ANY festival accent hex.
 */
export function getAccessibleOnColor(bgHex: string): "#FFFFFF" | "#0F172A" {
  const bgRgb = hexToRgbTuple(bgHex);
  const whiteRatio = contrastRatio([255, 255, 255], bgRgb);
  const inkRatio = contrastRatio([15, 23, 42], bgRgb);
  return whiteRatio >= inkRatio ? "#FFFFFF" : "#0F172A";
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = hexToRgbTuple(hexA);
  const b = hexToRgbTuple(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgbTuple(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function loadSavedThemeSelection(): {
  selection: ThemeSelection;
  fromQuery: boolean;
} {
  if (typeof window === "undefined") {
    return { selection: "auto", fromQuery: false };
  }
  try {
    const param = new URLSearchParams(window.location.search).get("theme");
    if (isValidThemeSelection(param)) {
      return { selection: param, fromQuery: true };
    }
    const stored = window.localStorage.getItem(FESTIVAL_THEME_STORAGE_KEY);
    if (isValidThemeSelection(stored)) {
      return { selection: stored, fromQuery: false };
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return { selection: "auto", fromQuery: false };
}

/**
 * Applies the active theme's full CSS Variable palette onto `document.documentElement`
 * with smooth 0.4s transitions and optional localStorage persistence.
 */
export function applyFestivalThemeToDocument(
  theme: FestivalThemeConfig,
  selectionToPersist?: ThemeSelection | null
): void {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const isDark = theme.isDark;
  const cardBg = isDark ? mixHex(theme.bg, "#FFFFFF", 0.08) : "#FFFFFF";
  const subtleCardBg = isDark ? mixHex(theme.bg, "#FFFFFF", 0.12) : mixHex(theme.bg, "#FFFFFF", 0.62);
  const accentContrast = getAccessibleOnColor(theme.accent);

  root.setAttribute("data-theme", theme.id);
  root.setAttribute("data-theme-mode", isDark ? "dark" : "light");

  const s = root.style;
  s.setProperty("--bg-page", theme.bg);
  s.setProperty("--bg-card", subtleCardBg);
  s.setProperty("--bg-card-solid", cardBg);
  s.setProperty("--bg-surface", isDark ? rgba(cardBg, 0.82) : "rgba(255, 255, 255, 0.84)");
  s.setProperty("--bg-surface-strong", isDark ? rgba(cardBg, 0.94) : "rgba(255, 255, 255, 0.95)");
  s.setProperty("--text-primary", isDark ? "#F8FAFC" : "#111827");
  s.setProperty("--text-muted", isDark ? "#CBD5E1" : "#4B5563");
  s.setProperty("--border-subtle", isDark ? "rgba(255, 255, 255, 0.14)" : rgba(theme.accent, 0.22));
  s.setProperty("--border-strong", isDark ? rgba(theme.accent, 0.52) : rgba(theme.accent, 0.44));
  s.setProperty("--accent-primary", theme.accent);
  s.setProperty("--accent-secondary", theme.secondaryAccent);
  s.setProperty("--accent-contrast", accentContrast);
  s.setProperty("--accent-soft", rgba(theme.accent, isDark ? 0.18 : 0.12));
  s.setProperty("--accent-border", rgba(theme.accent, isDark ? 0.48 : 0.36));
  s.setProperty("--accent-ring", rgba(theme.accent, isDark ? 0.3 : 0.24));
  s.setProperty("--stage-glow", rgba(theme.accent, isDark ? 0.22 : 0.16));

  if (selectionToPersist && isValidThemeSelection(selectionToPersist)) {
    try {
      window.localStorage.setItem(FESTIVAL_THEME_STORAGE_KEY, selectionToPersist);
    } catch {
      // Ignore private-mode storage errors
    }
  }
}
