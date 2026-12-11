import { ICONS } from "../utils/icons.js";
import { escapeHtml } from "../utils/dom.js";

export function renderCountriesGrid(container, countries, onSelectCountry) {
  container.innerHTML = `
    <div class="grid-header">
      <h2>${ICONS.globe}<span>Select Jurisdiction</span></h2>
    </div>
    <div class="icon-grid" id="countriesGrid"></div>
  `;
  const grid = container.querySelector("#countriesGrid");
  if (!countries.length) {
    grid.innerHTML = `<div class="empty-state"><span class="empty-icon">${ICONS.globe}</span><span>No jurisdictions available yet.</span></div>`;
    return;
  }

  countries.forEach((country) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "card-tile";
    tile.innerHTML = `
      <div class="card-top">
        <div class="card-icon-wrap">${ICONS.globe}</div>
        ${country.code ? `<span class="card-badge">${escapeHtml(country.code)}</span>` : ""}
      </div>
      <div class="card-title">${escapeHtml(country.name)}</div>
      <div class="card-meta">${ICONS.book}<span>${escapeHtml(country.acts_count ?? 0)} Act(s) available</span></div>
    `;
    tile.addEventListener("click", () => onSelectCountry(country));
    grid.appendChild(tile);
  });
}

export function renderActsGrid(container, country, acts, onSelectAct) {
  container.innerHTML = `
    <div class="grid-header">
      <h2>${ICONS.scale}<span>${escapeHtml(country.name)} — Bare Acts</span></h2>
    </div>
    <div class="icon-grid" id="actsGrid"></div>
  `;
  const grid = container.querySelector("#actsGrid");
  if (!acts.length) {
    grid.innerHTML = `<div class="empty-state"><span class="empty-icon">${ICONS.book}</span><span>No Bare Acts added for ${escapeHtml(country.name)} yet.</span></div>`;
    return;
  }

  acts.forEach((act) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "card-tile";
    const keywords = Array.isArray(act.keywords) ? act.keywords.slice(0, 3) : [];
    const chipsHtml = keywords.length
      ? `<div class="chip-row">${keywords.map((k) => `<span class="chip">${escapeHtml(k)}</span>`).join("")}</div>`
      : "";

    tile.innerHTML = `
      <div class="card-top">
        <div class="card-icon-wrap">${ICONS.scale}</div>
        ${act.year ? `<span class="card-badge">${escapeHtml(act.year)}</span>` : ""}
      </div>
      <div class="card-title">${escapeHtml(act.title)}</div>
      ${act.category ? `<div class="card-meta">${ICONS.graduationCap}<span>${escapeHtml(act.category)}</span></div>` : ""}
      <div class="card-meta">${ICONS.fileText}<span>${escapeHtml(act.act_no || "")} &bull; ${escapeHtml(act.chapters_count ?? 0)} Chapters &bull; ${escapeHtml(act.sections_count ?? 0)} Sections</span></div>
      ${chipsHtml}
    `;
    tile.addEventListener("click", () => onSelectAct(country, act));
    grid.appendChild(tile);
  });
}
