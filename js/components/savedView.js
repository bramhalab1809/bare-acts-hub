import { ICONS } from "../utils/icons.js";
import { escapeHtml } from "../utils/dom.js";

export function renderSavedList(container, options) {
  const { heading, icon, items, removable, onOpenItem, onRemoveItem } = options;

  if (!items.length) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">${icon}</span>
        <span>No ${escapeHtml(heading.toLowerCase())} yet.</span>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="grid-header">
      <h2>${icon}<span>${escapeHtml(heading)} (${items.length})</span></h2>
    </div>
    <div class="search-results-list" id="savedResultsList"></div>
  `;

  const list = container.querySelector("#savedResultsList");
  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "search-result-row";
    row.setAttribute("role", "button");
    row.tabIndex = 0;

    row.innerHTML = `
      <div class="row-main">
        <div class="row-title">${escapeHtml(item.title)}</div>
        <div class="card-meta">${escapeHtml(item.actTitle || item.actId)}</div>
      </div>
      <div class="row-actions">
        <span class="sec-badge">Sec ${escapeHtml(item.sectionNo)}</span>
        ${removable ? `<button type="button" class="icon-btn remove-saved-btn" title="Remove bookmark" aria-label="Remove bookmark">${ICONS.x}</button>` : ""}
        <span class="section-row-arrow">${ICONS.chevronRight}</span>
      </div>
    `;

    const open = () => onOpenItem(item);
    row.addEventListener("click", open);
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter") open();
    });

    if (removable && onRemoveItem) {
      row.querySelector(".remove-saved-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        onRemoveItem(item);
      });
    }

    list.appendChild(row);
  });
}
