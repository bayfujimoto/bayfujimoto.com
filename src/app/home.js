// The homepage — the composition laid out by hand on the "Homepage
// composition" canvas (2026-12-13), drawn flat. Each piece is a desk document
// (desk-docs.js) painted by the same paper code the 3D desk used (paper.js),
// shown as a 2D canvas inside a button: no WebGL, nothing redrawn once painted.
//
// Clusters are series and documents are subcollections. A document opens its
// subcollection's grid; the series level is this page with that cluster in
// focus (panels.js makeFocusSheet sets the state, this module dims the rest).
// Positions live in src/content/home-layout.json: a 1440 × 900 desktop screen
// scaled to fit the window, and a 390-wide phone column that scrolls.
// The 3D desk this replaced is kept on the `desk-3d` branch.

import { navigate } from "./router.js";
import { subscribe, getState } from "./state.js";
import { buildDocBundles, DEFAULT_LAYOUT } from "./desk-docs.js";
import { renderPaper, ensureFonts } from "./paper.js";
import HOME from "../content/home-layout.json";
import { mountChalk, drawChalk, drawTitleMark, clearChalk } from "./home-chalk.js";
import "../styles/home.css";

const PHONE_MAX = 600;    // px of window width at and below which the phone layout is used
const MIN_TARGET = 44;    // px: the smallest tap target (CLAUDE.md, touch targets)
const FLAT = new Set(["labor", "accumulation"]);

let root = null, stage = null, archive = null, specs = null, built = null;

const layoutName = () => (window.innerWidth <= PHONE_MAX ? "phone" : "desktop");

const cap = (t) => (!t ? t : t.length <= 3 ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1));
const records = (n) => `${n} ${n === 1 ? "record" : "records"}`;

// Where a piece leads, and what it is called. Labor and accumulation have no
// subcollections: their pieces open the series' grid.
function destinationOf(bundle, spec) {
  const s = archive.series[bundle];
  if (FLAT.has(bundle) || !spec.sub || !s?.subcollections?.[spec.sub]) {
    const n = s ? (s.items?.length ?? Object.values(s.subcollections || {}).reduce((t, sc) => t + sc.items.length, 0)) : 0;
    const what = spec.label && spec.label !== spec.key ? `, ${spec.label}` : "";
    return { patch: { layer: "browse", series: bundle, subcollection: null, view: "all", item: null }, label: `${s?.label || bundle}${what}: ${records(n)}` };
  }
  const sc = s.subcollections[spec.sub];
  return { patch: { layer: "browse", series: bundle, subcollection: spec.sub, view: null, item: null }, label: `${s.label}, ${cap(sc.label)}: ${records(sc.items.length)}` };
}

export async function mountHome(arc, mountEl) {
  archive = arc;
  const accIds = new Set();
  for (const L of ["desktop", "phone"]) HOME[L].pieces.forEach((p) => { if (p.bundle === "accumulation") accIds.add(p.key); });
  const bundles = buildDocBundles(archive, { ...DEFAULT_LAYOUT, accumulation: [...accIds] });
  specs = new Map();
  bundles.forEach((b) => b.docs.forEach((d) => specs.set(`${b.id}/${d.key}`, d)));

  root = document.createElement("div");
  root.className = "home";
  const sizer = document.createElement("div");
  sizer.className = "home__sizer";
  stage = document.createElement("div");
  stage.className = "home__stage";
  sizer.appendChild(stage);
  root.appendChild(sizer);
  mountEl.appendChild(root);
  // A tap on the table itself, away from any document, puts the oval away.
  root.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest(".home__piece")) hoverClear(); });

  await ensureFonts();
  const painted = build();
  window.addEventListener("resize", onResize);
  subscribe(onState);
  onState(getState());
  return painted;
}

let resizeTimer = 0;
function onResize() {
  if (built !== layoutName()) { build(); return; }
  fit();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(repaintIfBlurry, 250);
}

// Lay out the current layout's pieces and paint them. Resolves once every
// sheet is painted (or has failed).
function build() {
  const name = layoutName();
  const L = HOME[name];
  built = name;
  stage.innerHTML = "";
  shownCaption = null;
  armed = null;
  root.dataset.layout = name;
  stage.style.width = `${L.width}px`;
  stage.style.height = `${L.height}px`;

  const byCluster = new Map(HOME.clusters.map((c) => [c, []]));
  const jobs = [];
  L.pieces.forEach((p, z) => {
    const spec = specs.get(`${p.bundle}/${p.key}`);
    if (!spec) return;
    const { patch, label } = destinationOf(p.bundle, spec);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `home__piece home__piece--${p.key.startsWith("EPH-") ? "scan" : p.key}`;
    btn.dataset.cluster = p.bundle;
    btn.setAttribute("aria-label", label);
    const h = p.h || Math.round((p.w * spec.h) / spec.w);
    Object.assign(btn.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${h}px`, zIndex: String(z + 1) });
    if (p.rot) btn.style.transform = `rotate(${p.rot}deg)`;
    btn.dataset.w = p.w; btn.dataset.h = h;
    // On touch there is no hover, so the first tap does what hover does
    // (circles the series, shows the caption) and a second tap on the same
    // document opens it.
    btn.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; });
    btn.addEventListener("click", () => {
      if (lastPointer === "touch" && armed !== btn) { armed = btn; hoverOn(btn); return; }
      armed = null;
      navigate(patch);
    });
    // Pointing at a document (or tabbing to it) circles its series in chalk
    // and puts what it holds where the intro stands.
    btn.dataset.caption = spec.sub ? `${p.bundle}/${spec.sub}` : p.bundle;
    btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hoverOn(btn); });
    btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hoverOff(); });
    btn.addEventListener("focus", () => { if (btn.matches(":focus-visible")) hoverOn(btn); });
    btn.addEventListener("blur", hoverOff);
    byCluster.get(p.bundle)?.push(btn);
    jobs.push(paint(btn, spec, p));
  });
  // Tab order follows the clusters, not the stacking order.
  for (const c of HOME.clusters) byCluster.get(c).forEach((b) => stage.appendChild(b));

  const wm = L.wordmark;
  const word = document.createElement("button");
  word.type = "button";
  word.className = "home__wordmark";
  word.textContent = "bayfujimoto";
  Object.assign(word.style, { left: `${wm.x}px`, top: `${wm.y}px`, fontSize: `${wm.size}px` });
  word.addEventListener("click", () => navigate({ layer: "desk", series: null, subcollection: null, view: null, item: null }));
  // Pointing at the title draws a chalk smiley beside it.
  const titleOn = () => { clearTimeout(leaveTimer); if (root.dataset.focus) return; tiltPieces([]); showCaption(null); drawTitleMark(word); };
  word.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") titleOn(); });
  word.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hoverOff(); });
  word.addEventListener("focus", () => { if (word.matches(":focus-visible")) titleOn(); });
  word.addEventListener("blur", hoverOff);
  stage.prepend(word);
  if (L.tagline) {
    const t = document.createElement("p");
    t.className = "home__tagline";
    t.textContent = L.tagline.text;
    Object.assign(t.style, { left: `${L.tagline.x}px`, top: `${L.tagline.y}px`, fontSize: `${L.tagline.size}px` });
    word.after(t);
  }
  intro = null;
  if (L.intro && archive.guide?.intro) {
    const p = document.createElement("p");
    p.className = "home__intro";
    p.setAttribute("aria-live", "polite");
    p.textContent = archive.guide.intro;
    intro = p;
    // Bottom-aligned: the text grows upward from a line just above the wordmark.
    const bottom = L.height - (L.wordmark.y - (L.intro.gap ?? 36));
    Object.assign(p.style, { left: `${L.intro.x}px`, bottom: `${bottom}px`, width: `${L.intro.w}px`, fontSize: `${L.intro.size}px` });
    stage.appendChild(p);
  }

  caption?.remove();
  caption = null;
  if (!intro) {
    caption = document.createElement("p");
    caption.className = "home__caption";
    caption.setAttribute("aria-live", "polite");
    root.appendChild(caption);
  }
  mountChalk(stage);
  fit();
  onState(getState());
  return Promise.all(jobs);
}

// Turn the pointed-at document a couple of degrees, clockwise or not at
// random (the accumulation fan spreads open); the rest go back flat.
let tilted = [];
function tiltPieces(list) {
  if (list.length && list.every((b) => tilted.includes(b))) return;
  tilted.forEach((b) => b.classList.remove("home__piece--tilt"));
  // Big sheets turn less, so the edge moves about as far as a small one's.
  const size = Math.max(...list.map((b) => Math.max(parseFloat(b.style.width), parseFloat(b.style.height))), 1);
  const deg = (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 1.5) * Math.max(0.3, Math.min(1, 260 / size));
  // The accumulation fan opens instead: left sheets turn one way, right the
  // other, so the stack spreads like a hand of cards.
  const fan = list.length > 1 ? [...list].sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)) : null;
  list.forEach((b) => {
    const d = fan ? (fan.indexOf(b) / (fan.length - 1) - 0.5) * 2 * (3 + Math.random()) : deg;
    b.style.setProperty("--tilt", `${d.toFixed(2)}deg`);
    b.classList.add("home__piece--tilt");
  });
  tilted = list;
}

// ── Hover: chalk mark + caption ──────────────────────────────────────────────
let intro = null, caption = null, leaveTimer = 0, swapTimer = 0, shownCaption = null;
let lastPointer = "mouse", armed = null;

function hoverOn(btn) {
  clearTimeout(leaveTimer);
  if (root.dataset.focus) return;
  const cluster = btn.dataset.cluster;
  tiltPieces(cluster === "accumulation"
    ? [...stage.querySelectorAll('.home__piece[data-cluster="accumulation"]')] : [btn]);
  // The chalk label reads "Series, Subcollection" (just the series where
  // there are no subcollections) and changes from document to document; the
  // oval is only redrawn for a different series.
  const [series, sub] = btn.dataset.caption.split("/");
  const sLabel = archive.series[series]?.label || series;
  const subLabel = sub ? (archive.series[series]?.subcollections?.[sub]?.label || sub).toLowerCase() : null;
  drawChalk(cluster, [...stage.querySelectorAll(`.home__piece[data-cluster="${cluster}"]`)], subLabel ? `${sLabel}, ${subLabel}` : sLabel);
  showCaption(HOME.captions?.[btn.dataset.caption] || null);
}

// Leaving a document puts the guide text back, but the oval and its label
// stay until another series is pointed at (or the page moves on). A short
// grace period keeps the caption steady across the gap between two documents.
function hoverOff() {
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(hoverClear, 140);
}

// Clear everything, the oval and its label included: the pointer leaving the
// documents (after a short grace, so moving between pieces of one series
// keeps the oval), a tap on the bare table, or leaving the homepage.
function hoverClear() {
  clearTimeout(leaveTimer);
  armed = null;
  tiltPieces([]);
  clearChalk();
  showCaption(null);
}

// Swap the intro's words for a caption (null puts the intro back), with a
// quick fade between them.
function showCaption(text) {
  // The desktop puts it in the intro's place; the phone has no intro, so it
  // gets a line of its own at the foot of the screen.
  const el = intro || caption;
  if (!el || shownCaption === text) return;
  shownCaption = text;
  clearTimeout(swapTimer);
  el.classList.add("home__intro--swapping");
  swapTimer = setTimeout(() => {
    el.textContent = text || (el === intro ? archive.guide.intro : "");
    el.classList.toggle("home__intro--caption", !!text);
    el.classList.remove("home__intro--swapping");
  }, 120);
}

// Scale the reference screen to the window: desktop fits whole and centres;
// phone fills the width and scrolls.
let scale = 1;
function fit() {
  const L = HOME[built];
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  scale = built === "phone" ? vw / L.width : Math.min(vw / L.width, vh / L.height);
  const left = Math.max(0, (vw - L.width * scale) / 2);
  const top = built === "phone" ? 0 : Math.max(0, (vh - L.height * scale) / 2);
  stage.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
  root.style.setProperty("--home-h", `${L.height * scale}px`);
  // A piece drawn smaller than a fingertip gets an invisible margin that
  // brings its target up to MIN_TARGET (in reference px, so ÷ scale).
  stage.querySelectorAll(".home__piece").forEach((b) => {
    const hx = Math.max(0, (MIN_TARGET / scale - Number(b.dataset.w)) / 2);
    const hy = Math.max(0, (MIN_TARGET / scale - Number(b.dataset.h)) / 2);
    b.style.setProperty("--hit-x", `${hx}px`);
    b.style.setProperty("--hit-y", `${hy}px`);
  });
}

// Paint one sheet at the pixel density it is shown at.
async function paint(btn, spec, p) {
  const density = (p.w * scale * (window.devicePixelRatio || 1)) / spec.w;
  btn.dataset.density = density;
  try {
    const r = await renderPaper({ ...spec, layers: (spec.layers || []).map((l) => ({ ...l })) }, Math.min(8, Math.max(1, density)));
    const c = r && r.canvas;
    if (!c) return;
    c.className = "home__sheet";
    c.setAttribute("aria-hidden", "true");
    btn.replaceChildren(c);
    // A print turns to match its photo (paper.js autoOrient): follow the
    // sheet's own proportions unless the layout crops it.
    if (!p.h) {
      const h = Math.round((p.w * c.height) / c.width);
      btn.style.height = `${h}px`; btn.dataset.h = h;
    }
    requestAnimationFrame(() => btn.classList.add("home__piece--painted"));
  } catch (e) {
    console.warn("[home] could not paint", spec.key, e);
  }
}

// After a resize that enlarges the stage, sheets drawn for the old size read
// soft: repaint those now more than 1.5× under their shown density.
function repaintIfBlurry() {
  const L = HOME[built];
  stage.querySelectorAll(".home__piece").forEach((btn, i) => {
    const want = (Number(btn.dataset.w) * scale * (window.devicePixelRatio || 1));
    const c = btn.querySelector("canvas");
    if (c && c.width * 1.5 < want) {
      const p = L.pieces.find((q) => q.x === parseFloat(btn.style.left) && q.y === parseFloat(btn.style.top));
      const spec = p && specs.get(`${p.bundle}/${p.key}`);
      if (spec) paint(btn, spec, p);
    }
  });
}

// The series level is this page with one cluster in focus.
function onState(state) {
  if (!root) return;
  // Leaving the homepage (opening a grid, a record, a series) drops the hover.
  if (state.layer !== "desk") hoverClear();
  // Only the series level itself (its URL, or its breadcrumb) focuses a cluster;
  // a grid or record opened from the homepage leaves the composition whole.
  const focus = state.layer === "series" && HOME.clusters.includes(state.series) ? state.series : null;
  if ((root.dataset.focus || null) === focus) return;
  if (focus) root.dataset.focus = focus; else delete root.dataset.focus;
  if (focus && built === "phone" && state.layer === "series") {
    const first = stage.querySelector(`.home__piece[data-cluster="${focus}"]`);
    first?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}
