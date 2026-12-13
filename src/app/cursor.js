// The admin's custom cursor, carried over to the public site: a small square
// that stretches into a thin crosshair over anything clickable, dims on click,
// pulses when the pointer rests, and leaves a short phosphor trail. It shows
// the inverse of what's beneath it, tinted to a shade of the wordmark's cream
// (a backdrop-filter; see main.css), so it reads on paper and dark ground.
//
// Mouse and trackpad only: on touch screens (no fine pointer) nothing is added
// and the system cursor is left alone. Reduced motion keeps the cursor but
// drops the trail, the entry sweep and the idle pulse.

const INTERACTIVE = [
  "a", "button", "label", "summary", "select",
  '[role="button"]', '[role="link"]', '[tabindex="0"]',
].join(", ");

export function initCursor() {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.documentElement.classList.add("has-site-cursor");

  const el = document.createElement("div");
  el.className = "site-cursor";
  el.setAttribute("aria-hidden", "true");
  document.body.appendChild(el);

  const GHOST_COUNT = 7;
  const ghosts = Array.from({ length: GHOST_COUNT }, () => {
    const g = document.createElement("div");
    g.className = "site-cursor-ghost";
    g.setAttribute("aria-hidden", "true");
    document.body.appendChild(g);
    return g;
  });
  let ghostIdx = 0, lastGX = 0, lastGY = 0, idleTimer = 0;

  const scheduleIdle = () => {
    clearTimeout(idleTimer);
    el.classList.remove("idle-pulse");
    if (still.matches) return;
    idleTimer = setTimeout(() => {
      if (el.classList.contains("visible")) el.classList.add("idle-pulse");
    }, 2000);
  };

  const show = (x, y) => {
    lastGX = x; lastGY = y;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.classList.add("visible");
    if (!still.matches) {
      el.classList.remove("entering");
      void el.offsetWidth;
      el.classList.add("entering");
      el.addEventListener("animationend", () => el.classList.remove("entering"), { once: true });
    }
    scheduleIdle();
  };

  document.addEventListener("mousemove", (e) => {
    if (!el.classList.contains("visible")) { show(e.clientX, e.clientY); return; }
    el.style.left = e.clientX + "px";
    el.style.top = e.clientY + "px";
    scheduleIdle();
    if (still.matches) return;
    if (Math.hypot(e.clientX - lastGX, e.clientY - lastGY) > 10) {
      const g = ghosts[ghostIdx++ % GHOST_COUNT];
      const cross = el.classList.contains("is-interactive");
      g.style.left = lastGX + "px";
      g.style.top = lastGY + "px";
      g.style.width = cross ? "2px" : "7px";
      g.style.height = cross ? "14px" : "7px";
      g.classList.remove("decaying");
      void g.offsetHeight;
      g.classList.add("decaying");
      lastGX = e.clientX; lastGY = e.clientY;
    }
  });

  // Leaving the window hides it; coming back sweeps it in again.
  document.documentElement.addEventListener("mouseleave", () => {
    el.classList.remove("visible", "idle-pulse");
    clearTimeout(idleTimer);
  });

  document.addEventListener("mouseover", (e) => {
    el.classList.toggle("is-interactive", !!e.target.closest?.(INTERACTIVE));
  });

  document.addEventListener("mousedown", () => {
    el.classList.remove("idle-pulse");
    el.classList.add("clicking");
  });
  document.addEventListener("mouseup", () => el.classList.remove("clicking"));
}
