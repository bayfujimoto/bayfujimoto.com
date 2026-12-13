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
const SEGMENTS = 90;
const TAIL = 0.2;         // the last fifth of the loop trails off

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
    seg.style.strokeWidth = (WIDTH * (0.35 + 0.65 * Math.min(press, lift ** 0.8))).toFixed(2);
    seg.style.opacity = (0.15 + 0.85 * lift ** 0.6).toFixed(2);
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
// A drawn oval is not an ellipse. The hand sets down a handful of anchor
// points at uneven angles and distances, and the line bends between them:
// one end comes out fuller than the other (an egg), a side runs flat, the
// curve tightens where the wrist turns. So the loop here is built from seven
// or eight jittered anchors per turn around a lopsided base, smoothed through
// with Catmull-Rom; it spirals (the second pass sits off the first), and at
// the end the hand flicks off along its own tangent instead of following
// the curve.
function ovalPoints({ x0, y0, x1, y1 }) {
  const w = x1 - x0, h = y1 - y0;
  const cx = x0 + w / 2 + rnd(-0.1, 0.1) * w;
  const cy = y0 + h / 2 + rnd(-0.1, 0.1) * h;
  const size = rnd(0.95, 1.18);
  // Four half-axes, not two: left and right, top and bottom differ.
  const rxL = (w / 2) * size * rnd(0.88, 1.12) + 10, rxR = (w / 2) * size * rnd(0.88, 1.12) + 10;
  const ryT = (h / 2) * size * rnd(0.88, 1.12) + 10, ryB = (h / 2) * size * rnd(0.88, 1.12) + 10;
  const tilt = rnd(-0.16, 0.16);
  // Squarer or rounder: an exponent under 2 pinches, over 2 boxes the oval out.
  const shapeP = rnd(1.8, 2.6);
  const base = (a) => {
    const c = Math.cos(a), s = Math.sin(a);
    const rx = c >= 0 ? rxR : rxL, ry = s >= 0 ? ryB : ryT;
    // Superellipse radius in direction a.
    const r = 1 / Math.pow(Math.pow(Math.abs(c) / rx, shapeP) + Math.pow(Math.abs(s) / ry, shapeP), 1 / shapeP);
    return [c * r, s * r];
  };
  // Counter-clockwise on screen (angle decreasing, y down), starting near the top.
  const start = -Math.PI / 2 + rnd(-0.6, 0.8);
  const sweep = Math.PI * 2 + rnd(0.25, 0.9);
  const drift = rnd(-0.07, 0.11);                   // the second pass runs wider (or tighter)
  const perTurn = Math.round(rnd(6, 8));
  const count = Math.ceil((sweep / (Math.PI * 2)) * perTurn) + 1;
  const anchors = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const a = start - sweep * t + (i && i < count ? rnd(-0.12, 0.12) : 0);
    const [bx, by] = base(a);
    const k = 1 + drift * t + rnd(-0.035, 0.035);
    anchors.push([bx * k, by * k]);
  }
  // Smooth through the anchors.
  const dense = [];
  const STEPS = 24;
  for (let i = 0; i < anchors.length - 1; i++) {
    const p0 = anchors[i - 1] || anchors[i], p1 = anchors[i], p2 = anchors[i + 1], p3 = anchors[i + 2] || p2;
    for (let j = 0; j < STEPS; j++) {
      const u = j / STEPS, u2 = u * u, u3 = u2 * u;
      dense.push([0, 1].map((d) => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3)));
    }
  }
  dense.push(anchors[anchors.length - 1]);
  // The flick: over the last stretch the line straightens out along the
  // tangent it had, and drifts a little off the curve.
  const n = dense.length, from = Math.floor(n * rnd(0.88, 0.93));
  const [fx, fy] = dense[from], [gx, gy] = dense[from - 1];
  const tx = fx - gx, ty = fy - gy;
  for (let i = from + 1; i < n; i++) {
    const u = (i - from) / (n - from);
    const sx = fx + tx * (i - from) * 1.05, sy = fy + ty * (i - from) * 1.05;
    dense[i] = [dense[i][0] + (sx - dense[i][0]) * u * 0.8, dense[i][1] + (sy - dense[i][1]) * u * 0.8];
  }
  return dense.map(([x, y]) => [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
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
