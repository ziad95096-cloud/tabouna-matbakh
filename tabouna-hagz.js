/* ==========================================================================
   الحجز في ٣ خطوات
   القرار: يوم/عدد → وقت → بيانات. كل خطوة بتتأكد من اختيارها قبل ما تسمح
   بالانتقال. المواعيد نفسها جاية من tabouna-sa3at.js، فمفيش مواعيد حجز
   بتتعارض مع ساعات العمل المعلنة.
   ========================================================================== */

import { mawa3idHagz, sa3aNas, delwa2ti } from "./tabouna-sa3at.js";
import { iftahTanbih, NUSUS } from "./tabouna-tanbih.js";

const AYYAM_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const SHUHUR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

const hal = { khatawa: 1, yom: null, adad: null, wa2t: null, ism: "", tel: "" };

export function bniHagz() {
  const jidhr = document.querySelector("[data-hagz-card]");
  if (!jidhr) return;

  ersimAyyam();
  ersimA3dad();

  jidhr.querySelectorAll("[data-hagz-tal3]").forEach((z) =>
    z.addEventListener("click", () => {
      if (hal.khatawa === 1) {
        if (hal.yom === null || !hal.adad) {
          return hatElGhala(gidr("الخطوة الأولى"), "اختار اليوم وعدد الأفراد الأول.");
        }
        return khatawa(2);
      }
      if (hal.khatawa === 2) {
        if (!hal.wa2t) return hatElGhala(gidr("الخطوة التانية"), "اختار وقت الأول.");
        return khatawa(3);
      }
      akkid();
    })
  );

  jidhr.querySelectorAll("[data-hagz-rig3]").forEach((z) =>
    z.addEventListener("click", () => khatawa(hal.khatawa - 1))
  );

  jidhr.querySelector("[data-hagz-form]")?.addEventListener("submit", (e) => {
    e.preventDefault();
    akkid();
  });
}

function gidr(n) { return document.querySelector(`[data-nass-ghalat="${n}"]`); }
function hatElGhala(el, nas) { if (el) el.textContent = nas; }

function khatawa(n) {
  hal.khatawa = Math.min(3, Math.max(1, n));
  document.querySelectorAll("[data-hagz-step]").forEach((s) => {
    s.classList.toggle("zahir", Number(s.dataset.hagzStep) === hal.khatawa);
  });
  document.querySelectorAll("[data-khatwa]").forEach((k) => {
    const raqm = Number(k.dataset.khatwa);
    k.classList.toggle("zahir", raqm === hal.khatawa);
    k.classList.toggle("khallas", raqm < hal.khatawa);
  });
  if (hal.khatawa === 2) ersimAw2at();
  ersimKhulasa();
}

function ersimAyyam() {
  const box = document.querySelector("[data-hagz-ayyam]");
  if (!box) return;
  const now = delwa2ti();
  box.replaceChildren();
  for (let k = 0; k < 7; k++) {
    const i = (now.yom + k) % 7;
    const tarikh = new Date();
    tarikh.setDate(tarikh.getDate() + k);
    const zar = document.createElement("button");
    zar.type = "button";
    zar.className = "sherha";
    zar.setAttribute("aria-pressed", "false");
    zar.innerHTML = `${k === 0 ? "النهاردة" : k === 1 ? "بكرة" : AYYAM_AR[i]}<small>${tarikh.getDate()} ${SHUHUR[tarikh.getMonth()]}</small>`;
    zar.dataset.yom = String(i);
    zar.dataset.offset = String(k);
    zar.addEventListener("click", () => {
      box.querySelectorAll(".sherha").forEach((z) => z.setAttribute("aria-pressed", "false"));
      zar.setAttribute("aria-pressed", "true");
      hal.yom = i;
      hal.yomOffset = k;
      hal.wa2t = null;
      hatElGhala(gidr("الخطوة الأولى"), "");
      ersimKhulasa();
    });
    box.appendChild(zar);
  }
}

function ersimA3dad() {
  const box = document.querySelector("[data-hagz-adad]");
  if (!box) return;
  box.replaceChildren();
  for (let n = 1; n <= 10; n++) {
    const zar = document.createElement("button");
    zar.type = "button";
    zar.className = "sherha";
    zar.setAttribute("aria-pressed", "false");
    zar.textContent = n === 10 ? "10+" : n;
    zar.addEventListener("click", () => {
      box.querySelectorAll(".sherha").forEach((z) => z.setAttribute("aria-pressed", "false"));
      zar.setAttribute("aria-pressed", "true");
      hal.adad = n;
      hatElGhala(gidr("الخطوة الأولى"), "");
      ersimKhulasa();
    });
    box.appendChild(zar);
  }
}

function ersimAw2at() {
  const box = document.querySelector("[data-hagz-aw2at]");
  if (!box) return;
  const mawa3id = hal.yom === null ? [] : mawa3idHagz(hal.yom);
  box.replaceChildren();
  if (!mawa3id.length) {
    box.innerHTML = `<p class="sharh">مفيش مواعيد فاضلة النهاردة. اختار يوم تاني.</p>`;
    return;
  }
  mawa3id.forEach((w) => {
    const zar = document.createElement("button");
    zar.type = "button";
    zar.className = "sherha";
    zar.setAttribute("aria-pressed", hal.wa2t === w ? "true" : "false");
    zar.textContent = sa3aNas(w);
    zar.addEventListener("click", () => {
      box.querySelectorAll(".sherha").forEach((z) => z.setAttribute("aria-pressed", "false"));
      zar.setAttribute("aria-pressed", "true");
      hal.wa2t = w;
      hatElGhala(gidr("الخطوة التانية"), "");
      ersimKhulasa();
    });
    box.appendChild(zar);
  });
}

function ersimKhulasa() {
  const box = document.querySelector("[data-hagz-khulasa]");
  if (!box) return;
  const eta3 = [];
  if (hal.yom !== null) {
    const now = delwa2ti();
    const ofs = hal.yomOffset ?? (hal.yom - now.yom + 7) % 7;
    const d = new Date();
    d.setDate(d.getDate() + ofs);
    eta3.push(`${AYYAM_AR[hal.yom]} ${d.getDate()} ${SHUHUR[d.getMonth()]}`);
  }
  if (hal.adad) eta3.push(`${hal.adad} ${hal.adad === 1 ? "فرد" : "أفراد"}`);
  if (hal.wa2t) eta3.push(sa3aNas(hal.wa2t));
  box.innerHTML = eta3.length
    ? `اخترت: <b>${eta3.join(" · ")}</b>`
    : "لسه ما اخترتش حاجة.";
}

function akkid() {
  const ism = document.querySelector("[data-hagz-ism]");
  const tel = document.querySelector("[data-hagz-tel]");
  let sa7 = true;

  const onsorIsm = ism?.closest(".hql");
  const onsorTel = tel?.closest(".hql");

  if (!ism?.value.trim() || ism.value.trim().length < 3) {
    if (onsorIsm) { onsorIsm.classList.add("fih-ghalat"); onsorIsm.querySelector(".ghalat").textContent = "اكتب اسمك (٣ حروف على الأقل)."; }
    sa7 = false;
  } else if (onsorIsm) { onsorIsm.classList.remove("fih-ghalat"); onsorIsm.querySelector(".ghalat").textContent = ""; }

  // رقم مصري: 11 رقم بيبدأ بـ 01
  if (!/^01[0-9]{9}$/.test((tel?.value || "").replace(/[\s-]/g, ""))) {
    if (onsorTel) { onsorTel.classList.add("fih-ghalat"); onsorTel.querySelector(".ghalat").textContent = "رقم موبايل مصري (11 رقم يبدأ بـ 01)."; }
    sa7 = false;
  } else if (onsorTel) { onsorTel.classList.remove("fih-ghalat"); onsorTel.querySelector(".ghalat").textContent = ""; }

  if (!sa7) return;
  iftahTanbih(NUSUS.hagz);
}
