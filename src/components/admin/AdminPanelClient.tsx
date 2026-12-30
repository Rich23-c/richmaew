"use client";

import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  LogOut,
  Moon,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Sparkles,
  Sun,
  Timer,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ADMIN_SESSION_STORAGE_KEY,
  ADMIN_UI_DARK_STORAGE_KEY,
  DEFAULT_SITE_CONFIG,
  EMPTY_ANALYTICS,
  getDefaultStepOverrides,
  loadActiveSiteConfig,
  readLocalAnalytics,
  resetLocalAnalytics,
  sanitizeSiteConfig,
  saveLocalAdminConfig,
  type BeadDensityLevel,
  type LocalAnalyticsData,
  type SiteAdminConfig,
} from "@/lib/siteConfig";
import {
  BASE_THEMES,
  FESTIVALS,
  getThemeById,
  type FestivalThemeConfig,
} from "@/lib/themeManager";
import AdminLockScreen from "./AdminLockScreen";
import AppleToggle from "./AppleToggle";

type FestivalFilterTab = "all" | "base" | "thai" | "global" | "chinese";

const THAI_LIST = FESTIVALS.filter((f) => f.category === "thai");
const GLOBAL_LIST = FESTIVALS.filter((f) => f.category === "global");
const CHINESE_LIST = FESTIVALS.filter((f) => f.category === "chinese");

const DENSITY_OPTIONS: Array<{ value: BeadDensityLevel; label: string; idx: number }> = [
  { value: "low", label: "น้อย", idx: 0 },
  { value: "medium", label: "กลาง", idx: 1 },
  { value: "high", label: "เยอะ", idx: 2 },
];

export default function AdminPanelClient() {
  const [unlocked, setUnlocked] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [dark, setDark] = useState(false);

  const [config, setConfig] = useState<SiteAdminConfig>(() => structuredClone(DEFAULT_SITE_CONFIG));
  const [dirty, setDirty] = useState(false);
  const [analytics, setAnalytics] = useState<LocalAnalyticsData>(EMPTY_ANALYTICS);

  // UI states
  const [festivalTab, setFestivalTab] = useState<FestivalFilterTab>("thai");
  const [festivalSearch, setFestivalSearch] = useState("");
  const [openStep, setOpenStep] = useState<number | null>(1);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");

  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  useEffect(() => {
    try {
      setUnlocked(window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) === "1");
      setDark(window.localStorage.getItem(ADMIN_UI_DARK_STORAGE_KEY) === "1");
    } catch {}

    loadActiveSiteConfig().then((loaded) => {
      setConfig(loaded);
      setHydrated(true);
    });
    setAnalytics(readLocalAnalytics());

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const toggleDark = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(ADMIN_UI_DARK_STORAGE_KEY, next ? "1" : "0");
      } catch {}
      return next;
    });
  }, []);

  const handleUnlock = useCallback(() => {
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, "1");
    } catch {}
    setUnlocked(true);
  }, []);

  const handleLogout = useCallback(() => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {}
    setUnlocked(false);
  }, []);

  const updateConfig = useCallback((updater: (prev: SiteAdminConfig) => SiteAdminConfig) => {
    setConfig((prev) => updater(prev));
    setDirty(true);
  }, []);

  const handleSave = useCallback(() => {
    const saved = saveLocalAdminConfig(config);
    setConfig(saved);
    setDirty(false);
    showToast("บันทึกเรียบร้อยแล้ว");
  }, [config, showToast]);

  const handleResetAll = useCallback(() => {
    const fresh = saveLocalAdminConfig(structuredClone(DEFAULT_SITE_CONFIG));
    setConfig(fresh);
    setDirty(false);
    showToast("คืนค่าเริ่มต้นทั้งหมดเรียบร้อยแล้ว");
  }, [showToast]);

  const handleExportDownload = useCallback(() => {
    const clean = sanitizeSiteConfig({ ...config, updatedAt: new Date().toISOString() });
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-config.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("ดาวน์โหลด site-config.json แล้ว");
  }, [config, showToast]);

  const handleCopyJson = useCallback(async () => {
    try {
      const clean = sanitizeSiteConfig({ ...config, updatedAt: new Date().toISOString() });
      await navigator.clipboard.writeText(JSON.stringify(clean, null, 2));
      setCopiedJson(true);
      showToast("คัดลอกโค้ด JSON แล้ว");
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      showToast("ไม่สามารถคัดลอกได้ กรุณาใช้ปุ่มดาวน์โหลด");
    }
  }, [config, showToast]);

  const applyImportedJsonString = useCallback(
    (rawJson: string) => {
      try {
        const parsed = JSON.parse(rawJson);
        const sanitized = saveLocalAdminConfig(sanitizeSiteConfig(parsed));
        setConfig(sanitized);
        setDirty(false);
        setImportModalOpen(false);
        setImportText("");
        setImportError("");
        showToast("นำเข้าการตั้งค่า JSON เรียบร้อยแล้ว");
      } catch {
        setImportError("รูปแบบ JSON ไม่ถูกต้อง กรุณาตรวจสอบไฟล์หรือโค้ดอีกครั้ง");
      }
    },
    [showToast]
  );

  const handleImportFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          applyImportedJsonString(reader.result);
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    },
    [applyImportedJsonString]
  );

  const topThemeSummary = useMemo(() => {
    const entries = Object.entries(analytics.themeCounts);
    if (entries.length === 0) return null;
    entries.sort((a, b) => b[1] - a[1]);
    const [topId, count] = entries[0];
    const theme = getThemeById(topId);
    return { theme, count };
  }, [analytics.themeCounts]);

  const filteredFestivals: FestivalThemeConfig[] = useMemo(() => {
    const q = festivalSearch.trim().toLowerCase();
    if (q) {
      return [...BASE_THEMES, ...FESTIVALS].filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.dateLabel.toLowerCase().includes(q) ||
          f.id.toLowerCase().includes(q)
      );
    }
    switch (festivalTab) {
      case "base":
        return BASE_THEMES;
      case "thai":
        return THAI_LIST;
      case "global":
        return GLOBAL_LIST;
      case "chinese":
        return CHINESE_LIST;
      case "all":
      default:
        return [...BASE_THEMES, ...FESTIVALS];
    }
  }, [festivalTab, festivalSearch]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] text-xs text-[#6E6E73]">
        กำลังโหลด Admin Studio...
      </div>
    );
  }

  if (!unlocked) {
    return (
      <AdminLockScreen
        dark={dark}
        onToggleDark={toggleDark}
        onUnlock={handleUnlock}
      />
    );
  }

  const cardClass = dark
    ? "rounded-2xl border border-[#262626] bg-[#141414] shadow-[0_8px_30px_-18px_rgba(0,0,0,0.7)]"
    : "rounded-2xl border border-[#E5E5E7] bg-[#FFFFFF] shadow-[0_8px_30px_-20px_rgba(17,17,17,0.08)]";

  const mutedText = dark ? "text-[#A1A1AA]" : "text-[#6E6E73]";
  const hairline = dark ? "border-[#262626]" : "border-[#E5E5E7]";
  const inputClass = dark
    ? "w-full rounded-xl border border-[#262626] bg-[#0A0A0A] px-3.5 py-2 text-xs text-[#F5F5F5] placeholder:text-[#71717A] focus:border-white focus:outline-none"
    : "w-full rounded-xl border border-[#E5E5E7] bg-[#FAFAFA] px-3.5 py-2 text-xs text-[#111111] placeholder:text-[#8E8E93] focus:border-[#111111] focus:outline-none";

  const primaryBtn = dark
    ? "bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#E5E5E5]"
    : "bg-[#111111] text-[#FFFFFF] hover:bg-[#27272A]";

  const secondaryBtn = dark
    ? "border border-[#262626] bg-[#1C1C1E] text-[#F5F5F5] hover:border-[#3F3F46]"
    : "border border-[#E5E5E7] bg-[#FFFFFF] text-[#111111] hover:bg-[#F5F5F7]";

  const densityIdx = DENSITY_OPTIONS.find((d) => d.value === config.beads.density)?.idx ?? 1;
  const activeOverrideTheme =
    config.festivalOverride === "auto" ? null : getThemeById(config.festivalOverride);

  return (
    <div
      className={`min-h-screen pb-28 transition-colors duration-300 ${
        dark ? "bg-[#0A0A0A] text-[#F5F5F5]" : "bg-[#FAFAFA] text-[#111111]"
      }`}
    >
      {/* iOS Dynamic Island Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-4 left-1/2 z-[120] -translate-x-1/2"
        >
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-2xl ${
              dark
                ? "border-[#3F3F46] bg-[#FFFFFF] text-[#0A0A0A]"
                : "border-[#27272A] bg-[#111111] text-[#FFFFFF]"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Sticky Glassmorphism Top Bar */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
          dark
            ? "border-[#262626] bg-[#0A0A0A]/80"
            : "border-[#E5E5E7] bg-[#FAFAFA]/80"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/rich-shop-mango.png"
              alt="RICH SHOP Logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <div>
              <p className="font-heading text-sm font-bold tracking-tight">RICH SHOP Studio</p>
              <p className={`font-mono-code text-[10px] tracking-wider uppercase ${mutedText}`}>
                Admin Control Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${secondaryBtn}`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ดูตัวอย่างหน้าเว็บ</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>

            <button
              type="button"
              onClick={toggleDark}
              aria-label="สลับ Dark Mode หน้าแอดมิน"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition ${secondaryBtn}`}
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${secondaryBtn}`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* ============================================================ */}
        {/* 1. Local Analytics (Minimalist Bento Grid — 3 Cards)         */}
        {/* ============================================================ */}
        <section aria-label="สถิติการใช้งานในเครื่อง">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <h2 className="font-heading text-sm font-bold tracking-tight">
                สถิติในเครื่อง (Local Analytics)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setAnalytics(resetLocalAnalytics());
                showToast("รีเซ็ตสถิติเรียบร้อยแล้ว");
              }}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${secondaryBtn}`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>รีเซ็ตสถิติ</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className={`${cardClass} p-5`}>
              <p className={`text-[11px] font-medium ${mutedText}`}>จำนวนครั้งที่เปิดหน้าเว็บ</p>
              <p className="mt-2 font-mono-code text-3xl font-bold tracking-tight tabular-nums">
                {analytics.pageViews.toLocaleString()}
              </p>
              <p className={`mt-1 text-[11px] ${mutedText}`}>นับจากเบราว์เซอร์เครื่องนี้</p>
            </div>

            <div className={`${cardClass} p-5`}>
              <p className={`text-[11px] font-medium ${mutedText}`}>ธีมเทศกาลที่ถูกเลือกบ่อยที่สุด</p>
              {topThemeSummary ? (
                <>
                  <p className="mt-2 truncate font-heading text-xl font-bold tracking-tight">
                    {topThemeSummary.theme.emoji} {topThemeSummary.theme.name}
                  </p>
                  <p className={`mt-1 font-mono-code text-[11px] tabular-nums ${mutedText}`}>
                    ถูกเลือก {topThemeSummary.count} ครั้ง
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-2 font-heading text-xl font-bold tracking-tight">—</p>
                  <p className={`mt-1 text-[11px] ${mutedText}`}>ยังไม่มีประวัติการสลับธีม</p>
                </>
              )}
            </div>

            <div className={`${cardClass} p-5`}>
              <p className={`text-[11px] font-medium ${mutedText}`}>จำนวนครั้งที่กดใช้ Ironing Timer</p>
              <p className="mt-2 font-mono-code text-3xl font-bold tracking-tight tabular-nums">
                {analytics.timerStarts.toLocaleString()}
              </p>
              <p className={`mt-1 text-[11px] ${mutedText}`}>นับเมื่อกดเริ่มจับเวลารีด</p>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. แผงควบคุมธีมเทศกาล & แอนิเมชัน (Festival & Visual Control) */}
        {/* ============================================================ */}
        <section className={`${cardClass} p-5 sm:p-6`} aria-label="แผงควบคุมธีมเทศกาลและแอนิเมชัน">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <div>
                <h2 className="font-heading text-base font-bold tracking-tight">
                  ธีมเทศกาล & แอนิเมชัน (40 เทศกาล)
                </h2>
                <p className={`text-xs ${mutedText}`}>
                  บังคับเปิดเทศกาลใดก็ได้ หรือปล่อยให้สลับอัตโนมัติตามวันที่ปัจจุบัน
                </p>
              </div>
            </div>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${primaryBtn}`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>ดูตัวอย่างหน้าเว็บ</span>
            </Link>
          </div>

          {/* Force Override Festival Selector */}
          <div className={`border-t pt-4 ${hairline}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold">โหมดควบคุมธีมหน้าบ้าน (Force Override)</p>
                <p className={`mt-0.5 text-[11.5px] ${mutedText}`}>
                  สถานะปัจจุบัน:{" "}
                  <strong className={dark ? "text-white" : "text-[#111111]"}>
                    {config.festivalOverride === "auto"
                      ? "Auto (ตามวันที่ปัจจุบัน)"
                      : `${activeOverrideTheme?.emoji ?? ""} ${activeOverrideTheme?.name ?? config.festivalOverride}`}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateConfig((p) => ({ ...p, festivalOverride: "auto" }))}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  config.festivalOverride === "auto" ? primaryBtn : secondaryBtn
                }`}
              >
                ✨ โหมด Auto (ตามวันที่)
              </button>
            </div>

            {/* Category Tabs + Search */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "thai", label: `ไทย (${THAI_LIST.length})` },
                    { id: "global", label: `สากล (${GLOBAL_LIST.length})` },
                    { id: "chinese", label: `จีน (${CHINESE_LIST.length})` },
                    { id: "base", label: "พื้นฐาน (2)" },
                    { id: "all", label: "ทั้งหมด (42)" },
                  ] as Array<{ id: FestivalFilterTab; label: string }>
                ).map((t) => {
                  const active = !festivalSearch.trim() && festivalTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setFestivalSearch("");
                        setFestivalTab(t.id);
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold transition ${
                        active ? primaryBtn : secondaryBtn
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative sm:w-56">
                <Search className={`pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 ${mutedText}`} />
                <input
                  type="search"
                  value={festivalSearch}
                  onChange={(e) => setFestivalSearch(e.target.value)}
                  placeholder="ค้นหาเทศกาล..."
                  className={`${inputClass} rounded-full pl-8`}
                />
              </div>
            </div>

            {/* Minimalist Festival Override Grid */}
            <div className="mt-3 grid max-h-[250px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFestivals.map((f) => {
                const selected = config.festivalOverride === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateConfig((p) => ({ ...p, festivalOverride: f.id }))}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                      selected
                        ? dark
                          ? "border-white bg-[#FFFFFF] text-[#0A0A0A]"
                          : "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                        : dark
                          ? "border-[#262626] bg-[#0A0A0A] text-[#F5F5F5] hover:border-[#3F3F46]"
                          : "border-[#E5E5E7] bg-[#FAFAFA] text-[#111111] hover:border-[#C7C7CC]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 text-base">{f.emoji}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold">{f.name}</span>
                        <span
                          className={`block truncate text-[10px] ${
                            selected ? "opacity-80" : mutedText
                          }`}
                        >
                          {f.dateLabel}
                        </span>
                      </span>
                    </span>
                    <span
                      style={{ backgroundColor: f.accent }}
                      className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Falling Beads Physics Tuning */}
          <div className={`mt-5 grid grid-cols-1 gap-5 border-t pt-5 md:grid-cols-3 ${hairline}`}>
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>ความหนาแน่นเม็ดบีด</span>
                <span className="font-mono-code tabular-nums">
                  {DENSITY_OPTIONS[densityIdx]?.label}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={densityIdx}
                aria-label="ความหนาแน่นเม็ดบีดที่ร่วง"
                onChange={(e) => {
                  const chosen = DENSITY_OPTIONS[Number(e.target.value)]?.value ?? "medium";
                  updateConfig((p) => ({
                    ...p,
                    beads: { ...p.beads, density: chosen },
                  }));
                }}
                className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-[#D1D1D6] accent-[#111111]"
              />
              <div className={`mt-1.5 flex justify-between text-[10px] ${mutedText}`}>
                <span>น้อย</span>
                <span>กลาง</span>
                <span>เยอะ</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>ความเร็วแรงโน้มถ่วง</span>
                <span className="font-mono-code tabular-nums">
                  {config.beads.gravity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.2}
                step={0.1}
                value={config.beads.gravity}
                aria-label="ความเร็วแรงโน้มถ่วงเม็ดบีด"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateConfig((p) => ({
                    ...p,
                    beads: { ...p.beads, gravity: val },
                  }));
                }}
                className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-[#D1D1D6] accent-[#111111]"
              />
              <div className={`mt-1.5 flex justify-between font-mono-code text-[10px] tabular-nums ${mutedText}`}>
                <span>0.4x ช้า</span>
                <span>1.0x ปกติ</span>
                <span>2.2x เร็ว</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 md:border-l md:pl-5 border-[#E5E5E7]/40">
              <div>
                <p className="text-xs font-semibold">ของตกแต่งกิมมิกเทศกาล</p>
                <p className={`mt-0.5 text-[11px] ${mutedText}`}>
                  สไปรต์เม็ดบีดพิกเซลร่วงปะปนกับเม็ดบีด 3D
                </p>
              </div>
              <AppleToggle
                dark={dark}
                checked={config.beads.showSprites}
                onChange={(v) =>
                  updateConfig((p) => ({ ...p, beads: { ...p.beads, showSprites: v } }))
                }
                ariaLabel="เปิดหรือปิดของตกแต่งกิมมิกพิเศษประจำเทศกาล"
              />
            </div>
          </div>

          {/* Announcement Banner Control */}
          <div className={`mt-5 border-t pt-5 ${hairline}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold">Announcement Banner ใต้โลโก้ RICH SHOP</p>
                <p className={`mt-0.5 text-[11px] ${mutedText}`}>
                  แสดงแถบประกาศสั้นๆ เหนือขั้นตอนการทำเม็ดบีด
                </p>
              </div>
              <AppleToggle
                dark={dark}
                checked={config.announcement.enabled}
                onChange={(v) =>
                  updateConfig((p) => ({
                    ...p,
                    announcement: { ...p.announcement, enabled: v },
                  }))
                }
                ariaLabel="เปิดหรือปิดแถบข้อความประกาศ"
              />
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  maxLength={160}
                  value={config.announcement.text}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      announcement: { ...p.announcement, text: e.target.value },
                    }))
                  }
                  placeholder="พิมพ์ข้อความประกาศสั้นๆ เช่น เปิดพรีออเดอร์ชุดเม็ดบีดสีพาสเทลแล้ววันนี้!"
                  className={inputClass}
                />
              </div>
              <div
                className={`grid grid-cols-2 gap-1 rounded-full border p-1 ${
                  dark ? "border-[#262626] bg-[#0A0A0A]" : "border-[#E5E5E7] bg-[#FAFAFA]"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    updateConfig((p) => ({
                      ...p,
                      announcement: { ...p.announcement, style: "monochrome" },
                    }))
                  }
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    config.announcement.style === "monochrome" ? primaryBtn : mutedText
                  }`}
                >
                  ขาว-ดำ
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateConfig((p) => ({
                      ...p,
                      announcement: { ...p.announcement, style: "theme" },
                    }))
                  }
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    config.announcement.style === "theme" ? primaryBtn : mutedText
                  }`}
                >
                  ตามสีธีม
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. จัดการเนื้อหา 6 ขั้นตอน & ตั้งค่า Ironing Timer           */}
        {/* ============================================================ */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Step Editor (STEP 01-06 Accordion) */}
          <div className={`${cardClass} p-5 sm:p-6 lg:col-span-3`}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4" />
                <div>
                  <h2 className="font-heading text-base font-bold tracking-tight">
                    Step Editor (STEP 01–06)
                  </h2>
                  <p className={`text-xs ${mutedText}`}>
                    แก้หัวข้อ คำอธิบาย และลิงก์รูปประกอบ (เว้นว่างเพื่อใช้โมเดล 3D เดิม)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateConfig((p) => ({ ...p, steps: getDefaultStepOverrides() }));
                  showToast("คืนค่าเนื้อหา 6 ขั้นตอนเริ่มต้นแล้ว");
                }}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition ${secondaryBtn}`}
              >
                <RotateCcw className="h-3 w-3" />
                <span>คืนค่าเริ่มต้น</span>
              </button>
            </div>

            <div className="space-y-2">
              {config.steps.map((st, idx) => {
                const isOpen = openStep === st.step;
                return (
                  <div
                    key={st.step}
                    className={`overflow-hidden rounded-xl border transition ${hairline}`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenStep(isOpen ? null : st.step)}
                      aria-expanded={isOpen}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left transition ${
                        dark ? "hover:bg-[#1C1C1E]" : "hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono-code text-[10px] font-bold tabular-nums ${hairline}`}
                        >
                          STEP 0{st.step}
                        </span>
                        <span className="truncate text-xs font-semibold">{st.title}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${mutedText} ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className={`space-y-3 border-t px-3.5 py-3.5 ${hairline}`}>
                        <div>
                          <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                            หัวข้อขั้นตอน
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={st.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateConfig((p) => ({
                                ...p,
                                steps: p.steps.map((item, i) =>
                                  i === idx ? { ...item, title: val } : item
                                ),
                              }));
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                            คำอธิบายสั้นๆ
                          </label>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={st.description}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateConfig((p) => ({
                                ...p,
                                steps: p.steps.map((item, i) =>
                                  i === idx ? { ...item, description: val } : item
                                ),
                              }));
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                            ลิงก์รูปภาพประกอบ (HTTPS หรือ /path — เว้นว่างเพื่อใช้ 3D เดิม)
                          </label>
                          <input
                            type="url"
                            maxLength={500}
                            value={st.imageUrl}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateConfig((p) => ({
                                ...p,
                                steps: p.steps.map((item, i) =>
                                  i === idx ? { ...item, imageUrl: val } : item
                                ),
                              }));
                            }}
                            placeholder="https://... หรือ /custom-step.png"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ironing Timer Presets + Global Feature Toggles */}
          <div className="space-y-6 lg:col-span-2">
            {/* Timer Presets Card */}
            <div className={`${cardClass} p-5 sm:p-6`}>
              <div className="mb-4 flex items-center gap-2">
                <Timer className="h-4 w-4" />
                <div>
                  <h2 className="font-heading text-base font-bold tracking-tight">
                    Ironing Timer Presets
                  </h2>
                  <p className={`text-xs ${mutedText}`}>ตั้งค่าเวลารีดเริ่มต้น (3–60 วินาที)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                    Midi (5mm) · วินาที
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={config.timer.midiSec}
                    onChange={(e) => {
                      const val = Math.max(3, Math.min(60, Number(e.target.value) || 15));
                      updateConfig((p) => ({ ...p, timer: { ...p.timer, midiSec: val } }));
                    }}
                    className={`${inputClass} font-mono-code font-semibold tabular-nums`}
                  />
                </div>
                <div>
                  <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                    Mini (2.6mm) · วินาที
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={config.timer.miniSec}
                    onChange={(e) => {
                      const val = Math.max(3, Math.min(60, Number(e.target.value) || 10));
                      updateConfig((p) => ({ ...p, timer: { ...p.timer, miniSec: val } }));
                    }}
                    className={`${inputClass} font-mono-code font-semibold tabular-nums`}
                  />
                </div>
              </div>

              <div className="mt-3">
                <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                  ข้อความแจ้งเตือนเมื่อครบเวลา
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={config.timer.completeMessage}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      timer: { ...p.timer, completeMessage: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* Global Feature Toggles */}
            <div className={`${cardClass} p-5 sm:p-6`}>
              <div className="mb-4 flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                <div>
                  <h2 className="font-heading text-base font-bold tracking-tight">
                    Feature Toggles
                  </h2>
                  <p className={`text-xs ${mutedText}`}>เปิด/ปิดลูกเล่นหน้าบ้านแบบทันที</p>
                </div>
              </div>

              <div className={`divide-y ${dark ? "divide-[#262626]" : "divide-[#E5E5E7]"}`}>
                {(
                  [
                    {
                      key: "fallingBeads",
                      label: "แอนิเมชันเม็ดบีดร่วง",
                      desc: "Canvas เม็ดบีด 3D & คลื่นกระจาย",
                    },
                    {
                      key: "asmrMode",
                      label: "ปุ่มเปิดเสียง (ASMR Mode)",
                      desc: "แสดงปุ่มเสียงพลาสติกเม็ดบีด",
                    },
                    {
                      key: "ironingTimer",
                      label: "ปุ่มจับเวลารีด (Ironing Timer)",
                      desc: "แสดงปุ่มเปิดหน้าต่างจับเวลารีด",
                    },
                    {
                      key: "themePicker",
                      label: "ปุ่มสลับธีมสำหรับลูกค้า",
                      desc: "อนุญาตให้ลูกค้าเลือก 40 เทศกาลเอง",
                    },
                  ] as Array<{
                    key: keyof SiteAdminConfig["features"];
                    label: string;
                    desc: string;
                  }>
                ).map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-xs font-semibold">{item.label}</p>
                      <p className={`text-[11px] ${mutedText}`}>{item.desc}</p>
                    </div>
                    <AppleToggle
                      dark={dark}
                      checked={config.features[item.key]}
                      onChange={(v) =>
                        updateConfig((p) => ({
                          ...p,
                          features: { ...p.features, [item.key]: v },
                        }))
                      }
                      ariaLabel={item.label}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. Maintenance Mode + JSON Sync (Export / Import)            */}
        {/* ============================================================ */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Maintenance Mode */}
          <div className={`${cardClass} p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <div>
                  <h2 className="font-heading text-base font-bold tracking-tight">
                    Maintenance Mode
                  </h2>
                  <p className={`text-xs ${mutedText}`}>
                    แสดงหน้า &ldquo;กำลังอัปเดตเว็บสักครู่&rdquo; บนหน้าหลัก
                  </p>
                </div>
              </div>
              <AppleToggle
                dark={dark}
                checked={config.maintenance.enabled}
                onChange={(v) =>
                  updateConfig((p) => ({
                    ...p,
                    maintenance: { ...p.maintenance, enabled: v },
                  }))
                }
                ariaLabel="เปิดหรือปิด Maintenance Mode"
              />
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                  ข้อความแจ้งลูกค้า
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={config.maintenance.message}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      maintenance: { ...p.maintenance, message: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={`mb-1 block text-[11px] font-medium ${mutedText}`}>
                  เวลาที่จะกลับมาเปิดใช้งาน
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={config.maintenance.returnTime}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      maintenance: { ...p.maintenance, returnTime: e.target.value },
                    }))
                  }
                  placeholder="เช่น วันนี้เวลา 19:00 น."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Export / Import JSON Sync Card */}
          <div className={`${cardClass} flex flex-col justify-between p-5 sm:p-6`}>
            <div>
              <div className="flex items-center gap-2">
                <FileJson className="h-4 w-4" />
                <div>
                  <h2 className="font-heading text-base font-bold tracking-tight">
                    ซิงก์การตั้งค่า (JSON Export / Import)
                  </h2>
                  <p className={`text-xs ${mutedText}`}>
                    บันทึกในเครื่องด้วย <span className="font-mono-code">localStorage</span> หรือส่งออกไฟล์{" "}
                    <span className="font-mono-code">public/site-config.json</span> ขึ้น GitHub / Vercel เพื่อให้ทุกคนเห็นตรงกัน
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportDownload}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${primaryBtn}`}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export site-config.json</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${secondaryBtn}`}
                >
                  {copiedJson ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedJson ? "คัดลอกแล้ว" : "Copy JSON"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${secondaryBtn}`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import ไฟล์ .json</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setImportError("");
                    setImportModalOpen(true);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${secondaryBtn}`}
                >
                  <FileJson className="h-3.5 w-3.5" />
                  <span>วางโค้ด JSON</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
            </div>

            <p className={`mt-4 font-mono-code text-[10.5px] ${mutedText}`}>
              Storage Key: richshop_admin_config · อัปเดตล่าสุด:{" "}
              {new Date(config.updatedAt).toLocaleString("th-TH")}
            </p>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Save Action Bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-xl transition-colors ${
          dark
            ? "border-[#262626] bg-[#0A0A0A]/85"
            : "border-[#E5E5E7] bg-[#FAFAFA]/85"
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                dirty ? "bg-[#F59E0B]" : "bg-[#16A34A]"
              }`}
            />
            <span className={mutedText}>
              {dirty ? "มีการแก้ไขที่ยังไม่บันทึก" : "การตั้งค่าทั้งหมดเป็นปัจจุบันแล้ว"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium transition ${secondaryBtn}`}
            >
              คืนค่าเริ่มต้น
            </button>
            <button
              type="button"
              onClick={handleSave}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition active:scale-[0.98] ${primaryBtn}`}
            >
              <Save className="h-3.5 w-3.5" />
              <span>บันทึกการตั้งค่า</span>
            </button>
          </div>
        </div>
      </div>

      {/* Paste JSON Import Modal */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="นำเข้าโค้ด JSON"
          onClick={(e) => {
            if (e.target === e.currentTarget) setImportModalOpen(false);
          }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className={`${cardClass} w-full max-w-lg p-6`}>
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold">วางโค้ด site-config.json</h3>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                aria-label="ปิดหน้าต่างนำเข้า JSON"
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full ${secondaryBtn}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={8}
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                setImportError("");
              }}
              placeholder='วางเนื้อหาไฟล์ JSON ที่ Export ไว้ที่นี่...'
              className={`${inputClass} mt-4 font-mono-code text-[11px]`}
            />
            {importError && <p className="mt-2 text-xs font-medium text-[#DC2626]">{importError}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium ${secondaryBtn}`}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => applyImportedJsonString(importText)}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold ${primaryBtn}`}
              >
                นำเข้าและบันทึก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
