// A chalk oval, drawn by hand around one series on the homepage, with the
// series and subcollection written beside it in the same chalk.
//
// No two ovals match: each one starts somewhere near the top, runs counter-
// clockwise, leans, sits a little off-centre, is a little too small or too
// big, and overshoots its own start. The hand goes round at an even pace
// and lifts off at the end, so the last stretch thins and fades. The grain
// is an SVG filter (noise that roughens the edge and knocks small holes in
// the stroke).
//
// The line is a run of short segments rather than one path, so each can carry
// its own width and opacity (the trailing tail); drawing it is a JS animation
// that reveals them in order at a constant speed.

const NS = "http://www.w3.org/2000/svg";
const WIDTH = 5;          // reference px: the chalk line at full pressure
const DURATION = 310;     // ms for the whole loop
const PER_CHAR = 16;      // ms to write each letter of the label
const SEGMENTS = 120;
const TAIL = 0.25;        // the last quarter of the stroke trails off

let svg = null, group = null, label = null, current = null, raf = 0, labelRaf = 0, labelText = "";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function mountChalk(stage) {
  cancelAnimationFrame(raf);
  svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "home__chalk");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
    <defs>
      <filter id="home-chalk" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="edge"/>
        <feDisplacementMap in="SourceGraphic" in2="edge" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="rough"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="11" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.6 0 0 0 1.55" result="holes"/>
        <feComposite in="rough" in2="holes" operator="in"/>
      </filter>
    </defs>`;
  group = document.createElementNS(NS, "g");
  group.setAttribute("class", "home__chalk-line");
  group.setAttribute("filter", "url(#home-chalk)");
  label = document.createElementNS(NS, "text");
  label.setAttribute("class", "home__chalk-label");
  label.setAttribute("filter", "url(#home-chalk)");
  svg.append(group, label);
  stage.appendChild(svg);
  current = null;
}

// Draw the oval around these buttons (one series' pieces) and write the label
// beside it. If that series is already circled, the oval stays and only the
// label is rewritten (moving between documents of one series).
export function drawChalk(cluster, pieces, name) {
  if (!svg) return;
  if (current === cluster) { writeLabel(name); return; }
  current = cluster;
  cancelAnimationFrame(raf);
  svg.classList.remove("home__chalk--fading");
  const pts = ovalPoints(boundsOf(pieces));

  group.replaceChildren();
  const segs = [];
  const pw = [rnd(1.5, 3.5), rnd(0, 6), rnd(1, 3), rnd(0, 6)];
  for (let i = 0; i < SEGMENTS; i++) {
    const t0 = i / SEGMENTS, t1 = (i + 1) / SEGMENTS;
    const seg = document.createElementNS(NS, "path");
    seg.setAttribute("d", pathThrough(slice(pts, t0, t1)));
    seg.setAttribute("pathLength", "1");
    const mid = (t0 + t1) / 2;
    // Pressure: a quick press-in at the start, full through the body, and a
    // lift over the tail that thins the line and lets it go faint.
    const lift = mid > 1 - TAIL ? (1 - mid) / TAIL : 1;
    const press = Math.min(1, mid / 0.03);
    // Pressure drifts as the hand goes round: heavier in places, lighter in others.
    const drift = 0.78 + 0.22 * Math.sin(mid * Math.PI * 2 * pw[0] + pw[1]) * Math.sin(mid * Math.PI * pw[2] + pw[3]);
    seg.style.strokeWidth = (WIDTH * drift * (0.3 + 0.7 * Math.min(press, lift ** 0.9))).toFixed(2);
    seg.style.opacity = ((0.1 + 0.9 * lift ** 0.7) * (0.85 + 0.15 * drift)).toFixed(2);
    seg.style.strokeDasharray = "1";
    seg.style.strokeDashoffset = "1";
    group.appendChild(seg);
    segs.push(seg);
  }
  placeLabel(pts);
  labelText = "";
  writeLabel(name);
  if (reduced()) { segs.forEach((s) => (s.style.strokeDashoffset = "0")); return; }
  const startAt = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - startAt) / DURATION);
    // An even hand: full speed from the first moment, no ramp up or down.
    const p = t;
    const done = p * SEGMENTS;
    segs.forEach((s, i) => { s.style.strokeDashoffset = String(Math.max(0, Math.min(1, 1 - (done - i)))); });
    if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// Write the label on, left to right, starting at once.
function writeLabel(name) {
  if (!name || name === labelText) return;
  labelText = name;
  cancelAnimationFrame(labelRaf);
  label.textContent = name;
  label.style.opacity = "1";
  if (reduced()) { label.style.clipPath = "none"; return; }
  label.style.clipPath = "inset(-30% 100% -30% -10%)";
  const startAt = performance.now(), dur = Math.max(160, name.length * PER_CHAR);
  const tick = (now) => {
    const w = Math.min(1, (now - startAt) / dur);
    label.style.clipPath = `inset(-30% ${((1 - w) * 100).toFixed(1)}% -30% -10%)`;
    if (w < 1) labelRaf = requestAnimationFrame(tick);
  };
  labelRaf = requestAnimationFrame(tick);
}

export function clearChalk() {
  if (!svg || current === null) return;
  current = null;
  labelText = "";
  cancelAnimationFrame(raf);
  cancelAnimationFrame(labelRaf);
  svg.classList.add("home__chalk--fading");
}

// The pieces' extent in stage px, counting each one's rotation about its centre.
function boundsOf(pieces) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const b of pieces) {
    const x = parseFloat(b.style.left), y = parseFloat(b.style.top);
    const w = parseFloat(b.style.width), h = parseFloat(b.style.height);
    const rot = ((parseFloat((b.style.transform.match(/rotate\(([-\d.]+)deg\)/) || [])[1]) || 0) * Math.PI) / 180;
    const cx = x + w / 2, cy = y + h / 2;
    const ex = (Math.abs(Math.cos(rot)) * w + Math.abs(Math.sin(rot)) * h) / 2;
    const ey = (Math.abs(Math.sin(rot)) * w + Math.abs(Math.cos(rot)) * h) / 2;
    x0 = Math.min(x0, cx - ex); x1 = Math.max(x1, cx + ex);
    y0 = Math.min(y0, cy - ey); y1 = Math.max(y1, cy + ey);
  }
  return { x0, y0, x1, y1 };
}

const rnd = (a, b) => a + Math.random() * (b - a);

// One hand-drawn loop around the box, as points from start to finish.
//
// Two things make a drawn oval read as drawn. The shape is uneven but not
// lumpy: one end a little fuller, one side a little flatter, the curve
// tightening where the wrist turns. And the loop does not close: the hand
// moves while it draws, so the centre and the size drift over the stroke and
// the end comes back past the start on a different track, crossing it at an
// angle (inside or outside), before carrying on and lifting off.
function ovalPoints({ x0, y0, x1, y1 }) {
  const w = x1 - x0, h = y1 - y0;
  const cx = x0 + w / 2 + rnd(-0.06, 0.06) * w;
  const cy = y0 + h / 2 + rnd(-0.06, 0.06) * h;
  const size = rnd(1.0, 1.14);
  // Four half-axes: left and right, top and bottom differ a little.
  const rxL = (w / 2) * size * rnd(0.93, 1.07) + 12, rxR = (w / 2) * size * rnd(0.93, 1.07) + 12;
  const ryT = (h / 2) * size * rnd(0.93, 1.07) + 12, ryB = (h / 2) * size * rnd(0.93, 1.07) + 12;
  const shapeP = rnd(1.9, 2.35);                    // a touch pinched or a touch boxy
  const tilt = rnd(-0.08, 0.08);
  const base = (a) => {
    const c = Math.cos(a), s = Math.sin(a);
    const rx = c >= 0 ? rxR : rxL, ry = s >= 0 ? ryB : ryT;
    const r = 1 / Math.pow(Math.pow(Math.abs(c) / rx, shapeP) + Math.pow(Math.abs(s) / ry, shapeP), 1 / shapeP);
    return [c * r, s * r];
  };
  // Counter-clockwise on screen (angle decreasing, y down), starting near the top.
  const start = -Math.PI / 2 + rnd(-0.8, 0.6);
  const sweep = Math.PI * 2 + rnd(0.7, 1.4);
  // The drift that keeps it open: size grows or shrinks over the stroke, and
  // the centre wanders, so start and end sit on different tracks.
  const grow = (Math.random() < 0.65 ? 1 : -1) * rnd(0.08, 0.15);
  const wander = [rnd(-0.05, 0.05) * Math.min(w, h), rnd(-0.05, 0.05) * Math.min(w, h)];
  const ph = rnd(0, 6), amp = rnd(0.005, 0.015);
  const N = 220, pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = start - sweep * t;
    const [bx, by] = base(a);
    const k = 1 - grow / 2 + grow * t + amp * Math.sin(2 * a + ph);
    pts.push([bx * k + wander[0] * t, by * k + wander[1] * t]);
  }
  // Lift-off: over the last few percent the line straightens along its tangent.
  const n = pts.length, from = Math.floor(n * 0.9);
  const [fx, fy] = pts[from], [gx, gy] = pts[from - 1];
  for (let i = from + 1; i < n; i++) {
    const u = (i - from) / (n - from);
    const sx = fx + (fx - gx) * (i - from) * 1.15, sy = fy + (fy - gy) * (i - from) * 1.15;
    pts[i] = [pts[i][0] + (sx - pts[i][0]) * Math.min(1, u * 1.4), pts[i][1] + (sy - pts[i][1]) * Math.min(1, u * 1.4)];
  }
  // The set-down: the first few percent come in a little straighter too, so
  // the start reads as a mark that began outside the curve.
  const lead = Math.floor(n * 0.04), [hx, hy] = pts[lead], [ix, iy] = pts[lead + 1];
  for (let i = 0; i < lead; i++) {
    const u = (lead - i) / lead;
    const sx = hx - (ix - hx) * (lead - i), sy = hy - (iy - hy) * (lead - i);
    pts[i] = [pts[i][0] + (sx - pts[i][0]) * u * 0.7, pts[i][1] + (sy - pts[i][1]) * u * 0.7];
  }
  return pts.map(([x, y]) => [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
}

// The points between fractions t0 and t1 of the loop.
function slice(pts, t0, t1) {
  const n = pts.length - 1;
  const at = (t) => {
    const f = t * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
  };
  const out = [at(t0)];
  for (let i = Math.ceil(t0 * n); i < t1 * n; i++) if (i / n > t0) out.push(pts[i]);
  out.push(at(t1));
  return out;
}

function pathThrough(pts) {
  return pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
}

// Write the name just outside the oval, above it (or below, if there is no
// room above), starting a little in from its left side, at a slight slant.
function placeLabel(pts) {
  let minX = Infinity, minY = Infinity, maxY = -Infinity, maxX = -Infinity;
  for (const [x, y] of pts) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const stageH = parseFloat(svg.parentNode.style.height) || 900;
  const above = minY > 56;
  const x = Math.max(12, minX + (maxX - minX) * rnd(0.04, 0.16));
  const y = above ? minY - rnd(10, 18) : Math.min(stageH - 12, maxY + rnd(34, 42));
  label.setAttribute("x", x.toFixed(1));
  label.setAttribute("y", y.toFixed(1));
  label.setAttribute("transform", `rotate(${rnd(-4, 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`);
}
