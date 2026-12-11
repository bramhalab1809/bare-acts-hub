import { ICONS } from "../utils/icons.js";
import { escapeHtml } from "../utils/dom.js";

export function searchAll(query, state) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results = [];

  Object.entries(state.actDataCache).forEach(([actId, actData]) => {
    (actData.chapters || []).forEach((chapter) => {
      (chapter.sections || []).forEach((section) => {
        const hay = `${section.section_no} ${section.title} ${actData.title} ${actData.short_name}`.toLowerCase();
        if (hay.includes(q)) {
          results.push({
            type: "section",
            actId,
            actTitle: actData.short_name || actData.title,
            chapter,
            section,
          });
        }
      });
    });
  });

  Object.entries(state.actsByCountry).forEach(([countryId, acts]) => {
    (acts || []).forEach((act) => {
      const hay = `${act.title} ${act.short_name} ${act.category || ""} ${(act.keywords || []).join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({ type: "act", countryId, act });
      }
    });
  });

  return results.slice(0, 50);
}

export function renderSearchResults(container, query, results, handlers) {
  if (!results.length) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">${ICONS.search}</span>
        <span>No results found for <strong>"${escapeHtml(query)}"</strong>.</span>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="grid-header">
      <h2>${ICONS.search}<span>Search Results (${results.length})</span></h2>
    </div>
    <div class="search-results-list" id="searchResultsList"></div>
  `;
  const list = container.querySelector("#searchResultsList");

  results.forEach((item) => {
    const row = document.createElement("div");
    row.className = "search-result-row";
    row.setAttribute("role", "button");
    row.tabIndex = 0;

    if (item.type === "section") {
      row.innerHTML = `
        <div class="row-main">
          <div class="row-title">${escapeHtml(item.section.title)}</div>
          <div class="card-meta">${escapeHtml(item.actTitle)} &bull; Chapter ${escapeHtml(item.chapter.chapter_no)}</div>
        </div>
        <div class="row-actions">
          <span class="sec-badge">Sec ${escapeHtml(item.section.section_no)}</span>
          <span class="section-row-arrow">${ICONS.chevronRight}</span>
        </div>
      `;
      const open = () => handlers.onOpenSection(item);
      row.addEventListener("click", open);
      row.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
    } else {
      row.innerHTML = `
        <div class="row-main">
          <div class="row-title">${escapeHtml(item.act.title)}</div>
          <div class="card-meta">${escapeHtml(item.act.act_no || "")} &bull; ${escapeHtml(item.act.sections_count ?? 0)} Sections</div>
        </div>
        <div class="row-actions">
          <span class="sec-badge">Act</span>
          <span class="section-row-arrow">${ICONS.chevronRight}</span>
        </div>
      `;
      const open = () => handlers.onOpenAct(item.countryId, item.act);
      row.addEventListener("click", open);
      row.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
    }
    list.appendChild(row);
  });
}
