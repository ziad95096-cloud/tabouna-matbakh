/* ==========================================================================
   رسم المنيو
   القرار: الرسم من ASNAF بس، مفيش أصناف مكتوبة في HTML. أي تعديل في الأسعار
   بيحصل في ملف البيانات، والصفحة بتتحدث لوحدها.
   ========================================================================== */

import { ASNAF } from "./tabouna-bayanat.js?v=3";
import { se3r } from "./tabouna-3omla.js";

/* الصورة جاية من بيانات المالك، فبنهربها قبل ما نحطها في HTML */
const suraAmina = (z) => String(z).replace(/[<>"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* الأصناف اللي مفيهاش صورة بتاخد طبق من الهوية بدل مربع مكسور */
const AYQONAT_SURA =
  '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.2"/><path d="M8 4.6c.9-.9.9-1.9 0-2.8M12 4.6c.9-.9.9-1.9 0-2.8M16 4.6c.9-.9.9-1.9 0-2.8"/></svg>';

export function ersimMenyu({ alaIdafa }) {
  const sharit = document.querySelector("[data-tsnif-sharit]");
  const makan = document.querySelector("[data-menyu]");
  if (!makan) return;

  // إعادة الرسم بتحصل كل ما المالك يحفظ، فلازم نفضي اللي قبله وإلا الأصناف تتكرر
  makan.replaceChildren();
  sharit?.replaceChildren();

  ASNAF.forEach((qism, i) => {
    // شريحة التصنيف
    const zar = document.createElement("button");
    zar.className = "tsnif";
    zar.type = "button";
    zar.dataset.lilQism = qism.id;
    zar.setAttribute("aria-selected", i === 0 ? "true" : "false");
    zar.textContent = qism.ism;
    zar.addEventListener("click", () => {
      const hadaf = document.getElementById(`qism-${qism.id}`);
      if (!hadaf) return;
      // بنحسب مكان القسم بنفسنا عشان الشريط اللازق ميغطيهوش
      const lzqa = document.querySelector(".tsnif-sharit");
      const top = hadaf.getBoundingClientRect().top + window.scrollY - (lzqa?.offsetHeight || 0) - 64 - 8;
      window.scrollTo({ top, behavior: "smooth" });
    });
    sharit?.appendChild(zar);

    // القسم
    const qismEl = document.createElement("section");
    qismEl.className = "qism";
    qismEl.id = `qism-${qism.id}`;
    qismEl.innerHTML = `
      <div class="qism-ras">
        <h3><span class="en">${qism.en}</span>${qism.ism}</h3>
        <span class="tasnia">${qism.asnaf.length} أصناف</span>
      </div>
      ${qism.wasf ? `<p class="qism-molahaża">${qism.wasf}</p>` : ""}
      <ul class="asnaf"></ul>`;
    const lista = qismEl.querySelector(".asnaf");

    qism.asnaf.forEach((sinf) => {
      const li = document.createElement("li");
      li.className = "sinf";
      // كل صف بقى فيه بلوك صورة (صورة أو بديل)، فالشبكة بتاخد عمود الصورة دايمًا
      li.classList.add("sinf-fih-su");
      li.innerHTML = `
        ${sinf.sura
          ? `<img class="su" src="${suraAmina(sinf.sura)}" alt="" loading="lazy" decoding="async">`
          : `<span class="su su-bla" aria-hidden="true">${AYQONAT_SURA}</span>`}
        <span class="sinf-ism">${sinf.ism}${sinf.wsm ? `<span class="wsm">${sinf.wsm}</span>` : ""}</span>
        <span class="sinf-sher2">
          <span class="sinf-se3r">${se3r(sinf.se3r)}</span>
          <button class="sinf-zid" type="button" aria-label="أضف ${sinf.ism} للسلة">+</button>
        </span>
        <span class="sinf-wasf">${sinf.wasf}</span>`;
      const zid = li.querySelector(".sinf-zid");
      zid.addEventListener("click", () => {
        alaIdafa(sinf.id);
        zid.classList.add("zad");
        zid.textContent = "✓";
        setTimeout(() => { zid.classList.remove("zad"); zid.textContent = "+"; }, 900);
      });
      lista.appendChild(li);
    });

    makan.appendChild(qismEl);
  });

  // تتبع القسم الظاهر وتحديث الشريحة
  const muraqib = new IntersectionObserver(
    (madkhalat) => {
      madkhalat.forEach((m) => {
        if (!m.isIntersecting) return;
        const id = m.target.id.replace("qism-", "");
        document.querySelectorAll(".tsnif").forEach((z) => {
          z.setAttribute("aria-selected", z.dataset.lilQism === id ? "true" : "false");
        });
      });
    },
    { rootMargin: "-140px 0px -65% 0px" }
  );
  makan.querySelectorAll(".qism").forEach((q) => muraqib.observe(q));
}
