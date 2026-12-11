import { ICONS } from "../utils/icons.js";

export function renderSidebar(container, state, handlers) {
  const { countries, activeCountry, actsByCountry, activeAct } = state;
  if (!countries.length) {
    container.innerHTML = `<div class="empty-state">No countries found.</div>`;
    return;
  }

  container.innerHTML = "";
  countries.forEach((country) => {
    const isCountryActive = activeCountry?.id === country.id;
    const countryEl = document.createElement("div");
    countryEl.className = `tree-item ${isCountryActive && !activeAct ? "active" : ""}`;
    countryEl.innerHTML = `<span>${ICONS.globe}</span><span>${country.name}</span>`;
    countryEl.addEventListener("click", () => handlers.onSelectCountry(country));
    container.appendChild(countryEl);

    const acts = actsByCountry[country.id] || [];
    if (isCountryActive && acts.length) {
      const childWrap = document.createElement("div");
      childWrap.className = "tree-children";
      acts.forEach((act) => {
        const actEl = document.createElement("div");
        actEl.className = `tree-item ${activeAct?.id === act.id ? "active" : ""}`;
        actEl.innerHTML = `<span>${ICONS.book}</span><span>${act.short_name || act.title}</span>`;
        actEl.addEventListener("click", (e) => {
          e.stopPropagation();
          handlers.onSelectAct(country, act);
        });
        childWrap.appendChild(actEl);
      });
      container.appendChild(childWrap);
    }
  });
}
