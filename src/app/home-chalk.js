// A chalk oval, drawn by hand around one series on the homepage, with the
// series' name written beside it in the same chalk.
//
// No two ovals match: each one starts somewhere near the top, runs counter-
// clockwise, leans, sits a little off-centre, is a little too small or too
// big, wobbles, and overshoots its own start. The hand speeds up as it goes
// round and lifts off at the end, so the last stretch thins and fades. The
// grain is an SVG filter (noise that roughens the edge and knocks small holes
// in the stroke).
//
// The line is a run of short segments rather than one path, so each can carry
// its own width and opacity (the trailing tail); drawing it is a JS animation
// that reveals them in order on an accelerating clock.

const NS = "http://www.w3.org/2000/svg";
const WIDTH = 5;          // reference px: the chalk line at full pressure
const DURATION = 620;     // ms for the whole loop
const SEGMENTS = 120;
const TAIL = 0.25;        // the last quarter of the stroke trails off

let svg = null, group = null, label = null, current = null, raf = 0;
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

// Draw the oval around these buttons (one series' pieces) and write its name,
// unless that series is already circled.
export function drawChalk(cluster, pieces, name) {
  if (!svg || current === cluster) return;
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
  placeLabel(pts, name);

  if (reduced()) { segs.forEach((s) => (s.style.strokeDashoffset = "0")); label.style.opacity = "1"; label.style.clipPath = "none"; return; }
  label.style.opacity = "0";
  label.style.clipPath = "inset(0 100% 0 0)";
  const startAt = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - startAt) / DURATION);
    // An accelerating hand: slow off the mark, fastest at the end.
    const p = t ** 1.7;
    const done = p * SEGMENTS;
    segs.forEach((s, i) => { s.style.strokeDashoffset = String(Math.max(0, Math.min(1, 1 - (done - i)))); });
    // The name is written as the loop closes.
    const w = Math.max(0, Math.min(1, (t - 0.55) / 0.45));
    label.style.opacity = w > 0 ? "1" : "0";
    label.style.clipPath = `inset(-20% ${((1 - w) * 100).toFixed(1)}% -20% 0)`;
    if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

export function clearChalk() {
  if (!svg || current === null) return;
  current = null;
  cancelAnimationFrame(raf);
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
// The shape is a clean ellipse: a practised hand draws a smooth oval. What
// makes it look drawn is the stroke. It goes once round, then keeps going for
// a partial second pass that drifts outward off the first line (sometimes a
// short overlap, sometimes most of another lap), and leaves along its tangent.
// Proportions and lean vary a little each time. Pressure is set per segment
// in drawChalk.
function ovalPoints({ x0, y0, x1, y1 }) {
  const w = x1 - x0, h = y1 - y0;
  const cx = x0 + w / 2 + rnd(-0.05, 0.05) * w;
  const cy = y0 + h / 2 + rnd(-0.05, 0.05) * h;
  const size = rnd(1.02, 1.16);
  const rx = (w / 2) * size * rnd(0.95, 1.06) + 12;
  const ry = (h / 2) * size * rnd(0.95, 1.06) + 12;
  const tilt = rnd(-0.07, 0.07);
  const egg = rnd(-0.025, 0.025);                    // the faintest difference between ends
  // Counter-clockwise on screen (angle decreasing, y down), starting near the top.
  const start = -Math.PI / 2 + rnd(-0.7, 0.9);
  // About half the time a short overlap, otherwise a longer second pass.
  const extra = Math.random() < 0.5 ? rnd(0.2, 0.6) : rnd(0.9, 2.2);
  const sweep = Math.PI * 2 + extra;
  const spread = rnd(0.035, 0.08);                   // how far the second pass drifts out
  const ph = rnd(0, 6);
  const N = 220, pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = start - sweep * t;
    const past = Math.max(0, (sweep * t - Math.PI * 2 + 0.35) / (extra + 0.35)); // 0 until the lap closes
    const k = 1 + spread * past ** 1.3 + 0.006 * Math.sin(2 * a + ph);
    const ex = Math.cos(a) * rx * k * (1 + egg * Math.sin(a));
    const ey = Math.sin(a) * ry * k;
    pts.push([ex, ey]);
  }
  // Lift-off: over the last few percent the line straightens along its tangent.
  const n = pts.length, from = Math.floor(n * 0.95);
  const [fx, fy] = pts[from], [gx, gy] = pts[from - 1];
  for (let i = from + 1; i < n; i++) {
    const u = (i - from) / (n - from);
    const sx = fx + (fx - gx) * (i - from), sy = fy + (fy - gy) * (i - from);
    pts[i] = [pts[i][0] + (sx - pts[i][0]) * u, pts[i][1] + (sy - pts[i][1]) * u];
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
function placeLabel(pts, name) {
  label.textContent = name || "";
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
