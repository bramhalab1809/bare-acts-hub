import { ICONS } from "../utils/icons.js";

export function renderActChapters(container, actData, onSelectSection) {
  const wrap = document.createElement("div");
  wrap.className = "chapter-list";

  actData.chapters.forEach((chapter) => {
    const card = document.createElement("div");
    card.className = "chapter-card";
    card.innerHTML = `
      <div class="chapter-card-header">
        Chapter ${chapter.chapter_no}: ${chapter.chapter_title}
      </div>
    `;
    chapter.sections.forEach((sec) => {
      const row = document.createElement("div");
      row.className = "section-row";
      row.innerHTML = `
        <span class="sec-badge">Sec ${sec.section_no}</span>
        <span>${sec.title}</span>
      `;
      row.addEventListener("click", () => onSelectSection(chapter, sec));
      card.appendChild(row);
    });
    wrap.appendChild(card);
  });

  container.innerHTML = "";
  container.appendChild(wrap);
}

export function renderSectionReader(container, actData, flatSections, currentIndex, handlers) {
  const item = flatSections[currentIndex];
  const { chapter, section } = item;

  container.innerHTML = `
    <div class="reader-container">
      <div class="reader-header">
        <div>
          <span class="sec-badge">Section ${section.section_no} • Chapter ${chapter.chapter_no}</span>
          <h1 class="reader-title">${section.title}</h1>
        </div>
        <div class="reader-actions">
          <button id="copySecBtn" class="icon-btn" title="Copy Section">${ICONS.copy}</button>
          <button id="bookmarkSecBtn" class="icon-btn" title="Bookmark Section">${ICONS.bookmark}</button>
        </div>
      </div>

      <div class="reader-body">${section.text}</div>

      <div class="reader-nav">
        <button id="prevSecBtn" class="nav-btn" ${currentIndex === 0 ? "disabled" : ""}>&larr; Previous Section</button>
        <button id="nextSecBtn" class="nav-btn" ${currentIndex === flatSections.length - 1 ? "disabled" : ""}>Next Section &rarr;</button>
      </div>
    </div>
  `;

  container.querySelector("#prevSecBtn")?.addEventListener("click", () => handlers.onNavigate(currentIndex - 1));
  container.querySelector("#nextSecBtn")?.addEventListener("click", () => handlers.onNavigate(currentIndex + 1));
  container.querySelector("#copySecBtn")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(`Section ${section.section_no}: ${section.title}

${section.text}`);
  });
  container.querySelector("#bookmarkSecBtn")?.addEventListener("click", () => {
    handlers.onBookmark(actData, chapter, section);
  });
}
