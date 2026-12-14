// A chalk mark, drawn by hand on one series of the homepage, with the series
// and subcollection written beside it in the same chalk. Each series has its
// own mark (MARKS below): a coil, a check, a zigzag scribble, a wavy
// underline, an asterisk; the site title gets a smiley. All share the same fast, loose hand, grain and taper.
//
// The oval: no two match: each one starts somewhere near the top, runs counter-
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
const SPEED = 7;          // px per ms: the hand's even pace (an oval takes ~150 ms)
const PEN_UP = 35;        // ms between two strokes of one mark (the smiley's eyes)
const PER_CHAR = 16;      // ms to write each letter of the label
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
  drawMark(cluster, boundsOf(pieces), MARKS[SERIES_MARK[cluster]] || ovalMark, name);
}

// The site title gets a smiley beside it, with no label.
export function drawTitleMark(word) {
  const x0 = parseFloat(word.style.left), y0 = parseFloat(word.style.top);
  drawMark("title", { x0, y0, x1: x0 + word.offsetWidth, y1: y0 + word.offsetHeight }, titleSmiley, null);
}

function drawMark(key, box, mark, name) {
  if (!svg) return;
  if (current === key) { writeLabel(name); return; }
  current = key;
  cancelAnimationFrame(raf);
  svg.classList.remove("home__chalk--fading");
  const strokes = mark(box).map(even);

  // Each stroke is a run of short segments so each can carry its own width
  // and opacity; the timeline runs the strokes one after another at SPEED.
  group.replaceChildren();
  const segs = [];
  let clock = 0;
  strokes.forEach((pts, k) => {
    const len = lengthOf(pts);
    const n = Math.max(6, Math.min(140, Math.round(len / 7)));
    const tail = strokes.length > 1 && len < 40 ? 0.4 : (mark.tail ?? TAIL);
    const pw = [rnd(1.5, 3.5), rnd(0, 6), rnd(1, 3), rnd(0, 6)];
    const dur = len / SPEED;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, mid = (t0 + t1) / 2;
      const seg = document.createElementNS(NS, "path");
      seg.setAttribute("d", pathThrough(slice(pts, t0, t1)));
      seg.setAttribute("pathLength", "1");
      // Pressure: a quick press-in at the start, full through the body, and
      // a lift over the tail that thins the line and lets it go faint.
      const lift = mid > 1 - tail ? (1 - mid) / tail : 1;
      const press = Math.min(1, mid / 0.03);
      // Pressure drifts as the hand moves: heavier in places, lighter in others.
      const drift = 0.78 + 0.22 * Math.sin(mid * Math.PI * 2 * pw[0] + pw[1]) * Math.sin(mid * Math.PI * pw[2] + pw[3]);
      seg.style.strokeWidth = (WIDTH * drift * (0.3 + 0.7 * Math.min(press, lift ** 0.9))).toFixed(2);
      seg.style.opacity = ((0.1 + 0.9 * lift ** 0.7) * (0.85 + 0.15 * drift)).toFixed(2);
      seg.style.strokeDasharray = "1";
      seg.style.strokeDashoffset = "1";
      group.appendChild(seg);
      segs.push({ el: seg, from: clock + t0 * dur, to: clock + t1 * dur });
    }
    clock += dur + (k < strokes.length - 1 ? PEN_UP : 0);
  });
  labelText = "";
  cancelAnimationFrame(labelRaf);
  label.textContent = "";
  if (name) { placeLabel(strokes.flat(), box); writeLabel(name); }
  if (reduced()) { segs.forEach((s) => (s.el.style.strokeDashoffset = "0")); return; }
  const startAt = performance.now();
  const tick = (now) => {
    // An even hand: full speed from the first moment, no ramp up or down.
    const t = now - startAt;
    segs.forEach((s) => { s.el.style.strokeDashoffset = String(Math.max(0, Math.min(1, 1 - (t - s.from) / (s.to - s.from)))); });
    if (t < clock) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// Write the label on, left to right, starting at once.
function writeLabel(name) {
  if (!name || name === labelText) return;
  // Within one series only the subcollection is written again: the series
  // word and its comma stay as they are and the new name is chalked after it.
  const prev = labelText;
  const comma = name.indexOf(", ");
  const head = comma >= 0 ? name.slice(0, comma + 2) : "";
  const keep = head && prev.startsWith(head) ? head.length : 0;
  labelText = name;
  cancelAnimationFrame(labelRaf);
  label.textContent = name;
  label.style.opacity = "1";
  if (reduced()) { label.style.clipPath = "none"; return; }
  let from = 0;
  if (keep) {
    try { from = label.getSubStringLength(0, keep) / label.getComputedTextLength(); } catch { from = 0; }
  }
  label.style.clipPath = `inset(-30% ${((1 - from) * 100).toFixed(1)}% -30% -10%)`;
  const startAt = performance.now(), dur = Math.max(160, (name.length - keep) * PER_CHAR);
  const tick = (now) => {
    const w = from + (1 - from) * Math.min(1, Math.max(0, (now - startAt) / dur));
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
// angle (inside or outside). The line bends the same way from start to end:
// no straight lead-in, no ripple, no turn at lift-off.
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
  const N = 220, pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = start - sweep * t;
    const [bx, by] = base(a);
    const k = 1 - grow / 2 + grow * t;
    pts.push([bx * k + wander[0] * t, by * k + wander[1] * t]);
  }
  return pts.map(([x, y]) => [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
}

// ── The marks ────────────────────────────────────────────────────────────────
// Each takes the series' box and returns its strokes, each a list of points in
// drawing order. Pairing chosen with Bay (2026-12-14; identity's oval became a coil); the site title gets a
// smiley (titleSmiley).
const SERIES_MARK = {
  identity: "coil",
  consumption: "check",
  creation: "zigzag",
  labor: "wave",
  accumulation: "asterisk",
};

const ovalMark = (box) => [ovalPoints(box)];

// A loose spring coiling down the cluster: one continuous line from the top,
// round about two and a half turns, out at the bottom right. The loops swell
// and shrink a little as the hand climbs.
function coilMark({ x0, y0, x1, y1 }) {
  const w = x1 - x0, h = y1 - y0;
  const turns = rnd(2.3, 2.7);
  const R = w / 2 + rnd(12, 22);                         // half-width of each loop
  const cx = (x0 + x1) / 2 + rnd(-0.05, 0.05) * w;
  const top = y0 - rnd(6, 16), bottom = y1 + rnd(6, 16);
  const r = Math.min(R * rnd(0.45, 0.6), (bottom - top) / turns * 0.42);  // how open each loop is
  const a0 = rnd(0.2, 0.6), a1 = a0 + turns * Math.PI * 2;
  const lean = rnd(-0.04, 0.04), ph = rnd(0, 6), swell = rnd(0.05, 0.1);
  const pts = [];
  for (let i = 0; i <= 400; i++) {
    const t = i / 400, a = a0 + (a1 - a0) * t;
    const k = 1 + swell * Math.sin(t * Math.PI * 2 + ph);
    const yc = bottom - r - (bottom - top - 2 * r) * t;   // the coil's spine, climbing
    pts.push([cx + R * k * Math.cos(a) + (yc - (y0 + y1) / 2) * lean, yc + r * k * Math.sin(a)]);
  }
  return [pts.reverse()];   // drawn from the top down (Bay, 2026-12-14)
}
coilMark.tail = 0.1;   // a long line: fade only the last stretch, not a whole turn

// A tick over the cluster's lower right, in one fluid stroke: a short dip
// that rounds through the bottom without stopping and sweeps up and away in
// a long, slightly hollow curve.
function checkMark({ x0, y0, x1, y1 }) {
  const s = Math.max(80, Math.min(150, Math.min(x1 - x0, y1 - y0) * 0.7)) * rnd(0.9, 1.1);
  const B = [x1 - (x1 - x0) * rnd(0.28, 0.36), y1 + s * rnd(-0.05, 0.05)];
  const A = [B[0] - s * rnd(0.34, 0.42), B[1] - s * rnd(0.34, 0.44)];
  const C = [B[0] + s * rnd(0.55, 0.7), B[1] - s * rnd(0.95, 1.15)];
  const tan = [1, rnd(0.05, 0.25)];                     // direction through the bottom
  const down = bezier(A, [A[0] + s * 0.12, A[1] + s * 0.22], [B[0] - tan[0] * s * 0.16, B[1] - tan[1] * s * 0.16], B, 24);
  const up = bezier(B, [B[0] + tan[0] * s * 0.22, B[1] + tan[1] * s * 0.22], [C[0] - s * rnd(0.3, 0.4), C[1] + s * rnd(0.3, 0.4)], C, 40);
  return [down.concat(up.slice(1))];
}

function bezier(p0, p1, p2, p3, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]));
  }
  return out;
}

// A quick zigzag scribble struck under the cluster, left to right, slanting a
// little, the teeth uneven.
function zigzagMark({ x0, x1, y1 }) {
  const w = x1 - x0, left = x0 + w * rnd(0.04, 0.14), right = x1 - w * rnd(0.04, 0.14);
  const teeth = Math.round(rnd(6, 9)), amp = rnd(10, 15), y = y1 + rnd(16, 24), slope = rnd(-0.03, 0.03);
  const v = [];
  for (let i = 0; i <= teeth * 2; i++) {
    const x = left + ((right - left) * (i + rnd(-0.25, 0.25) * (i > 0 && i < teeth * 2))) / (teeth * 2);
    v.push([x, y + (x - left) * slope + (i % 2 ? amp : -amp) * rnd(0.7, 1.1)]);
  }
  return [roundCorners(v, 0.18)];
}

// A wavy underline under the cluster: a few loose waves whose height drifts.
function waveMark({ x0, x1, y1 }) {
  const w = x1 - x0, left = x0 + w * rnd(0.03, 0.1), right = x1 - w * rnd(0.03, 0.1);
  const waves = rnd(3, 4.5), amp = rnd(6, 10), y = y1 + rnd(16, 24), slope = rnd(-0.025, 0.025), ph = rnd(0, 1);
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, x = left + (right - left) * t;
    const a = amp * (0.8 + 0.4 * Math.sin(t * Math.PI * rnd(0.9, 1.1)));
    pts.push([x, y + (x - left) * slope + a * Math.sin((t * waves + ph) * Math.PI * 2)]);
  }
  return [pts];
}

// An asterisk struck beside the cluster's upper right: three quick crossing
// strokes, none quite through the same centre.
function asteriskMark({ x0, y0, x1, y1 }) {
  const r = Math.max(22, Math.min(40, (x1 - x0) * 0.2)) * rnd(0.9, 1.15);
  const cx = x1 + r * rnd(0.5, 0.9), cy = y0 + r * rnd(0.1, 0.5);
  const first = rnd(0, Math.PI / 3);
  return [0, 1, 2].map((i) => {
    const a = first + (i * Math.PI) / 3 + rnd(-0.12, 0.12), l = r * rnd(0.85, 1.1);
    const ox = cx + rnd(-0.12, 0.12) * r, oy = cy + rnd(-0.12, 0.12) * r;
    const bow = rnd(-0.06, 0.06) * l;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, d = (t * 2 - 1) * l, b = Math.sin(t * Math.PI) * bow;
      pts.push([ox + Math.cos(a) * d - Math.sin(a) * b, oy + Math.sin(a) * d + Math.cos(a) * b]);
    }
    return pts;
  });
}

// A smiley: the face as a loose oval, two dabs for eyes, a curved smile.
function smiley(cx, cy, r) {
  const face = ovalPoints({ x0: cx - r + 12, y0: cy - r + 12, x1: cx + r - 12, y1: cy + r - 12 });
  const eye = (ex) => {
    const ey = cy - r * rnd(0.22, 0.3), l = r * rnd(0.13, 0.18);
    return [0, 1, 2, 3, 4].map((i) => [ex + i * 0.4 * rnd(-1, 1), ey - l / 2 + (l * i) / 4]);
  };
  const smile = [];
  const sr = r * rnd(0.5, 0.6), a0 = rnd(0.2, 0.4), a1 = Math.PI - rnd(0.2, 0.4), sy = cy + r * rnd(-0.02, 0.08);
  for (let i = 0; i <= 30; i++) {
    const a = a0 + (a1 - a0) * (i / 30);
    smile.push([cx + sr * Math.cos(a), sy + sr * 0.85 * Math.sin(a)]);
  }
  return [face, eye(cx - r * rnd(0.3, 0.38)), eye(cx + r * rnd(0.3, 0.38)), smile];
}

// Beside the site title: to its left where there is room, else its right.
function titleSmiley({ x0, y0, x1, y1 }) {
  const r = Math.max(26, Math.min(40, (y1 - y0) * 0.7)) * rnd(0.92, 1.08);
  const cy = (y0 + y1) / 2 + rnd(-0.1, 0.1) * r;
  const cx = x0 > 2 * r + 40 ? x0 - r - rnd(18, 28) : x1 + r + rnd(18, 28);
  return smiley(cx, cy, r);
}

const MARKS = { coil: coilMark, oval: ovalMark, check: checkMark, zigzag: zigzagMark, wave: waveMark, asterisk: asteriskMark };

// Soften a polyline's corners (a hand can't turn on a point), keeping its
// vertices' order; f is how far along each edge the rounding starts.
function roundCorners(v, f) {
  const out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const [p, q, r] = [v[i - 1], v[i], v[i + 1]];
    const a = [q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f];
    const b = [q[0] + (r[0] - q[0]) * f, q[1] + (r[1] - q[1]) * f];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], u * u * a[1] + 2 * u * t * q[1] + t * t * b[1]]);
    }
  }
  out.push(v[v.length - 1]);
  return out;
}

// Resample a stroke to points evenly spaced along its length, so the hand
// keeps an even pace however the mark's points were laid out.
function even(pts) {
  const len = lengthOf(pts), n = Math.max(8, Math.round(len / 2));
  const out = [pts[0]];
  let i = 1, acc = 0, prev = pts[0];
  for (let k = 1; k < n; k++) {
    const target = (len * k) / n;
    while (i < pts.length) {
      const d = Math.hypot(pts[i][0] - prev[0], pts[i][1] - prev[1]);
      if (acc + d >= target) {
        const u = d ? (target - acc) / d : 0;
        prev = [prev[0] + (pts[i][0] - prev[0]) * u, prev[1] + (pts[i][1] - prev[1]) * u];
        acc = target;
        break;
      }
      acc += d; prev = pts[i]; i++;
    }
    out.push(prev);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function lengthOf(pts) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}

// The points between fractions t0 and t1 of a stroke (by index; strokes are
// resampled evenly first, see even()).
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

// Write the name just outside the mark and the cluster together, above them
// (or below, if there is no room above), a little in from the left, slanted.
function placeLabel(pts, box) {
  let minX = Infinity, minY = Infinity, maxY = -Infinity, maxX = -Infinity;
  for (const [x, y] of pts.concat([[box.x0, box.y0], [box.x1, box.y1]])) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const stageH = parseFloat(svg.parentNode.style.height) || 900;
  const above = minY > 56;
  const x = Math.max(12, minX + (maxX - minX) * rnd(0.04, 0.16));
  const y = above ? minY - rnd(10, 18) : Math.min(stageH - 12, maxY + rnd(34, 42));
  label.setAttribute("x", x.toFixed(1));
  label.setAttribute("y", y.toFixed(1));
  label.setAttribute("transform", `rotate(${rnd(-4, 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`);
}
