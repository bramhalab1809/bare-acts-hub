import { ICONS } from "../utils/icons.js";

export function renderCountriesGrid(container, countries, onSelectCountry) {
  container.innerHTML = `
    <div class="grid-header">
      <h2>Select Country</h2>
    </div>
    <div class="icon-grid" id="countriesGrid"></div>
  `;
  const grid = container.querySelector("#countriesGrid");
  countries.forEach((country) => {
    const tile = document.createElement("div");
    tile.className = "card-tile";
    tile.innerHTML = `
      <div class="card-icon-wrap">${ICONS.globe}</div>
      <div class="card-title">${country.name}</div>
      <div class="card-meta">${country.acts_count} Act(s) available</div>
    `;
    tile.addEventListener("click", () => onSelectCountry(country));
    grid.appendChild(tile);
  });
}

export function renderActsGrid(container, country, acts, onSelectAct) {
  container.innerHTML = `
    <div class="grid-header">
      <h2>${country.name} — Bare Acts</h2>
    </div>
    <div class="icon-grid" id="actsGrid"></div>
  `;
  const grid = container.querySelector("#actsGrid");
  acts.forEach((act) => {
    const tile = document.createElement("div");
    tile.className = "card-tile";
    tile.innerHTML = `
      <div class="card-icon-wrap">${ICONS.scale}</div>
      <div class="card-title">${act.title}</div>
      <div class="card-meta">${act.act_no} • ${act.chapters_count} Chapters • ${act.sections_count} Sections</div>
    `;
    tile.addEventListener("click", () => onSelectAct(country, act));
    grid.appendChild(tile);
  });
}
