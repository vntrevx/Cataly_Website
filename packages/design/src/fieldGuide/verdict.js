// What plays in the middle of a move between two chapters: the example lane
// claims it is done, Cataly runs the check agreed for it, and the result
// answers the claim. While it plays the scene dims (the veil) and the next
// sheet melts in underneath. Every step is a function of the move's progress
// `u`, so it scrubs with the scroll and plays backwards exactly.
import { verdicts } from "./content.js";

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const clamp01 = n => Math.min(1, Math.max(0, n));
const round3 = n => Math.round(n * 1000) / 1000;
// A step's share of the move: 0 before `from`, 1 after `to`.
const span = (u, from, to) => clamp01((u - from) / (to - from));

// Where each step sits in a move. The leaving sheet's words have gone by
// `claim[0]` and the arriving sheet's appear after `out[1]` (board.js), so the
// verdict never shares the screen with another layer of words.
const STEPS = {
  veil: [.06, .22, .8, .94],
  claim: [.18, .3],
  run: [.3, .38],
  check: [.36, .52],
  call: [.52, .58],
  evidence: [.57, .64],
  out: [.74, .82],
};

export const verdictHtml = () => `<div class="cv-veil" aria-hidden="true"></div>
<div class="cv-verdict" aria-hidden="true">
  <p class="vd-who"><span class="vd-mark">L</span><span>fix-login-flake</span></p>
  <p class="vd-claim"><q data-v="claim"></q></p>
  <p class="vd-who vd-who--cataly"><span class="vd-mark">C</span><span>Cataly checked</span></p>
  <p class="vd-run"><code data-v="run"></code><span class="vd-bar"></span></p>
  <p class="vd-call"><strong data-v="call"></strong> <span data-v="result"></span></p>
  <p class="vd-evidence"><code data-v="evidence"></code></p>
</div>`;

/**
 * @param {HTMLElement} stage
 * @returns {(index: number, u: number, still: boolean) => void} paints move
 *   `index` (into chapter index + 1) at progress `u`; -1 at rest.
 */
export function mountVerdict(stage) {
  const veil = stage.querySelector(".cv-veil"), box = stage.querySelector(".cv-verdict");
  const slots = Object.fromEntries([...box.querySelectorAll("[data-v]")].map(n => [n.dataset.v, n]));
  let shown = -2, last = "";
  return function paint(index, u, still) {
    const v = verdicts[index];
    if (!v) u = 0;
    if (v && index !== shown) {
      for (const [key, node] of Object.entries(slots)) node.innerHTML = esc(v[key]);
      box.dataset.held = String(v.held);
    }
    shown = v ? index : -1;
    // Reduced motion: the verdict is there whole for the middle of the move,
    // without building up.
    const on = still ? Number(u > .2 && u < .8) : 1;
    const step = name => still ? on : span(u, ...STEPS[name]);
    const [a, b, c, d] = STEPS.veil;
    const values = {
      veil: still ? on : Math.min(span(u, a, b), 1 - span(u, c, d)),
      claim: step("claim"), run: step("run"), check: step("check"),
      call: step("call"), evidence: step("evidence"), out: still ? 0 : span(u, ...STEPS.out),
    };
    const key = Object.values(values).map(round3).join();
    if (key === last) return;
    last = key;
    veil.style.setProperty("--vd-veil", String(round3(values.veil)));
    for (const [name, value] of Object.entries(values)) if (name !== "veil") box.style.setProperty(`--vd-${name}`, String(round3(value)));
    box.toggleAttribute("data-live", values.claim > 0 && values.out < 1);
  };
}
