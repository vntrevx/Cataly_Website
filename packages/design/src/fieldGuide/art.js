// The chapter art, each picture in three widths (src/assets/assets.json): the
// approved 1536 px original and two smaller copies of it. The browser takes
// the smallest one that still fills the picture on its screen, so a phone
// fetches and decodes a fraction of what a desktop does.
import install from "../assets/scene-install.webp?url";
import install840 from "../assets/scene-install-840.webp?url";
import install1200 from "../assets/scene-install-1200.webp?url";
import request from "../assets/scene-request.webp?url";
import request840 from "../assets/scene-request-840.webp?url";
import request1200 from "../assets/scene-request-1200.webp?url";
import channels from "../assets/scene-channels.webp?url";
import channels840 from "../assets/scene-channels-840.webp?url";
import channels1200 from "../assets/scene-channels-1200.webp?url";
import lanes from "../assets/scene-lanes.webp?url";
import lanes840 from "../assets/scene-lanes-840.webp?url";
import lanes1200 from "../assets/scene-lanes-1200.webp?url";
import evidence from "../assets/scene-evidence.webp?url";
import evidence840 from "../assets/scene-evidence-840.webp?url";
import evidence1200 from "../assets/scene-evidence-1200.webp?url";
import approval from "../assets/scene-approval.webp?url";
import approval840 from "../assets/scene-approval-840.webp?url";
import approval1200 from "../assets/scene-approval-1200.webp?url";
import ops from "../assets/scene-ops.webp?url";
import ops840 from "../assets/scene-ops-840.webp?url";
import ops1200 from "../assets/scene-ops-1200.webp?url";
import environment from "../assets/scene-environment.webp?url";
import environment840 from "../assets/scene-environment-840.webp?url";
import environment1200 from "../assets/scene-environment-1200.webp?url";

/** @typedef {{ src: string, srcset: string, sizes: string }} Art */

// How wide a sheet shows its art, in the picture's own pixels at the largest
// it is ever drawn: a band across a phone (the whole 3:2 picture, as wide as
// the screen or as the band's height allows), the far side of a wider sheet,
// where the picture covers the sheet's full height and a choice may push the
// camera in by 8%. Stated as conditions, not min() or max(), which older
// Safari does not read here.
const sceneSizes = "(max-width: 900px) and (max-aspect-ratio: 63/100) 100vw, (max-width: 900px) 63vh, (min-aspect-ratio: 27/13) 78vw, 162vh";
// The lanes picture is also the world the opening's lane opens onto (as wide
// as a phone, as tall as any wider screen) and the four strips of its own
// chapter, which cover the whole sheet. Every use of one picture states the
// same width, so it is fetched once.
const lanesSizes = "(max-width: 700px) 100vw, (max-width: 900px) 150vh, (min-aspect-ratio: 3/2) 100vw, 150vh";

/** @returns {Art} */
const widths = (full, w840, w1200, sizes = sceneSizes) => ({ src: full, srcset: `${w840} 840w, ${w1200} 1200w, ${full} 1536w`, sizes });

/** @type {Record<"install" | "request" | "channels" | "lanes" | "evidence" | "approval" | "ops" | "environment", Art>} */
export const scenes = {
  install: widths(install, install840, install1200),
  request: widths(request, request840, request1200),
  channels: widths(channels, channels840, channels1200),
  lanes: widths(lanes, lanes840, lanes1200, lanesSizes),
  evidence: widths(evidence, evidence840, evidence1200),
  approval: widths(approval, approval840, approval1200),
  ops: widths(ops, ops840, ops1200),
  environment: widths(environment, environment840, environment1200),
};

/** The attributes that point an <img> at a scene: `src`, `srcset` and `sizes` (or their `data-` forms, for a picture fetched later). */
export const sceneSource = (art, deferred = false) => {
  const p = deferred ? "data-" : "";
  return `${p}src="${art.src}" ${p}srcset="${art.srcset}" sizes="${art.sizes}"`;
};
