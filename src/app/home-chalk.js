// A chalk oval, drawn by hand around one series on the homepage.
//
// Each time it is drawn the loop is a little different, the way two ovals by
// the same hand never match: it starts at a random point, wobbles, drifts
// outward as it goes round, and overshoots its own start so the ends cross.
// The chalk grain is an SVG filter (noise that roughens the edge and knocks
// small holes in the stroke); the drawing is a stroke-dashoffset transition.

const NS = "http://www.w3.org/2000/svg";
const PAD = 14;           // reference px between the documents and the line

let svg = null, path = null, current = null;

export function mountChalk(stage) {
  svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "home__chalk");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
    <defs>
      <filter id="home-chalk" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="edge"/>
        <feDisplacementMap in="SourceGraphic" in2="edge" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="rough"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="11" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -2.4 0 0 0 1.75" result="holes"/>
        <feComposite in="rough" in2="holes" operator="in"/>
      </filter>
    </defs>`;
  path = document.createElementNS(NS, "path");
  path.setAttribute("class", "home__chalk-line");
  path.setAttribute("pathLength", "1");
  path.setAttribute("filter", "url(#home-chalk)");
  svg.appendChild(path);
  stage.appendChild(svg);
  current = null;
}

// Draw the oval around these buttons (one series' pieces), unless it is already there.
export function drawChalk(cluster, pieces) {
  if (!svg || current === cluster) return;
  current = cluster;
  const box = boundsOf(pieces);
  path.setAttribute("d", ovalPath(box));
  // Restart the stroke from nothing, then let the transition draw it.
  path.classList.remove("home__chalk-line--drawn");
  path.getBoundingClientRect();
  requestAnimationFrame(() => path.classList.add("home__chalk-line--drawn"));
}

export function clearChalk() {
  if (!svg) return;
  current = null;
  path.classList.remove("home__chalk-line--drawn");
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

// An ellipse that circumscribes the box, drawn as one hand would draw it.
function ovalPath({ x0, y0, x1, y1 }) {
  const r = Math.random;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // An ellipse through a rectangle's corners has radii √2 × the half-sides.
  // A hand-drawn oval hugs what it circles and cuts the corners a little, so
  // stay well under that, which also keeps it off the neighbouring series.
  const rx = ((x1 - x0) / 2) * 1.14 + PAD;
  const ry = ((y1 - y0) / 2) * 1.16 + PAD;
  const tilt = (r() - 0.5) * 0.08;                    // radians: a slight lean
  const start = -Math.PI * (0.55 + r() * 0.5);        // begins up and to the left, as most hands do
  const sweep = Math.PI * 2 + 0.28 + r() * 0.3;       // goes past its start
  const drift = 0.03 + r() * 0.03;                    // ends a little wider than it began
  const p1 = r() * 6, p2 = r() * 6;
  const N = 72, pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = start + sweep * t;
    const k = 1 + drift * t + 0.018 * Math.sin(2 * a + p1) + 0.012 * Math.sin(3 * a + p2);
    const ex = Math.cos(a) * rx * k, ey = Math.sin(a) * ry * k;
    pts.push([cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt)]);
  }
  // Catmull-Rom through the points, as cubic Béziers.
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  return d;
}
