export function searchAll(query, state) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results = [];
  // Search loaded acts and sections
  Object.entries(state.actDataCache).forEach(([actId, actData]) => {
    actData.chapters.forEach((chapter) => {
      chapter.sections.forEach((section) => {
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

  // Also match acts from country indexes if not yet opened
  Object.values(state.actsByCountry).flat().forEach((act) => {
    if (`${act.title} ${act.short_name} ${(act.keywords || []).join(" ")}`.toLowerCase().includes(q)) {
      results.push({ type: "act", act });
    }
  });

  return results.slice(0, 50);
}

export function renderSearchResults(container, query, results, handlers) {
  if (!results.length) {
    container.innerHTML = `<div class="empty-state">No results found for "<strong>${query}</strong>".</div>`;
    return;
  }

  container.innerHTML = `
    <div class="grid-header">
      <h2>Search Results (${results.length})</h2>
    </div>
    <div class="search-results-list" id="searchResultsList"></div>
  `;
  const list = container.querySelector("#searchResultsList");

  results.forEach((item) => {
    const row = document.createElement("div");
    row.className = "search-result-row";
    if (item.type === "section") {
      row.innerHTML = `
        <div>
          <div style="font-weight:600;">${item.section.title}</div>
          <div class="card-meta">${item.actTitle} • Chapter ${item.chapter.chapter_no}</div>
        </div>
        <span class="sec-badge">Sec ${item.section.section_no}</span>
      `;
      row.addEventListener("click", () => handlers.onOpenSection(item));
    } else {
      row.innerHTML = `
        <div>
          <div style="font-weight:600;">${item.act.title}</div>
          <div class="card-meta">${item.act.act_no} • ${item.act.sections_count} Sections</div>
        </div>
        <span class="sec-badge">Act</span>
      `;
      row.addEventListener("click", () => handlers.onOpenAct(item.act));
    }
    list.appendChild(row);
  });
}
