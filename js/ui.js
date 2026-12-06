// ui.js — tiny DOM helpers shared by the screens: element builder, mascot, stars, dialogs, toast.

import { play } from "./sound.js";

/** h("div", {class:"x", onclick: fn}, child, "text") -> HTMLElement */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style" && typeof v === "object") {
      for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith("--")) el.style.setProperty(sk, sv); else el.style[sk] = sv; }
    }
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(c));
  }
  return el;
}

export const MASCOT = {
  neutral: "assets/mascot.svg",
  happy: "assets/mascot-happy.svg",
  oops: "assets/mascot-oops.svg",
  wave: "assets/mascot-wave.svg",      // welcome pose (may not exist yet -> falls back to happy)
  cheer: "assets/mascot-cheer.svg",    // celebration pose (same fallback)
};

/** If a pose file is missing, quietly use the happy one instead (and never loop on errors). */
function withFallback(img) {
  img.addEventListener("error", () => {
    if (!img.src.endsWith(MASCOT.happy)) img.src = MASCOT.happy;
  });
  return img;
}

export function mascotImg(state = "neutral", cls = "") {
  return withFallback(h("img", { class: "mascot " + cls, src: MASCOT[state], alt: "", draggable: "false" }));
}
export function setMascot(img, state) {
  img.src = MASCOT[state];
  img.classList.remove("bounce");
  void img.offsetWidth;            // restart the CSS animation
  img.classList.add("bounce");
}

const STAR_PATH = "M12 1.8l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17l-6.1 3.4 1.4-6.8L2.2 8.9l6.9-.8z";

/** Inline SVG star. */
export function starSvg(filled) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "star " + (filled ? "on" : "off"));
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", STAR_PATH);
  svg.appendChild(p);
  return svg;
}

/** A row of 3 stars with `n` filled. */
export function starsRow(n, cls = "") {
  return h("div", { class: "stars " + cls }, [0, 1, 2].map((i) => starSvg(i < n)));
}

/** Modal yes/no dialog. Resolves true/false. */
export function confirmDialog({ title, text, yes = "Yes", no = "Cancel", danger = false }) {
  return new Promise((resolve) => {
    const close = (v) => { overlay.classList.add("out"); setTimeout(() => overlay.remove(), 180); resolve(v); };
    const overlay = h("div", { class: "modal-overlay" },
      h("div", { class: "modal", role: "dialog", "aria-modal": "true" },
        mascotImg("neutral", "modal-mascot"),
        h("h2", {}, title),
        text && h("p", {}, text),
        h("div", { class: "modal-buttons" },
          h("button", { class: "btn btn-green", onclick: () => { play("tap"); close(false); } }, no),
          h("button", { class: "btn " + (danger ? "btn-red" : "btn-ghost"), onclick: () => { play("tap"); close(true); } }, yes))));
    document.body.appendChild(overlay);
  });
}

let toastTimer = 0;
export function toast(text) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const t = h("div", { class: "toast" }, text);
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 250); }, 1900);
}
