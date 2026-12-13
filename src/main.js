import { initRouter } from "./app/router.js";
import { initPanels } from "./app/panels.js";
import { initCursor } from "./app/cursor.js";
import "./styles/main.css";

// The homepage is a flat composition of the desk's documents (src/app/home.js,
// src/content/home-layout.json), drawn by the site's paper code without WebGL.
// The series level is that page with one cluster in focus. The 3D papers desk
// it replaced (2026-12) is kept on the `desk-3d` branch.
initRouter();
initPanels();
initCursor();
