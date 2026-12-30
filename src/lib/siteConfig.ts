import { TUTORIAL_STEPS } from "./perlerData";
import { isValidThemeSelection, type ThemeSelection } from "./themeManager";

export const ADMIN_CONFIG_STORAGE_KEY = "richshop_admin_config";
export const LOCAL_ANALYTICS_STORAGE_KEY = "richshop_local_analytics_v1";
export const ADMIN_SESSION_STORAGE_KEY = "richshop_admin_session_v1";
export const ADMIN_UI_DARK_STORAGE_KEY = "richshop_admin_ui_dark_v1";

/**
 * Configurable 4–6 digit Admin Studio Lock Screen PIN.
 * Change this value in code to update the lock PIN across deployments.
 */
export const ADMIN_STUDIO_PIN = "2525";

export type BeadDensityLevel = "low" | "medium" | "high";
export type AnnouncementStyle = "monochrome" | "theme";

export interface StepOverride {
  step: number;
  title: string;
  description: string;
  imageUrl: string;
}

export interface SiteAdminConfig {
  version: 1;
  updatedAt: string;
  festivalOverride: ThemeSelection;
  beads: {
    density: BeadDensityLevel;
    gravity: number;
    showSprites: boolean;
  };
  announcement: {
    enabled: boolean;
    text: string;
    style: AnnouncementStyle;
  };
  steps: StepOverride[];
  timer: {
    midiSec: number;
    miniSec: number;
    completeMessage: string;
  };
  features: {
    fallingBeads: boolean;
    asmrMode: boolean;
    ironingTimer: boolean;
    themePicker: boolean;
  };
  maintenance: {
    enabled: boolean;
    message: string;
    returnTime: string;
  };
}

export interface LocalAnalyticsData {
  pageViews: number;
  timerStarts: number;
  themeCounts: Record<string, number>;
  lastUpdated: string;
}

export function getDefaultStepOverrides(): StepOverride[] {
  return TUTORIAL_STEPS.map((s) => ({
    step: s.step,
    title: s.title,
    description: s.description,
    imageUrl: "",
  }));
}

export const DEFAULT_SITE_CONFIG: SiteAdminConfig = {
  version: 1,
  updatedAt: "2026-12-30T00:00:00.000Z",
  festivalOverride: "auto",
  beads: {
    density: "medium",
    gravity: 1,
    showSprites: true,
  },
  announcement: {
    enabled: false,
    text: "",
    style: "monochrome",
  },
  steps: getDefaultStepOverrides(),
  timer: {
    midiSec: 15,
    miniSec: 10,
    completeMessage: "ครบเวลาแล้ว พักให้เย็นก่อนแกะลาย",
  },
  features: {
    fallingBeads: true,
    asmrMode: true,
    ironingTimer: true,
    themePicker: true,
  },
  maintenance: {
    enabled: false,
    message: "กำลังอัปเดตเว็บสักครู่ เพื่อปรับปรุงประสบการณ์ใช้งานให้ดียิ่งขึ้น",
    returnTime: "จะกลับมาเปิดให้บริการภายในไม่กี่นาที",
  },
};

function safeString(val: unknown, fallback: string, maxLen = 240): string {
  if (typeof val !== "string") return fallback;
  return val.slice(0, maxLen);
}

/**
 * Strictly allows only empty string, relative root paths ("/..."), or HTTPS image URLs.
 * Blocks javascript:, data:, vbscript:, or malformed protocols.
 */
export function sanitizeImageUrl(val: unknown): string {
  if (typeof val !== "string") return "";
  const trimmed = val.trim().slice(0, 500);
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === "https:") return u.toString();
  } catch {
    // Reject invalid URLs
  }
  return "";
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Strictly validates and sanitizes untrusted localStorage or imported JSON into SiteAdminConfig.
 */
export function sanitizeSiteConfig(raw: unknown): SiteAdminConfig {
  if (!isPlainRecord(raw)) {
    return structuredClone(DEFAULT_SITE_CONFIG);
  }

  const festivalRaw = typeof raw.festivalOverride === "string" ? raw.festivalOverride : "auto";
  const festivalOverride: ThemeSelection = isValidThemeSelection(festivalRaw) ? festivalRaw : "auto";

  const beadsRaw = isPlainRecord(raw.beads) ? raw.beads : {};
  const densityRaw = beadsRaw.density;
  const density: BeadDensityLevel =
    densityRaw === "low" || densityRaw === "medium" || densityRaw === "high"
      ? densityRaw
      : "medium";
  const gravity = Number(clampNum(beadsRaw.gravity, 0.4, 2.2, 1).toFixed(2));
  const showSprites = typeof beadsRaw.showSprites === "boolean" ? beadsRaw.showSprites : true;

  const annRaw = isPlainRecord(raw.announcement) ? raw.announcement : {};
  const annStyle: AnnouncementStyle = annRaw.style === "theme" ? "theme" : "monochrome";

  const defaultSteps = getDefaultStepOverrides();
  const rawSteps = Array.isArray(raw.steps) ? raw.steps : [];
  const steps: StepOverride[] = defaultSteps.map((def, idx) => {
    const candidate = rawSteps.find(
      (item) => isPlainRecord(item) && Number(item.step) === def.step
    ) ?? rawSteps[idx];
    if (!isPlainRecord(candidate)) return def;
    return {
      step: def.step,
      title: safeString(candidate.title, def.title, 120).trim() || def.title,
      description: safeString(candidate.description, def.description, 320).trim() || def.description,
      imageUrl: sanitizeImageUrl(candidate.imageUrl),
    };
  });

  const timerRaw = isPlainRecord(raw.timer) ? raw.timer : {};
  const featRaw = isPlainRecord(raw.features) ? raw.features : {};
  const maintRaw = isPlainRecord(raw.maintenance) ? raw.maintenance : {};

  return {
    version: 1,
    updatedAt: safeString(raw.updatedAt, new Date().toISOString(), 64),
    festivalOverride,
    beads: {
      density,
      gravity,
      showSprites,
    },
    announcement: {
      enabled: typeof annRaw.enabled === "boolean" ? annRaw.enabled : false,
      text: safeString(annRaw.text, "", 160),
      style: annStyle,
    },
    steps,
    timer: {
      midiSec: Math.round(clampNum(timerRaw.midiSec, 3, 60, 15)),
      miniSec: Math.round(clampNum(timerRaw.miniSec, 3, 60, 10)),
      completeMessage:
        safeString(timerRaw.completeMessage, DEFAULT_SITE_CONFIG.timer.completeMessage, 140).trim() ||
        DEFAULT_SITE_CONFIG.timer.completeMessage,
    },
    features: {
      fallingBeads: typeof featRaw.fallingBeads === "boolean" ? featRaw.fallingBeads : true,
      asmrMode: typeof featRaw.asmrMode === "boolean" ? featRaw.asmrMode : true,
      ironingTimer: typeof featRaw.ironingTimer === "boolean" ? featRaw.ironingTimer : true,
      themePicker: typeof featRaw.themePicker === "boolean" ? featRaw.themePicker : true,
    },
    maintenance: {
      enabled: typeof maintRaw.enabled === "boolean" ? maintRaw.enabled : false,
      message:
        safeString(maintRaw.message, DEFAULT_SITE_CONFIG.maintenance.message, 220).trim() ||
        DEFAULT_SITE_CONFIG.maintenance.message,
      returnTime: safeString(maintRaw.returnTime, DEFAULT_SITE_CONFIG.maintenance.returnTime, 120),
    },
  };
}

export function readLocalAdminConfig(): SiteAdminConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeSiteConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveLocalAdminConfig(config: SiteAdminConfig): SiteAdminConfig {
  const clean = sanitizeSiteConfig({
    ...config,
    updatedAt: new Date().toISOString(),
  });
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ADMIN_CONFIG_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }
  return clean;
}

/**
 * Storefront loader: reads `localStorage` (`richshop_admin_config`) first;
 * if not found, loads `/site-config.json` with safe fallback to `DEFAULT_SITE_CONFIG`.
 */
export async function loadActiveSiteConfig(): Promise<SiteAdminConfig> {
  const local = readLocalAdminConfig();
  if (local) return local;

  if (typeof window !== "undefined") {
    try {
      const resp = await fetch("/site-config.json", { cache: "no-store" });
      if (resp.ok) {
        const json = await resp.json();
        return sanitizeSiteConfig(json);
      }
    } catch {
      // Fallback cleanly when offline
    }
  }

  return structuredClone(DEFAULT_SITE_CONFIG);
}

// ---------------------------------------------------------------------------
// Local Browser Analytics (Zero External DB)
// ---------------------------------------------------------------------------

export const EMPTY_ANALYTICS: LocalAnalyticsData = {
  pageViews: 0,
  timerStarts: 0,
  themeCounts: {},
  lastUpdated: "",
};

export function readLocalAnalytics(): LocalAnalyticsData {
  if (typeof window === "undefined") return { ...EMPTY_ANALYTICS, themeCounts: {} };
  try {
    const raw = window.localStorage.getItem(LOCAL_ANALYTICS_STORAGE_KEY);
    if (!raw) return { ...EMPTY_ANALYTICS, themeCounts: {} };
    const parsed = JSON.parse(raw);
    if (!isPlainRecord(parsed)) return { ...EMPTY_ANALYTICS, themeCounts: {} };

    const safeCounts: Record<string, number> = {};
    if (isPlainRecord(parsed.themeCounts)) {
      for (const [k, v] of Object.entries(parsed.themeCounts)) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
        const num = Number(v);
        if (Number.isFinite(num) && num > 0) safeCounts[k] = Math.floor(num);
      }
    }

    return {
      pageViews: Math.max(0, Math.floor(Number(parsed.pageViews) || 0)),
      timerStarts: Math.max(0, Math.floor(Number(parsed.timerStarts) || 0)),
      themeCounts: safeCounts,
      lastUpdated: safeString(parsed.lastUpdated, "", 64),
    };
  } catch {
    return { ...EMPTY_ANALYTICS, themeCounts: {} };
  }
}

function writeLocalAnalytics(next: LocalAnalyticsData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_ANALYTICS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore private-mode storage restrictions
  }
}

export function recordStorefrontPageView(): void {
  const cur = readLocalAnalytics();
  cur.pageViews += 1;
  cur.lastUpdated = new Date().toISOString();
  writeLocalAnalytics(cur);
}

export function recordThemeUsage(themeId: string): void {
  if (!themeId || themeId === "__proto__" || themeId === "constructor" || themeId === "prototype") {
    return;
  }
  const cur = readLocalAnalytics();
  cur.themeCounts[themeId] = (cur.themeCounts[themeId] || 0) + 1;
  cur.lastUpdated = new Date().toISOString();
  writeLocalAnalytics(cur);
}

export function recordTimerStartUsage(): void {
  const cur = readLocalAnalytics();
  cur.timerStarts += 1;
  cur.lastUpdated = new Date().toISOString();
  writeLocalAnalytics(cur);
}

export function resetLocalAnalytics(): LocalAnalyticsData {
  const empty: LocalAnalyticsData = {
    pageViews: 0,
    timerStarts: 0,
    themeCounts: {},
    lastUpdated: new Date().toISOString(),
  };
  writeLocalAnalytics(empty);
  return empty;
}
