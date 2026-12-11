import { ICONS } from "./utils/icons.js";
import { escapeHtml } from "./utils/dom.js";
import { showToast } from "./utils/toast.js";
import { fetchCountriesIndex, fetchCountryActsIndex, fetchActData } from "./api/hfClient.js";
import { loadSettings, updateSetting, resetSettings, applySettingsToDom, saveLastRead, loadLastRead, clearActCache, getStorageStats } from "./state/settings.js";
import { getRecentList, saveRecentItem, clearRecentList, getBookmarksList, isSectionBookmarked, toggleBookmarkItem, removeBookmarkItem } from "./state/saved.js";
import { renderSidebar } from "./components/sidebar.js";
import { renderCountriesGrid, renderActsGrid } from "./components/gridView.js";
import { renderActChapters, renderSectionReader } from "./components/readerView.js";
import { searchAll, renderSearchResults } from "./components/searchBar.js";
import { renderSavedList } from "./components/savedView.js";
import { renderSettingsModal } from "./components/settingsModal.js";

const state = {
  settings: loadSettings(),
  countries: [],
  actsByCountry: {},
  actDataCache: {},
  activeCountry: null,
  activeAct: null,
  activeActData: null,
  flatSections: [],
  activeSectionIndex: null,
  activeView: "home",
};

const els = {
  sidebar: document.getElementById("sidebar"),
  sidebarBackdrop: document.getElementById("sidebarBackdrop"),
  sidebarTree: document.getElementById("sidebarTree"),
  breadcrumbBar: document.getElementById("breadcrumbBar"),
  contentArea: document.getElementById("contentArea"),
  searchInput: document.getElementById("globalSearchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  bookmarksBtn: document.getElementById("bookmarksBtn"),
  bookmarksCountBadge: document.getElementById("bookmarksCountBadge"),
  settingsBtn: document.getElementById("settingsBtn"),
  settingsModal: document.getElementById("settingsModal"),
};

function isMobile() { return window.innerWidth <= 768; }

function setSidebarOpen(open) {
  els.sidebar.classList.toggle("collapsed", !open);
  els.sidebarBackdrop.classList.toggle("hidden", !(open && isMobile()));
}

function maybeCloseMobileSidebar() {
  if (isMobile() && state.settings.autoCloseMobileSidebar) setSidebarOpen(false);
}

function syncBadges() {
  const bCount = getBookmarksList().length;
  els.bookmarksCountBadge.textContent = String(bCount);
  els.bookmarksCountBadge.classList.toggle("hidden", bCount === 0);
  els.bookmarksBtn.classList.toggle("active", state.activeView === "bookmarks");
}

function setReaderClass(active) {
  document.body.classList.toggle("in-reader", active);
}

function refreshSidebar() {
  syncBadges();
  renderSidebar(els.sidebarTree, {
    ...state,
    recentCount: getRecentList().length,
    bookmarksCount: getBookmarksList().length,
  }, {
    onHome: () => { goHome(); maybeCloseMobileSidebar(); },
    onRecent: () => { showSavedView("recent"); maybeCloseMobileSidebar(); },
    onBookmarks: () => { showSavedView("bookmarks"); maybeCloseMobileSidebar(); },
    onSelectCountry: (c) => { selectCountry(c); maybeCloseMobileSidebar(); },
    onSelectAct: (c, a) => { selectAct(c, a); maybeCloseMobileSidebar(); },
  });
}

function renderBreadcrumbs() {
  const parts = [`<button type="button" class="crumb-link" data-nav="home">${ICONS.home}<span>Home</span></button>`];
  if (state.activeView === "bookmarks") parts.push(`<span class="crumb-sep">${ICONS.chevronRight}</span><span>Bookmarks</span>`);
  else if (state.activeView === "recent") parts.push(`<span class="crumb-sep">${ICONS.chevronRight}</span><span>Recently Viewed</span>`);
  else if (state.activeView === "search") parts.push(`<span class="crumb-sep">${ICONS.chevronRight}</span><span>Search</span>`);
  else {
    if (state.activeCountry) parts.push(`<span class="crumb-sep">${ICONS.chevronRight}</span><button type="button" class="crumb-link" data-nav="country">${escapeHtml(state.activeCountry.name)}</button>`);
    if (state.activeAct) parts.push(`<span class="crumb-sep">${ICONS.chevronRight}</span><button type="button" class="crumb-link" data-nav="act">${escapeHtml(state.activeAct.short_name || state.activeAct.title)}</button>`);
    if (state.activeSectionIndex !== null && state.flatSections[state.activeSectionIndex]) {
      parts.push(`<span class="crumb-sep">${ICONS.chevronRight}</span><span>Section ${escapeHtml(state.flatSections[state.activeSectionIndex].section.section_no)}</span>`);
    }
  }
  els.breadcrumbBar.innerHTML = parts.join("");
  els.breadcrumbBar.querySelector('[data-nav="home"]')?.addEventListener("click", goHome);
  els.breadcrumbBar.querySelector('[data-nav="country"]')?.addEventListener("click", () => selectCountry(state.activeCountry));
  els.breadcrumbBar.querySelector('[data-nav="act"]')?.addEventListener("click", () => selectAct(state.activeCountry, state.activeAct));
}

function goHome() {
  state.activeView = "home";
  state.activeCountry = null;
  state.activeAct = null;
  state.activeActData = null;
  state.activeSectionIndex = null;
  setReaderClass(false);
  refreshSidebar();
  renderBreadcrumbs();
  renderCountriesGrid(els.contentArea, state.countries, selectCountry);
}

async function ensureCountryActs(country) {
  if (!state.actsByCountry[country.id]) {
    const idx = await fetchCountryActsIndex(country.index_file);
    state.actsByCountry[country.id] = idx.acts || [];
  }
  return state.actsByCountry[country.id];
}

async function selectCountry(country) {
  if (!country) return;
  state.activeView = "country";
  state.activeCountry = country;
  state.activeAct = null;
  state.activeActData = null;
  state.activeSectionIndex = null;
  setReaderClass(false);
  els.contentArea.innerHTML = `<div class="loading-state">Loading ${escapeHtml(country.name)} Acts...</div>`;
  try {
    const acts = await ensureCountryActs(country);
    refreshSidebar();
    renderBreadcrumbs();
    renderActsGrid(els.contentArea, country, acts, selectAct);
  } catch {
    showToast(`Failed to load ${country.name} acts`, "error");
  }
}

async function selectAct(country, act, targetSectionNo = null) {
  if (!country || !act) return;
  state.activeCountry = country;
  state.activeAct = act;
  state.activeSectionIndex = null;
  setReaderClass(false);
  els.contentArea.innerHTML = `<div class="loading-state">Loading ${escapeHtml(act.title)}...</div>`;
  try {
    if (!state.actDataCache[act.id]) state.actDataCache[act.id] = await fetchActData(act.file);
    const actData = state.actDataCache[act.id];
    state.activeActData = actData;
    state.flatSections = [];
    (actData.chapters || []).forEach((ch) => (ch.sections || []).forEach((sec) => state.flatSections.push({ chapter: ch, section: sec })));
    if (targetSectionNo !== null) {
      const idx = state.flatSections.findIndex((x) => String(x.section.section_no) === String(targetSectionNo));
      if (idx >= 0) { openSection(idx); return; }
    }
    state.activeView = "act";
    saveLastRead(state.settings, country.id, act.id, null);
    refreshSidebar();
    renderBreadcrumbs();
    renderActChapters(els.contentArea, actData, state.settings, (_, sec) => {
      const idx = state.flatSections.findIndex((x) => String(x.section.section_no) === String(sec.section_no));
      if (idx >= 0) openSection(idx);
    });
  } catch {
    showToast(`Could not load ${act.short_name || act.title}`, "error");
  }
}

function openSection(index) {
  if (index < 0 || index >= state.flatSections.length) return;
  state.activeView = "reader";
  state.activeSectionIndex = index;
  setReaderClass(true);
  const { section } = state.flatSections[index];
  saveRecentItem(state.activeCountry, state.activeAct, section);
  saveLastRead(state.settings, state.activeCountry?.id, state.activeAct?.id, section.section_no);
  refreshSidebar();
  renderBreadcrumbs();
  renderSectionReader(els.contentArea, state.activeActData, state.flatSections, index, {
    bookmarked: isSectionBookmarked(state.activeActData.id, section.section_no),
    focusMode: state.settings.focusMode,
    onNavigate: openSection,
    onCopy: (text, btn) => {
      navigator.clipboard?.writeText(text).then(() => {
        btn.innerHTML = ICONS.check;
        showToast(`Copied Section ${section.section_no}`, "success");
        window.setTimeout(() => { btn.innerHTML = ICONS.copy; }, 1400);
      }).catch(() => showToast("Clipboard unavailable", "error"));
    },
    onBookmark: (actData, _, sec) => {
      const added = toggleBookmarkItem(state.activeCountry, actData, sec);
      showToast(added ? `Bookmarked Section ${sec.section_no}` : "Removed from Bookmarks", added ? "success" : "info");
      openSection(index);
    },
    onToggleFocus: () => {
      state.settings = updateSetting(state.settings, "focusMode", !state.settings.focusMode);
      showToast(state.settings.focusMode ? "Focus Mode enabled" : "Focus Mode off", "info");
      openSection(index);
    },
  });
}

async function openByRef(countryId, actId, sectionNo) {
  const country = state.countries.find((c) => c.id === countryId) || state.activeCountry || state.countries[0];
  if (!country) return;
  const acts = await ensureCountryActs(country);
  let act = acts.find((a) => a.id === actId);
  let targetCountry = country;
  if (!act) {
    for (const c of state.countries) {
      const list = await ensureCountryActs(c);
      const found = list.find((a) => a.id === actId);
      if (found) { act = found; targetCountry = c; break; }
    }
  }
  if (!act) { showToast("Section act not found", "error"); return; }
  await selectAct(targetCountry, act, sectionNo);
}

function showSavedView(type) {
  state.activeView = type;
  setReaderClass(false);
  refreshSidebar();
  renderBreadcrumbs();
  const isBm = type === "bookmarks";
  renderSavedList(els.contentArea, {
    heading: isBm ? "Bookmarks" : "Recently Viewed",
    icon: isBm ? ICONS.bookmark : ICONS.clock,
    items: isBm ? getBookmarksList() : getRecentList(),
    removable: isBm,
    onOpenItem: (item) => openByRef(item.countryId, item.actId, item.sectionNo),
    onRemoveItem: (item) => {
      removeBookmarkItem(item.actId, item.sectionNo);
      showToast("Bookmark removed", "info");
      showSavedView("bookmarks");
    },
  });
}

function openSettings() {
  els.settingsModal.classList.remove("hidden");
  const stats = getStorageStats(getBookmarksList().length, getRecentList().length);
  renderSettingsModal(els.settingsModal, state.settings, stats, {
    onClose: () => els.settingsModal.classList.add("hidden"),
    onUpdate: (key, val) => {
      state.settings = updateSetting(state.settings, key, val);
      if (state.activeView === "act" && state.activeActData && (key === "showRepealed" || key === "autoCollapseChapters")) {
        renderActChapters(els.contentArea, state.activeActData, state.settings, (_, sec) => {
          const idx = state.flatSections.findIndex((x) => String(x.section.section_no) === String(sec.section_no));
          if (idx >= 0) openSection(idx);
        });
      } else if (state.activeView === "reader" && key === "focusMode") openSection(state.activeSectionIndex);
      openSettings();
    },
    onAction: (action) => {
      if (action === "clearCache") { clearActCache(); state.actDataCache = {}; showToast("Act cache cleared", "success"); }
      if (action === "clearRecent") { clearRecentList(); refreshSidebar(); showToast("Recent history cleared", "success"); }
      if (action === "resetSettings") { state.settings = resetSettings(); showToast("Settings reset to defaults", "info"); }
      openSettings();
    },
  });
}

function bindEvents() {
  document.getElementById("toggleSidebarBtn").innerHTML = ICONS.menu;
  document.getElementById("brandIcon").innerHTML = ICONS.scale;
  document.getElementById("searchIcon").innerHTML = ICONS.search;
  document.getElementById("clearSearchBtn").innerHTML = ICONS.x;
  document.getElementById("bookmarksBtnIcon").innerHTML = ICONS.bookmark;
  els.settingsBtn.innerHTML = ICONS.settings;

  document.getElementById("toggleSidebarBtn").addEventListener("click", () => setSidebarOpen(els.sidebar.classList.contains("collapsed")));
  els.sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));
  document.getElementById("brandHomeBtn").addEventListener("click", goHome);
  els.bookmarksBtn.addEventListener("click", () => showSavedView("bookmarks"));
  els.settingsBtn.addEventListener("click", openSettings);
  els.settingsModal.addEventListener("click", (e) => { if (e.target === els.settingsModal) els.settingsModal.classList.add("hidden"); });

  els.searchInput.addEventListener("input", () => {
    const q = els.searchInput.value;
    els.clearSearchBtn.classList.toggle("hidden", !q);
    if (!q.trim()) { goHome(); return; }
    state.activeView = "search";
    setReaderClass(false);
    renderBreadcrumbs();
    renderSearchResults(els.contentArea, q, searchAll(q, state), {
      onOpenSection: (item) => openByRef(null, item.actId, item.section.section_no),
      onOpenAct: (countryId, act) => openByRef(countryId, act.id, null),
    });
  });

  els.clearSearchBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    els.clearSearchBtn.classList.add("hidden");
    goHome();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.settingsModal.classList.contains("hidden")) { els.settingsModal.classList.add("hidden"); return; }
      if (isMobile() && !els.sidebar.classList.contains("collapsed")) { setSidebarOpen(false); return; }
      if (document.activeElement === els.searchInput) { els.searchInput.blur(); }
      return;
    }
    if (!state.settings.keyboardShortcuts) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "/") { e.preventDefault(); els.searchInput.focus(); }
    if (state.activeView === "reader" && e.key === "ArrowLeft") openSection(state.activeSectionIndex - 1);
    if (state.activeView === "reader" && e.key === "ArrowRight") openSection(state.activeSectionIndex + 1);
  });
}

async function init() {
  applySettingsToDom(state.settings);
  if (isMobile()) setSidebarOpen(false);
  bindEvents();
  try {
    const idx = await fetchCountriesIndex();
    state.countries = idx.countries || [];
    if (!state.countries.length) { goHome(); return; }
    const firstActs = await ensureCountryActs(state.countries[0]);
    if (firstActs[0]) state.actDataCache[firstActs[0].id] = await fetchActData(firstActs[0].file);
    const last = state.settings.rememberLastRead ? loadLastRead() : null;
    if (last) { await openByRef(last.countryId, last.actId, last.sectionNo); return; }
    await selectCountry(state.countries[0]);
  } catch {
    els.contentArea.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">${ICONS.database}</span>
        <strong>Unable to load Bare Acts Database.</strong>
        <span>Check your connection or Hugging Face dataset, then retry.</span>
        <button type="button" id="retryInitBtn" class="btn-secondary">${ICONS.rotateCcw}<span>Retry</span></button>
      </div>
    `;
    document.getElementById("retryInitBtn")?.addEventListener("click", init);
  }
}

init();
