import { ICONS } from "../utils/icons.js";
import { escapeHtml, isRepealedSection } from "../utils/dom.js";

export function renderActChapters(container, actData, settings, onSelectSection) {
  const showRepealed = settings.showRepealed;
  const autoCollapse = settings.autoCollapseChapters;
  let hiddenRepealed = 0;

  const totalSections = (actData.chapters || []).reduce(
    (sum, ch) => sum + (ch.sections || []).length,
    0
  );

  container.innerHTML = `
    <div class="act-banner">
      <div>
        <div class="act-banner-title">${escapeHtml(actData.title)}</div>
        <div class="act-banner-meta">${escapeHtml(actData.act_no || "")} &bull; ${(actData.chapters || []).length} Chapters &bull; ${totalSections} Sections</div>
      </div>
      <button type="button" id="toggleAllChaptersBtn" class="btn-secondary">
        ${autoCollapse ? ICONS.chevronDown : ICONS.chevronRight}
        <span>${autoCollapse ? "Expand All" : "Collapse All"}</span>
      </button>
    </div>
    <div id="repealedNoteSlot"></div>
    <div class="chapter-list" id="chapterList"></div>
  `;

  const list = container.querySelector("#chapterList");
  const cards = [];

  (actData.chapters || []).forEach((chapter, idx) => {
    const allSections = chapter.sections || [];
    const visibleSections = showRepealed
      ? allSections
      : allSections.filter((s) => {
          const rep = isRepealedSection(s);
          if (rep) hiddenRepealed += 1;
          return !rep;
        });

    const card = document.createElement("div");
    const isCollapsed = autoCollapse && idx > 0;
    card.className = `chapter-card${isCollapsed ? " collapsed" : ""}`;

    const header = document.createElement("button");
    header.type = "button";
    header.className = "chapter-card-header";
    header.setAttribute("aria-expanded", String(!isCollapsed));

    const updateHeaderIcons = (collapsed) => {
      header.setAttribute("aria-expanded", String(!collapsed));
      header.innerHTML = `
        <span class="tree-icon">${collapsed ? ICONS.chevronRight : ICONS.chevronDown}</span>
        <span class="tree-icon">${collapsed ? ICONS.folder : ICONS.folderOpen}</span>
        <span class="chapter-title-text">Chapter ${escapeHtml(chapter.chapter_no)}: ${escapeHtml(chapter.chapter_title)}</span>
        <span class="sidebar-pill">${visibleSections.length}</span>
      `;
    };
    updateHeaderIcons(isCollapsed);

    header.addEventListener("click", () => {
      const nextCollapsed = !card.classList.contains("collapsed");
      card.classList.toggle("collapsed", nextCollapsed);
      updateHeaderIcons(nextCollapsed);
    });

    const secWrap = document.createElement("div");
    secWrap.className = "chapter-sections";

    if (!visibleSections.length) {
      secWrap.innerHTML = `<div class="section-row"><span class="card-meta">All sections in this chapter are hidden by the Repealed Sections filter.</span></div>`;
    } else {
      visibleSections.forEach((sec) => {
        const row = document.createElement("div");
        row.className = "section-row";
        row.setAttribute("role", "button");
        row.tabIndex = 0;
        row.innerHTML = `
          <span class="sec-badge">Sec ${escapeHtml(sec.section_no)}</span>
          <span class="section-row-title">${escapeHtml(sec.title)}</span>
          <span class="section-row-arrow">${ICONS.chevronRight}</span>
        `;
        const open = () => onSelectSection(chapter, sec);
        row.addEventListener("click", open);
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter") open();
        });
        secWrap.appendChild(row);
      });
    }

    card.appendChild(header);
    card.appendChild(secWrap);
    list.appendChild(card);
    cards.push({ card, updateHeaderIcons });
  });

  if (hiddenRepealed > 0) {
    container.querySelector("#repealedNoteSlot").innerHTML =
      `<div class="repealed-note">${hiddenRepealed} repealed section(s) hidden. Turn on "Show Repealed Sections" in Settings to view them.</div>`;
  }

  let allExpanded = !autoCollapse;
  const toggleBtn = container.querySelector("#toggleAllChaptersBtn");
  toggleBtn?.addEventListener("click", () => {
    allExpanded = !allExpanded;
    cards.forEach(({ card, updateHeaderIcons }) => {
      card.classList.toggle("collapsed", !allExpanded);
      updateHeaderIcons(!allExpanded);
    });
    toggleBtn.innerHTML = `${allExpanded ? ICONS.chevronRight : ICONS.chevronDown}<span>${allExpanded ? "Collapse All" : "Expand All"}</span>`;
  });
}

export function renderSectionReader(container, actData, flatSections, currentIndex, options) {
  const { bookmarked, focusMode, onNavigate, onBookmark, onCopy, onToggleFocus } = options;
  const item = flatSections[currentIndex];
  const { chapter, section } = item;
  const prevItem = currentIndex > 0 ? flatSections[currentIndex - 1] : null;
  const nextItem = currentIndex < flatSections.length - 1 ? flatSections[currentIndex + 1] : null;

  container.innerHTML = `
    <div class="reader-container">
      <div class="reader-header">
        <div>
          <span class="sec-badge">Section ${escapeHtml(section.section_no)} &bull; Chapter ${escapeHtml(chapter.chapter_no)}</span>
          <h1 class="reader-title">${escapeHtml(section.title)}</h1>
        </div>
        <div class="reader-actions">
          <button id="copySecBtn" type="button" class="icon-btn" title="Copy Section" aria-label="Copy Section">${ICONS.copy}</button>
          <button id="bookmarkSecBtn" type="button" class="icon-btn ${bookmarked ? "active" : ""}" title="${bookmarked ? "Remove Bookmark" : "Bookmark Section"}" aria-label="${bookmarked ? "Remove Bookmark" : "Bookmark Section"}">
            ${bookmarked ? ICONS.bookmarkFilled : ICONS.bookmark}
          </button>
          <button id="focusSecBtn" type="button" class="icon-btn ${focusMode ? "active" : ""}" title="${focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}" aria-label="${focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}">${ICONS.maximize}</button>
        </div>
      </div>

      <div class="reader-body">${escapeHtml(section.text)}</div>

      <div class="reader-nav">
        <button id="prevSecBtn" type="button" class="nav-btn" ${prevItem ? "" : "disabled"}>
          ${ICONS.chevronLeft}
          <span>${prevItem ? `Prev: Sec ${escapeHtml(prevItem.section.section_no)}` : "Previous"}</span>
        </button>
        <button id="nextSecBtn" type="button" class="nav-btn" ${nextItem ? "" : "disabled"}>
          <span>${nextItem ? `Next: Sec ${escapeHtml(nextItem.section.section_no)}` : "Next"}</span>
          ${ICONS.chevronRight}
        </button>
      </div>
    </div>
  `;

  container.querySelector("#prevSecBtn")?.addEventListener("click", () => onNavigate(currentIndex - 1));
  container.querySelector("#nextSecBtn")?.addEventListener("click", () => onNavigate(currentIndex + 1));

  const copyBtn = container.querySelector("#copySecBtn");
  copyBtn?.addEventListener("click", () => {
    const text = `Section ${section.section_no}: ${section.title}\n\n${section.text}`;
    onCopy(text, copyBtn);
  });

  container.querySelector("#bookmarkSecBtn")?.addEventListener("click", () => {
    onBookmark(actData, chapter, section);
  });

  container.querySelector("#focusSecBtn")?.addEventListener("click", () => {
    onToggleFocus();
  });
}
