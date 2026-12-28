/**
 * The visitor's own machine, as far as the browser says. Only ever where a
 * picker starts or what a key offers first: every choice stays open. A known
 * machine needs a named processor and, on Windows, Windows 11. Asked once a page.
 * Phones run nothing here and name no system.
 * @returns {Promise<{ os: "" | "windows" | "macos" | "linux", arch: "arm64" | "x86_64", known: boolean, phone: boolean }>}
 */
export const visitor = () => found ??= look();
let found;

async function look() {
  const { userAgent: agent, userAgentData: hints, maxTouchPoints } = navigator;
  const name = hints?.platform || agent;
  const phone = Boolean(hints?.mobile) || /Android|iPhone|iPad|iPod/.test(agent) || (/mac/i.test(name) && maxTouchPoints > 1);
  const os = phone ? "" : /Win/.test(name) ? "windows" : /mac/i.test(name) ? "macos" : /Linux|X11/.test(name) ? "linux" : "";
  const names = os === "windows" ? ["architecture", "platformVersion"] : ["architecture"];
  const said = await hints?.getHighEntropyValues?.(names).catch(() => null);
  if (said?.architecture) {
    // Windows 10 and 11 share a user agent. In client hints, 11 starts at major version 13.
    const known = os === "windows" ? Number(said.platformVersion?.split(".")[0]) >= 13 : Boolean(os);
    return { os, phone, arch: said.architecture === "arm" ? "arm64" : "x86_64", known };
  }
  // Safari and Firefox call every Mac an Intel one: take the likelier, claim nothing.
  return { os, phone, arch: os === "macos" || /aarch64|arm64/i.test(agent) ? "arm64" : "x86_64", known: false };
}
