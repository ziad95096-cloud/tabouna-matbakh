/* ==========================================================================
   السلة
   القرار: السلة بتتخزن في localStorage عشان تفضل لو الصفحة اتعملها ريفريش،
   وبتتراجع قبل الاستخدام (أي id مش في المنيو أو كمية غريبة بتتشال).
   الأرقام كلها بتتعرض بـ se3r() عشان صيغة العملة تفضل واحدة.
   ========================================================================== */

import { ASNAF_MAP } from "./tabouna-bayanat.js?v=3";
import { se3r } from "./tabouna-3omla.js";
import { iftahTanbih, NUSUS } from "./tabouna-tanbih.js";

const MIFTAA7 = "tabouna-salla-v1";
const AQSHA_3ADAD = 99;

let salla = qra();
const moshtarikin = new Set();

function qra() {
  try {
    const raw = localStorage.getItem(MIFTAA7);
    const xam = raw ? JSON.parse(raw) : {};
    const nadi = {};
    for (const [id, kam] of Object.entries(xam || {})) {
      const n = Number(kam);
      if (ASNAF_MAP.has(id) && Number.isFinite(n) && n > 0) nadi[id] = Math.min(AQSHA_3ADAD, Math.floor(n));
    }
    return nadi;
  } catch {
    return {};
  }
}

function ktab() {
  try { localStorage.setItem(MIFTAA7, JSON.stringify(salla)); } catch { /* التخزين ممكن يكون مقفول */ }
  moshtarikin.forEach((f) => f());
}

export function zid(id) {
  if (!ASNAF_MAP.has(id)) return;
  salla[id] = Math.min(AQSHA_3ADAD, (salla[id] || 0) + 1);
  ktab();
}

export function naqis(id) {
  if (!salla[id]) return;
  salla[id] -= 1;
  if (salla[id] <= 0) delete salla[id];
  ktab();
}

export function shil(id) {
  delete salla[id];
  ktab();
}

export function fadi() {
  salla = {};
  ktab();
}

export function adad() {
  return Object.values(salla).reduce((a, b) => a + b, 0);
}

export function total() {
  return Object.entries(salla).reduce((jomla, [id, kam]) => jomla + (ASNAF_MAP.get(id)?.se3r || 0) * kam, 0);
}

export function satat() {
  return Object.entries(salla).map(([id, kam]) => ({ ...ASNAF_MAP.get(id), id, kam }));
}

export function alaTaghyir(f) {
  moshtarikin.add(f);
}

/* ---------------- الرسم ---------------- */

let durj, sitar, lista, jam3, shariit, adadEl, totalEl;

export function bniSalla() {
  durj = document.querySelector("[data-salla-durj]");
  sitar = document.querySelector("[data-salla-sitar]");
  lista = document.querySelector("[data-salla-lista]");
  jam3 = document.querySelector("[data-salla-jam3]");
  shariit = document.querySelector("[data-salla-sharit]");
  adadEl = document.querySelector("[data-salla-adad]");
  totalEl = document.querySelector("[data-salla-total]");

  document.querySelectorAll("[data-iftah-salla]").forEach((z) =>
    z.addEventListener("click", iftahSalla)
  );
  document.querySelector("[data-ghlaq-salla]")?.addEventListener("click", ghlaqSalla);
  sitar?.addEventListener("click", ghlaqSalla);
  document.querySelector("[data-fadi-salla]")?.addEventListener("click", () => {
    if (!adad()) return;
    fadi();
  });
  document.querySelector("[data-akmel-talab]")?.addEventListener("click", () => {
    if (!adad()) return;
    iftahTanbih(NUSUS.talab);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && durj?.classList.contains("fath")) ghlaqSalla();
  });

  alaTaghyir(ersim);
  ersim();
}

export function iftahSalla() {
  durj?.classList.add("fath");
  sitar?.classList.add("fath");
  durj?.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  durj?.querySelector("[data-ghlaq-salla]")?.focus();
}

export function ghlaqSalla() {
  durj?.classList.remove("fath");
  sitar?.classList.remove("fath");
  durj?.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function ersim() {
  const kam = adad();
  const jomla = total();

  // العدّاد في الهيدر
  if (adadEl) {
    adadEl.textContent = kam;
    adadEl.classList.toggle("zahir", kam > 0);
  }
  if (jam3) jam3.textContent = se3r(jomla);
  if (totalEl) totalEl.textContent = se3r(jomla);

  document.querySelector("[data-salla-kamm-nas]")?.replaceChildren(
    document.createTextNode(kam ? `${kam} صنف` : "")
  );
  shariit?.classList.toggle("zahir", kam > 0);
  document.body.classList.toggle("fih-salla", kam > 0);

  if (!lista) return;
  if (!kam) {
    lista.innerHTML = `<div class="salla-fadi"><svg class="ikon ikon-kbir"><use href="#i-tabla"/></svg>السلة فاضية.<br>اختار من المنيو وابدأ.</div>`;
    return;
  }

  lista.replaceChildren();
  satat().forEach((s) => {
    const satr = document.createElement("div");
    satr.className = "salla-satr";
    satr.innerHTML = `
      <b>${s.ism}</b>
      <span class="total">${se3r(s.se3r * s.kam)}</span>
      <span class="se3r">${se3r(s.se3r)} للواحد</span>
      <span class="salla-kamm">
        <button type="button" data-naqis aria-label="قلل ${s.ism}">−</button>
        <span>${s.kam}</span>
        <button type="button" data-zid aria-label="زود ${s.ism}">+</button>
      </span>`;
    satr.querySelector("[data-zid]").addEventListener("click", () => zid(s.id));
    satr.querySelector("[data-naqis]").addEventListener("click", () => naqis(s.id));
    lista.appendChild(satr);
  });
}
