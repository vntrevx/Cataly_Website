// One chapter sheet: markup, beat state, and the instruments inside it.
import * as setup from "./instruments/setup.js";
import * as signal from "./instruments/signal.js";
import * as objects from "./instruments/objects.js";
import * as operations from "./instruments/operations.js";
import { mountControl, connectLogTransition } from "./instruments/control.js";
import { sceneSource } from "./art.js";

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Lazy until the board asks for it (board.js), so the opening art goes first;
// the picture's width follows the screen (art.js).
const portrait = c => `<img class="fg-portrait" ${sceneSource(c.art)} alt="" width="1536" height="1024" loading="lazy" decoding="async">`;
// The lane split uses four pieces of one exposure: moving them opens real
// gaps in the picture, not in a diagram laid over it.
const exposure = c => c.id === "lanes" ? `<div class="exposure">${[0, 1, 2, 3].map(n => `<div class="negative" style="--n:${n}">${portrait(c)}</div>`).join("")}</div>` : "";

/** @param {import("./content.js").Chapter} c */
export const sheetHtml = c => `<section class="fg-chapter" id="${c.id}" data-theme="${c.theme}" data-col="${c.col}"${c.whole ? " data-whole" : ""} aria-labelledby="${c.id}-title" style="--count:${c.states.length}">
  <div class="fg-screen">
    <div class="fg-bg" aria-hidden="true">${portrait(c)}${exposure(c)}</div>
    <div class="fg-column">
      <header class="fg-head"><h2 id="${c.id}-title">${esc(c.title)}</h2></header>
      <div class="fg-states">${c.states.map((s, k) => `<div class="fg-state" data-k="${k}" data-pos="${k ? "before" : "on"}" role="group" aria-label="${esc(s.h)}">
        <div class="fg-art">${s.art}</div>
        <div class="fg-cap"><h3>${s.h}</h3><p>${s.p}</p></div></div>`).join("")}</div>
      ${c.states.length > 1 ? `<ol class="fg-ticks" aria-hidden="true">${c.states.map((_, k) => `<li${k ? "" : ' class="is-on"'}></li>`).join("")}</ol>` : ""}
    </div>
  </div>
</section>`;

/** Beat control for the sheets inside `root`. */
export function beats(root) {
  return [...root.querySelectorAll(".fg-chapter")].map(el => {
    const panels = [...el.querySelectorAll(".fg-state")];
    const ticks = [...el.querySelectorAll(".fg-ticks li")];
    let state = -1;
    const set = k => {
      k = Math.max(0, Math.min(panels.length - 1, k));
      if (k === state) return;
      state = k;
      el.style.setProperty("--page-beat", String(k));
      panels.forEach((p, i) => {
        p.dataset.pos = i === k ? "on" : i > k ? "before" : "after";
        p.inert = i !== k;
      });
      ticks.forEach((t, i) => t.classList.toggle("is-on", i === k));
    };
    set(0);
    return { el, count: panels.length, set, get state() { return state; } };
  });
}

/**
 * Keep every beat inside its sheet. Where a column's tallest beat needs more
 * height than the sheet gives it (the shortest phones, after sheet.css has
 * already tightened them), the column is zoomed down just enough, never below
 * 85%. Refits when the page changes size; returns cleanup.
 */
export function fitSheets(root) {
  const columns = [...root.querySelectorAll(".fg-chapter .fg-column")];
  const fit = () => columns.forEach(col => {
    col.style.zoom = "";
    const states = col.querySelector(".fg-states");
    const rows = [...col.children];
    const tallest = Math.max(...[...states.children].map(s => s.scrollHeight));
    const gap = parseFloat(getComputedStyle(col).rowGap) || 0;
    const need = rows.reduce((h, row) => h + (row === states ? tallest : row.offsetHeight), 0) + gap * (rows.length - 1);
    if (need > col.clientHeight + 1) col.style.zoom = String(Math.max(.85, Math.floor(col.clientHeight / need * 1000) / 1000));
  });
  fit();
  const resize = new ResizeObserver(fit);
  resize.observe(root);
  document.fonts.ready.then(fit);
  return () => { resize.disconnect(); columns.forEach(col => { col.style.zoom = ""; }); };
}

/** Wire every instrument inside `root`; returns one cleanup. */
export function mountInstruments(root) {
  const stops = [
    signal.mount(root),
    objects.mount(root),
    operations.mount(root),
    setup.mount(root),
    mountControl(root),
    connectLogTransition(root),
  ];
  return () => stops.forEach(stop => typeof stop === "function" && stop());
}
