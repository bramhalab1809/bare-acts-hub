import { ICONS } from "./icons.js";
import { escapeHtml } from "./dom.js";

const MAX_TOASTS = 3;
const TOAST_MS = 2600;

export function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  while (container.children.length >= MAX_TOASTS) {
    container.firstElementChild?.remove();
  }

  const icon =
    type === "success"
      ? ICONS.check
      : type === "error"
      ? ICONS.x
      : ICONS.sparkles;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, TOAST_MS);
}
