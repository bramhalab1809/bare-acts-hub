import { ICONS } from "../utils/icons.js";
import { escapeHtml } from "../utils/dom.js";

const openFolders = {
  appearance: true,
  reader: true,
  student: false,
  storage: false,
};

function renderSwitchRow(key, label, desc, checked) {
  return `
    <div class="setting-row">
      <div class="setting-info">
        <div class="setting-label">${escapeHtml(label)}</div>
        <div class="setting-desc">${escapeHtml(desc)}</div>
      </div>
      <button type="button" class="switch-btn" role="switch" aria-checked="${checked ? "true" : "false"}" aria-label="${escapeHtml(label)}" data-setting-toggle="${key}"></button>
    </div>
  `;
}

function renderSegmentedRow(key, label, desc, options, activeVal) {
  const buttons = options
    .map(
      (o) => `
      <button type="button" class="seg-btn ${activeVal === o.value ? "active" : ""}" data-setting-seg="${key}" data-value="${escapeHtml(o.value)}">
        ${o.icon || ""}<span>${escapeHtml(o.label)}</span>
      </button>`
    )
    .join("");
  return `
    <div class="setting-row">
      <div class="setting-info">
        <div class="setting-label">${escapeHtml(label)}</div>
        <div class="setting-desc">${escapeHtml(desc)}</div>
      </div>
      <div class="segmented" role="group" aria-label="${escapeHtml(label)}">${buttons}</div>
    </div>
  `;
}

function renderFolder(id, icon, title, subtitle, bodyHtml) {
  const isOpen = Boolean(openFolders[id]);
  return `
    <section class="settings-folder${isOpen ? "" : " collapsed"}" data-folder="${id}">
      <button type="button" class="settings-folder-head" data-folder-toggle="${id}" aria-expanded="${isOpen}">
        <span class="settings-folder-icon">${icon}</span>
        <span class="settings-folder-meta">
          <div class="settings-folder-title">${escapeHtml(title)}</div>
          <div class="settings-folder-sub">${escapeHtml(subtitle)}</div>
        </span>
        <span class="tree-icon">${isOpen ? ICONS.chevronDown : ICONS.chevronRight}</span>
      </button>
      <div class="settings-folder-body">${bodyHtml}</div>
    </section>
  `;
}

export function renderSettingsModal(modalEl, settings, stats, handlers) {
  const appearanceBody = [
    renderSegmentedRow("theme", "Theme", "Choose a comfortable reading palette", [
      { value: "light", label: "Light", icon: ICONS.sun },
      { value: "sepia", label: "Sepia", icon: ICONS.bookOpen },
      { value: "dark", label: "Dark", icon: ICONS.moon },
    ], settings.theme),
    renderSwitchRow("compactCards", "Compact Cards", "Show tighter spacing in grids and lists", settings.compactCards),
    renderSwitchRow("highContrast", "High Contrast Borders", "Sharper dividers for long study sessions", settings.highContrast),
  ].join("");

  const readerBody = [
    renderSegmentedRow("fontSize", "Text Size", "Adjust Bare Act section font size", [
      { value: "sm", label: "S" },
      { value: "md", label: "M" },
      { value: "lg", label: "L" },
      { value: "xl", label: "XL" },
    ], settings.fontSize),
    renderSegmentedRow("readingFont", "Reading Font", "Classic legal serif or clean sans-serif", [
      { value: "serif", label: "Serif" },
      { value: "sans", label: "Sans" },
    ], settings.readingFont),
    renderSwitchRow("wideReader", "Wide Reading Column", "Expand section width for desktop screens", settings.wideReader),
    renderSwitchRow("focusMode", "Focus Mode in Reader", "Collapse sidebar and breadcrumbs while reading", settings.focusMode),
    renderSwitchRow("showRepealed", "Show Repealed Sections", "Display repealed sections inside chapter lists", settings.showRepealed),
  ].join("");

  const studentBody = [
    renderSwitchRow("rememberLastRead", "Remember Last Read", "Reopen your last act and section on reload", settings.rememberLastRead),
    renderSwitchRow("autoCollapseChapters", "Auto-Collapse Chapters", "Keep chapters folded as neat accordions", settings.autoCollapseChapters),
    renderSwitchRow("keyboardShortcuts", "Keyboard Shortcuts", "Use / to search and Left/Right arrows in reader", settings.keyboardShortcuts),
    renderSwitchRow("autoCloseMobileSidebar", "Auto-Close Mobile Sidebar", "Close drawer after selecting an item on phone", settings.autoCloseMobileSidebar),
  ].join("");

  const storageBody = `
    <div class="storage-stats">
      <div class="stat-box"><div class="stat-num">${stats.cachedCount}</div><div class="stat-label">Cached Files</div></div>
      <div class="stat-box"><div class="stat-num">${stats.bookmarksCount}</div><div class="stat-label">Bookmarks</div></div>
      <div class="stat-box"><div class="stat-num">${stats.recentCount}</div><div class="stat-label">Recent</div></div>
    </div>
    <div class="setting-row">
      <div class="setting-info">
        <div class="setting-label">Clear Act Cache</div>
        <div class="setting-desc">Force fresh download from Hugging Face dataset</div>
      </div>
      <button type="button" class="danger-btn" data-confirm-action="clearCache">${ICONS.trash}<span>Clear Cache</span></button>
    </div>
    <div class="setting-row">
      <div class="setting-info">
        <div class="setting-label">Clear Recent History</div>
        <div class="setting-desc">Remove all recently viewed sections</div>
      </div>
      <button type="button" class="danger-btn" data-confirm-action="clearRecent">${ICONS.trash}<span>Clear Recent</span></button>
    </div>
    <div class="setting-row">
      <div class="setting-info">
        <div class="setting-label">Reset All Settings</div>
        <div class="setting-desc">Restore default theme, reader, and tool switches</div>
      </div>
      <button type="button" class="danger-btn" data-confirm-action="resetSettings">${ICONS.rotateCcw}<span>Reset Defaults</span></button>
    </div>
  `;

  modalEl.innerHTML = `
    <div class="settings-dialog">
      <div class="settings-header">
        <div class="settings-header-title" id="settingsTitle">${ICONS.settings}<span>Settings</span></div>
        <button type="button" id="closeSettingsBtn" class="icon-btn" title="Close Settings" aria-label="Close Settings">${ICONS.x}</button>
      </div>
      <div class="settings-body">
        ${renderFolder("appearance", ICONS.palette, "Appearance", "Theme, density, and visual contrast", appearanceBody)}
        ${renderFolder("reader", ICONS.bookOpen, "Reader Comfort", "Typography, width, focus mode, repealed filter", readerBody)}
        ${renderFolder("student", ICONS.graduationCap, "Student Tools", "Last read restore, accordions, shortcuts", studentBody)}
        ${renderFolder("storage", ICONS.database, "Data & Storage", "Local cache, history, and defaults", storageBody)}
      </div>
    </div>
  `;

  modalEl.querySelector("#closeSettingsBtn")?.addEventListener("click", handlers.onClose);

  modalEl.querySelectorAll("[data-folder-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-folder-toggle");
      openFolders[id] = !openFolders[id];
      renderSettingsModal(modalEl, settings, stats, handlers);
    });
  });

  modalEl.querySelectorAll("[data-setting-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-setting-toggle");
      handlers.onUpdate(key, !settings[key]);
    });
  });

  modalEl.querySelectorAll("[data-setting-seg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-setting-seg");
      const val = btn.getAttribute("data-value");
      handlers.onUpdate(key, val);
    });
  });

  modalEl.querySelectorAll("[data-confirm-action]").forEach((btn) => {
    let armed = false;
    let timer = null;
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-confirm-action");
      if (!armed) {
        armed = true;
        btn.classList.add("confirming");
        btn.querySelector("span").textContent = "Click to Confirm";
        timer = window.setTimeout(() => {
          armed = false;
          btn.classList.remove("confirming");
          const labels = { clearCache: "Clear Cache", clearRecent: "Clear Recent", resetSettings: "Reset Defaults" };
          if (btn.querySelector("span")) btn.querySelector("span").textContent = labels[action];
        }, 3000);
        return;
      }
      window.clearTimeout(timer);
      handlers.onAction(action);
    });
  });
}
