import { safeJsonRead, safeJsonWrite } from "../utils/dom.js";

const SETTINGS_KEY = "bare_acts_settings_v1";
const LAST_READ_KEY = "bare_acts_last_read_v1";
const CACHE_PREFIX = "bare_acts_cache:";

const VALID_THEMES = new Set(["light", "sepia", "dark"]);
const VALID_SIZES = new Set(["sm", "md", "lg", "xl"]);
const VALID_FONTS = new Set(["serif", "sans"]);

export const DEFAULT_SETTINGS = {
  theme: "light",
  compactCards: false,
  highContrast: false,
  fontSize: "md",
  readingFont: "serif",
  wideReader: false,
  focusMode: false,
  showRepealed: true,
  rememberLastRead: true,
  autoCollapseChapters: true,
  keyboardShortcuts: true,
  autoCloseMobileSidebar: true,
};

function sanitizeSettings(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    theme: VALID_THEMES.has(src.theme) ? src.theme : DEFAULT_SETTINGS.theme,
    compactCards: typeof src.compactCards === "boolean" ? src.compactCards : DEFAULT_SETTINGS.compactCards,
    highContrast: typeof src.highContrast === "boolean" ? src.highContrast : DEFAULT_SETTINGS.highContrast,
    fontSize: VALID_SIZES.has(src.fontSize) ? src.fontSize : DEFAULT_SETTINGS.fontSize,
    readingFont: VALID_FONTS.has(src.readingFont) ? src.readingFont : DEFAULT_SETTINGS.readingFont,
    wideReader: typeof src.wideReader === "boolean" ? src.wideReader : DEFAULT_SETTINGS.wideReader,
    focusMode: typeof src.focusMode === "boolean" ? src.focusMode : DEFAULT_SETTINGS.focusMode,
    showRepealed: typeof src.showRepealed === "boolean" ? src.showRepealed : DEFAULT_SETTINGS.showRepealed,
    rememberLastRead: typeof src.rememberLastRead === "boolean" ? src.rememberLastRead : DEFAULT_SETTINGS.rememberLastRead,
    autoCollapseChapters: typeof src.autoCollapseChapters === "boolean" ? src.autoCollapseChapters : DEFAULT_SETTINGS.autoCollapseChapters,
    keyboardShortcuts: typeof src.keyboardShortcuts === "boolean" ? src.keyboardShortcuts : DEFAULT_SETTINGS.keyboardShortcuts,
    autoCloseMobileSidebar: typeof src.autoCloseMobileSidebar === "boolean" ? src.autoCloseMobileSidebar : DEFAULT_SETTINGS.autoCloseMobileSidebar,
  };
}

export function loadSettings() {
  return sanitizeSettings(safeJsonRead(SETTINGS_KEY, DEFAULT_SETTINGS));
}

export function saveSettings(next) {
  const clean = sanitizeSettings(next);
  safeJsonWrite(SETTINGS_KEY, clean);
  return clean;
}

export function updateSetting(current, key, value) {
  const next = saveSettings({ ...current, [key]: value });
  applySettingsToDom(next);
  return next;
}

export function resetSettings() {
  const next = saveSettings(DEFAULT_SETTINGS);
  applySettingsToDom(next);
  return next;
}

export function applySettingsToDom(settings) {
  const root = document.documentElement;
  root.setAttribute("data-theme", settings.theme);
  root.setAttribute("data-density", settings.compactCards ? "compact" : "comfortable");
  root.setAttribute("data-contrast", settings.highContrast ? "high" : "normal");
  root.setAttribute("data-reader-size", settings.fontSize);
  root.setAttribute("data-reader-font", settings.readingFont);
  root.setAttribute("data-reader-width", settings.wideReader ? "wide" : "normal");
  root.setAttribute("data-focus-mode", settings.focusMode ? "on" : "off");
}

export function saveLastRead(settings, countryId, actId, sectionNo = null) {
  if (!settings.rememberLastRead || !countryId || !actId) return;
  safeJsonWrite(LAST_READ_KEY, { countryId, actId, sectionNo, ts: Date.now() });
}

export function loadLastRead() {
  const raw = safeJsonRead(LAST_READ_KEY, null);
  if (!raw || typeof raw !== "object" || !raw.countryId || !raw.actId) return null;
  return raw;
}

export function clearActCache() {
  let removed = 0;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => {
      localStorage.removeItem(k);
      removed += 1;
    });
  } catch {
    return 0;
  }
  return removed;
}

export function getStorageStats(bookmarksCount, recentCount) {
  let cachedCount = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) cachedCount += 1;
    }
  } catch {
    cachedCount = 0;
  }
  return { cachedCount, bookmarksCount, recentCount };
}
