// Minimal, dependency-free toast notifications.

let hideTimer = null;

export function showToast(message, duration = 2200) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }

  el.textContent = message;

  // Restart the animation reliably even if a toast is already visible.
  el.classList.remove("toast-visible");
  // Force reflow so the class removal takes effect before re-adding it.
  void el.offsetWidth;
  el.classList.add("toast-visible");

  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    el.classList.remove("toast-visible");
  }, duration);
}
