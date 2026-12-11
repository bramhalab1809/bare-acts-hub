import { ICONS } from "./utils/icons.js";
import { fetchCountriesIndex, fetchCountryActsIndex, fetchActData } from "./api/hfClient.js";
import { renderSidebar } from "./components/sidebar.js";
import { renderCountriesGrid, renderActsGrid } from "./components/gridView.js";
import { renderActChapters, renderSectionReader } from "./components/readerView.js";
import { searchAll, renderSearchResults } from "./components/searchBar.js";

const THEMES = ["light", "sepia", "dark"];

const state = {
  countries: [],
  actsByCountry: {},
  actDataCache: {},
  activeCountry: null,
  activeAct: null,
  activeActData: null,
  flatSections: [],
  activeSectionIndex: null,
  themeIndex: 0,
};

const els = {
  sidebar: document.getElementById("sidebar"),
  sidebarTree: document.getElementById("sidebarTree"),
  countryCountBadge: document.getElementById("countryCountBadge"),
  breadcrumbBar: document.getElementById("breadcrumbBar"),
  contentArea: document.getElementById("contentArea"),
  searchInput: document.getElementById("globalSearchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
};

function initIcons() {
  document.getElementById("toggleSidebarBtn").innerHTML = ICONS.menu;
  document.getElementById("brandIcon").innerHTML = ICONS.scale;
  document.getElementById("searchIcon").innerHTML = ICONS.search;
  document.getElementById("recentBtn").innerHTML = ICONS.clock;
  document.getElementById("bookmarksBtn").innerHTML = ICONS.bookmark;
  document.getElementById("themeBtn").innerHTML = ICONS.sunMoon;
}

function renderBreadcrumbs() {
  const parts = [`<span class="crumb-link" data-nav="home">Home</span>`];
  if (state.activeCountry) {
    parts.push(`/ <span class="crumb-link" data-nav="country">${state.activeCountry.name}</span>`);
  }
  if (state.activeAct) {
    parts.push(`/ <span class="crumb-link" data-nav="act">${state.activeAct.short_name || state.activeAct.title}</span>`);
  }
  if (state.activeSectionIndex !== null && state.flatSections[state.activeSectionIndex]) {
    const sec = state.flatSections[state.activeSectionIndex].section;
    parts.push(`/ <span>Section ${sec.section_no}</span>`);
  }
  els.breadcrumbBar.innerHTML = parts.join(" ");
  els.breadcrumbBar.querySelector('[data-nav="home"]')?.addEventListener("click", goHome);
  els.breadcrumbBar.querySelector('[data-nav="country"]')?.addEventListener("click", () => selectCountry(state.activeCountry));
  els.breadcrumbBar.querySelector('[data-nav="act"]')?.addEventListener("click", () => selectAct(state.activeCountry, state.activeAct));
}

function refreshSidebar() {
  renderSidebar(els.sidebarTree, state, {
    onSelectCountry: selectCountry,
    onSelectAct: selectAct,
  });
}

function goHome() {
  state.activeCountry = null;
  state.activeAct = null;
  state.activeActData = null;
  state.activeSectionIndex = null;
  refreshSidebar();
  renderBreadcrumbs();
  renderCountriesGrid(els.contentArea, state.countries, selectCountry);
}

async function selectCountry(country) {
  state.activeCountry = country;
  state.activeAct = null;
  state.activeActData = null;
  state.activeSectionIndex = null;
  els.contentArea.innerHTML = `<div class="loading-state">Loading ${country.name} Acts...</div>`;

  if (!state.actsByCountry[country.id]) {
    const idx = await fetchCountryActsIndex(country.index_file);
    state.actsByCountry[country.id] = idx.acts || [];
  }
  refreshSidebar();
  renderBreadcrumbs();
  renderActsGrid(els.contentArea, country, state.actsByCountry[country.id], selectAct);
}

async function selectAct(country, act) {
  state.activeCountry = country;
  state.activeAct = act;
  state.activeSectionIndex = null;
  els.contentArea.innerHTML = `<div class="loading-state">Loading ${act.title}...</div>`;

  if (!state.actDataCache[act.id]) {
    state.actDataCache[act.id] = await fetchActData(act.file);
  }
  const actData = state.actDataCache[act.id];
  state.activeActData = actData;
  state.flatSections = [];
  actData.chapters.forEach((ch) => {
    ch.sections.forEach((sec) => state.flatSections.push({ chapter: ch, section: sec }));
  });

  refreshSidebar();
  renderBreadcrumbs();
  renderActChapters(els.contentArea, actData, (chapter, section) => {
    const idx = state.flatSections.findIndex((x) => x.section.section_no === section.section_no);
    openSection(idx);
  });
}

function openSection(index) {
  state.activeSectionIndex = index;
  saveRecent(state.activeAct, state.flatSections[index].section);
  renderBreadcrumbs();
  renderSectionReader(els.contentArea, state.activeActData, state.flatSections, index, {
    onNavigate: openSection,
    onBookmark: toggleBookmark,
  });
}

function saveRecent(act, section) {
  if (!act || !section) return;
  const list = JSON.parse(localStorage.getItem("bare_acts_recent") || "[]").filter(
    (x) => !(x.actId === act.id && x.sectionNo === section.section_no)
  );
  list.unshift({ actId: act.id, actTitle: act.short_name, sectionNo: section.section_no, title: section.title });
  localStorage.setItem("bare_acts_recent", JSON.stringify(list.slice(0, 20)));
}

function toggleBookmark(actData, chapter, section) {
  const list = JSON.parse(localStorage.getItem("bare_acts_bookmarks") || "[]");
  const exists = list.some((x) => x.actId === actData.id && x.sectionNo === section.section_no);
  const next = exists
    ? list.filter((x) => !(x.actId === actData.id && x.sectionNo === section.section_no))
    : [{ actId: actData.id, actTitle: actData.short_name, sectionNo: section.section_no, title: section.title }, ...list];
  localStorage.setItem("bare_acts_bookmarks", JSON.stringify(next));
  alert(exists ? "Removed from Bookmarks" : `Bookmarked Section ${section.section_no}`);
}

function showSavedList(storageKey, heading) {
  const list = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (!list.length) {
    els.contentArea.innerHTML = `<div class="empty-state">No ${heading.toLowerCase()} yet.</div>`;
    return;
  }
  els.contentArea.innerHTML = `
    <div class="grid-header"><h2>${heading}</h2></div>
    <div class="search-results-list">
      ${list
        .map(
          (item) => `
        <div class="search-result-row">
          <div>
            <div style="font-weight:600;">${item.title}</div>
            <div class="card-meta">${item.actTitle}</div>
          </div>
          <span class="sec-badge">Sec ${item.sectionNo}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
}

async function init() {
  initIcons();
  document.getElementById("toggleSidebarBtn").addEventListener("click", () => {
    els.sidebar.classList.toggle("collapsed");
  });
  document.getElementById("brandHomeBtn").addEventListener("click", goHome);
  document.getElementById("themeBtn").addEventListener("click", () => {
    state.themeIndex = (state.themeIndex + 1) % THEMES.length;
    document.documentElement.setAttribute("data-theme", THEMES[state.themeIndex]);
  });
  document.getElementById("recentBtn").addEventListener("click", () => showSavedList("bare_acts_recent", "Recently Viewed"));
  document.getElementById("bookmarksBtn").addEventListener("click", () => showSavedList("bare_acts_bookmarks", "Bookmarks"));

  els.searchInput.addEventListener("input", () => {
    const q = els.searchInput.value;
    els.clearSearchBtn.classList.toggle("hidden", !q);
    if (!q.trim()) {
      goHome();
      return;
    }
    const results = searchAll(q, state);
    renderSearchResults(els.contentArea, q, results, {
      onOpenSection: (item) => {
        const idx = state.flatSections.findIndex((x) => x.section.section_no === item.section.section_no);
        if (idx >= 0) openSection(idx);
      },
      onOpenAct: (act) => selectAct(state.activeCountry || state.countries[0], act),
    });
  });

  els.clearSearchBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    els.clearSearchBtn.classList.add("hidden");
    goHome();
  });

  try {
    const idx = await fetchCountriesIndex();
    state.countries = idx.countries || [];
    els.countryCountBadge.textContent = String(state.countries.length);
    // Preload first country & first act so search works immediately
    if (state.countries.length) {
      await selectCountry(state.countries[0]);
      const firstAct = state.actsByCountry[state.countries[0].id]?.[0];
      if (firstAct) {
        state.actDataCache[firstAct.id] = await fetchActData(firstAct.file);
      }
    } else {
      goHome();
    }
  } catch (err) {
    els.contentArea.innerHTML = `
      <div class="empty-state">
        <strong>Database not uploaded yet.</strong><br/><br/>
        Upload <code>countries-index.json</code> and <code>countries/I/India/...</code> to
        <code>Bramha1809/bare-acts-db</code> on Hugging Face, then refresh!
      </div>
    `;
  }
}

init();
