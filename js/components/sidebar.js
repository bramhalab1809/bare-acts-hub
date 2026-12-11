import { ICONS } from "../utils/icons.js";
import { escapeHtml } from "../utils/dom.js";

const folderState = {
  quick: true,
  library: true,
};

export function renderSidebar(container, state, handlers) {
  const { countries, activeCountry, actsByCountry, activeAct, activeView, recentCount, bookmarksCount } = state;
  container.innerHTML = "";

  // 1. Quick Access Folder
  const quickSec = document.createElement("div");
  quickSec.className = "sidebar-section";
  const quickBtn = document.createElement("button");
  quickBtn.type = "button";
  quickBtn.className = "sidebar-folder-btn";
  quickBtn.innerHTML = `
    <span>${folderState.quick ? ICONS.chevronDown : ICONS.chevronRight}</span>
    <span>${folderState.quick ? ICONS.folderOpen : ICONS.folder}</span>
    <span>Quick Access</span>
  `;
  quickBtn.addEventListener("click", () => {
    folderState.quick = !folderState.quick;
    renderSidebar(container, state, handlers);
  });
  quickSec.appendChild(quickBtn);

  if (folderState.quick) {
    const body = document.createElement("div");
    body.className = "sidebar-folder-body";
    const items = [
      { id: "home", label: "Home", icon: ICONS.home, count: null, onClick: handlers.onHome },
      { id: "recent", label: "Recently Viewed", icon: ICONS.clock, count: recentCount, onClick: handlers.onRecent },
      { id: "bookmarks", label: "Bookmarks", icon: ICONS.bookmark, count: bookmarksCount, onClick: handlers.onBookmarks },
    ];
    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tree-item ${activeView === item.id ? "active" : ""}`;
      btn.innerHTML = `
        <span class="tree-icon">${item.icon}</span>
        <span class="tree-label">${escapeHtml(item.label)}</span>
        ${item.count !== null ? `<span class="sidebar-pill">${item.count}</span>` : ""}
      `;
      btn.addEventListener("click", item.onClick);
      body.appendChild(btn);
    });
    quickSec.appendChild(body);
  }
  container.appendChild(quickSec);

  // 2. Library Folder
  const libSec = document.createElement("div");
  libSec.className = "sidebar-section";
  const libBtn = document.createElement("button");
  libBtn.type = "button";
  libBtn.className = "sidebar-folder-btn";
  libBtn.innerHTML = `
    <span>${folderState.library ? ICONS.chevronDown : ICONS.chevronRight}</span>
    <span>${folderState.library ? ICONS.folderOpen : ICONS.folder}</span>
    <span>Bare Acts Library</span>
    <span class="sidebar-pill">${countries.length}</span>
  `;
  libBtn.addEventListener("click", () => {
    folderState.library = !folderState.library;
    renderSidebar(container, state, handlers);
  });
  libSec.appendChild(libBtn);

  if (folderState.library) {
    const body = document.createElement("div");
    body.className = "sidebar-folder-body";
    if (!countries.length) {
      body.innerHTML = `<div class="empty-state">No countries found.</div>`;
    } else {
      countries.forEach((country) => {
        const isCountryActive = activeCountry?.id === country.id;
        const countryBtn = document.createElement("button");
        countryBtn.type = "button";
        countryBtn.className = `tree-item ${isCountryActive && !activeAct && activeView === "country" ? "active" : ""}`;
        countryBtn.innerHTML = `
          <span class="tree-icon">${isCountryActive ? ICONS.chevronDown : ICONS.chevronRight}</span>
          <span class="tree-icon">${ICONS.globe}</span>
          <span class="tree-label">${escapeHtml(country.name)}</span>
          <span class="sidebar-pill">${escapeHtml(country.acts_count ?? 0)}</span>
        `;
        countryBtn.addEventListener("click", () => handlers.onSelectCountry(country));
        body.appendChild(countryBtn);

        const acts = actsByCountry[country.id] || [];
        if (isCountryActive && acts.length) {
          const childWrap = document.createElement("div");
          childWrap.className = "tree-children";
          acts.forEach((act) => {
            const actBtn = document.createElement("button");
            actBtn.type = "button";
            actBtn.className = `tree-item ${activeAct?.id === act.id && (activeView === "act" || activeView === "reader") ? "active" : ""}`;
            actBtn.innerHTML = `
              <span class="tree-icon">${ICONS.book}</span>
              <span class="tree-label">${escapeHtml(act.short_name || act.title)}</span>
            `;
            actBtn.addEventListener("click", (e) => {
              e.stopPropagation();
              handlers.onSelectAct(country, act);
            });
            childWrap.appendChild(actBtn);
          });
          body.appendChild(childWrap);
        }
      });
    }
    libSec.appendChild(body);
  }
  container.appendChild(libSec);
}
