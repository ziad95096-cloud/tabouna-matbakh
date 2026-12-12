/* ==========================================================================
   تشغيل الصفحة
   القرار: كل حاجة بتتبني من الملفات اللي جانبها (بيانات + دوال). الصفحة
   نفسها مفيهاش أسعار ولا مواعيد مكتوبة، عشان مفيش نسختين يتعارضوا.
   ========================================================================== */

import { SA3AT, sa3aNas, hala2, delwa2ti, jsonLdSa3at } from "./tabouna-sa3at.js";
import { ersimMenyu } from "./tabouna-menu.js?v=6";
import { bniSalla, zid } from "./tabouna-salla.js?v=4";
import { bniHagz } from "./tabouna-hagz.js";
import { bniTanbih, iftahTanbih, NUSUS } from "./tabouna-tanbih.js";
import { bniIntro, harakatSuwar } from "./tabouna-intro.js";
import { hamilMenyu, hamilStatik, qraMahalli, hifzMahalli, hazem, AKHIR_TAHDITH } from "./tabouna-bayanat.js?v=3";

/* ---- ساعات العمل: الجدول + الحالة، من SA3AT ---- */

function ersimSa3at() {
  const jadwal = document.querySelector("[data-sa3at-jadwal]");
  const now = delwa2ti();
  if (jadwal) {
    jadwal.replaceChildren();
    SA3AT.week.forEach((d) => {
      const li = document.createElement("li");
      li.dataset.alYom = d.i === now.yom ? "1" : "0";
      li.innerHTML = `<span class="yom">${d.ar}</span><span class="sa3a">${sa3aNas(d.open)} – ${sa3aNas(d.close)}</span>`;
      jadwal.appendChild(li);
    });
  }
  const h = hala2();
  document.querySelectorAll("[data-hala-nas]").forEach((el) => (el.textContent = h.nas));
  document.querySelectorAll("[data-hala-nuqta]").forEach((el) => el.classList.toggle("maghluq", !h.fateh));
}

/* ---- JSON-LD: بيتولد من نفس SA3AT ---- */

function hottJsonLd() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "طابونة البلد (نموذج تجريبي)",
    description:
      "صفحة نموذج تجريبي لمطعم مشويات وطواجن وبيتزا حجر، من إعداد زياد السيد لعرضها على أصحاب المطاعم. مفيش مطعم حقيقي بالاسم ده.",
    servesCuisine: ["مشويات", "طواجن", "بيتزا"],
    priceRange: "10–950 ج.م",
    currenciesAccepted: "EGP",
    openingHoursSpecification: jsonLdSa3at()
    // مفيش telephone ولا address: مفيش مطعم حقيقي، فمش بنخترع بيانات اتصال.
  };
  const tag = document.createElement("script");
  tag.type = "application/ld+json";
  tag.id = "tabouna-jsonld";
  tag.textContent = JSON.stringify(ld);
  document.head.appendChild(tag);
}

/* ---- دخول المحتوى: أقسام + صفوف منيو + هيرو بعد الإنترو ---- */

function zaharAqsam() {
  // الحركة اختيارية: لو المستخدم طالب حركة أقل، مفيش أي إخفاء للعناصر
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const muraqib = new IntersectionObserver(
    (madkhalat) => {
      madkhalat.forEach((m) => {
        if (!m.isIntersecting) return;
        m.target.classList.add("zahar");
        muraqib.unobserve(m.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );

  // الأقسام: تأخير بسيط بين كل واحد والتاني
  document.querySelectorAll("[data-zuhur]").forEach((el, i) => {
    el.classList.add("ibtida2");
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    muraqib.observe(el);
  });

  // صفوف المنيو: بتدخل مع السكرول، والفرق بين الصفوف صغير عشان ماتبقاش بطيئة
  document.querySelectorAll(".sinf").forEach((el, i) => {
    el.classList.add("ibtida2");
    el.style.transitionDelay = `${(i % 4) * 55}ms`;
    muraqib.observe(el);
  });

  // الهيرو: بيدخل بعد الإنترو، بالتتابع
  document.querySelectorAll("[data-zuhr-hero]").forEach((el, i) => {
    el.classList.add("ibtida2");
    setTimeout(() => el.classList.add("zahar"), 980 + i * 90);
  });
}

/* ---- روابط وزراير عامة ---- */

function shabbik() {
  document.querySelectorAll("[data-tawasul]").forEach((z) =>
    z.addEventListener("click", (e) => {
      e.preventDefault();
      iftahTanbih(NUSUS.tawasul);
    })
  );
  const sana = document.querySelector("[data-sana]");
  if (sana) sana.textContent = String(new Date().getFullYear());
}

/* ---- بدء ---- */

bniIntro();
bniTanbih();
ersimSa3at();
hottJsonLd();
bniSalla();
bniHagz();
shabbik();
zaharAqsam();
harakatSuwar();

/* ---- المنيو من الداشبورد ---- */

/* بنرسم بعد ما البيانات توصل، وبعدها بنسأل كل ٣ ثواني. إعادة الرسم بتحصل بس
   لو صاحب المطعم حفظ حاجة جديدة، عشان الشاشة م ترعش من غير سبب. */
async function ersimWaTabe3() {
  let akherTs = AKHIR_TAHDITH;
  let akherWaqtHamal = 0;
  try {
    const awel = await hamilMenyu();
    akherTs = awel.ts;
    akherWaqtHamal = Date.now();
    ersimMenyu({ alaIdafa: (id) => zid(id) });
  } catch {
    // السيرفر وقع أو الكوتة خلصت: النسخة المحلية الأول، وبعدين النسخة الستاتيك
    const mahalli = qraMahalli();
    const makanEl = document.querySelector("[data-menyu]");
    let mnSura = mahalli;
    if (!mnSura) {
      try {
        mnSura = await hamilStatik();
      } catch {
        mnSura = null;
      }
    }
    if (mnSura) {
      hazem(mnSura.asnaf, mnSura.ts);
      ersimMenyu({ alaIdafa: (id) => zid(id) });
      akherTs = mnSura.ts;
    } else if (makanEl) {
      // مفيش نسخة محفوظة أصلًا: رسالة قصيرة بدل شاشة مكسورة
      makanEl.innerHTML = '<p class="menu-ghalat">المنيو بيحدّث… جرّب تحديث الصفحة بعد لحظة.</p>';
      return;
    }
  }

  // البولينج كل ٣ ثواني للمالك بس: تاب الداشبورد أو المعاينة اللي جواه.
  // الصفحة العامة بتتحمل مرة، وبتراجع لما التاب يرجع للواجهة.
  const HAYY = new URLSearchParams(location.search).has("live") || window.parent !== window;
  if (!HAYY) {
    document.addEventListener("visibilitychange", async () => {
      if (document.hidden) return;
      if (Date.now() - akherWaqtHamal < 30_000) return; // مش محتاج نضرب السيرفر على كل تبديل
      try {
        const bayan = await hamilMenyu({ hayy: true });
        akherWaqtHamal = Date.now();
        if (bayan.ts === akherTs) return;
        akherTs = bayan.ts;
        ersimMenyu({ alaIdafa: (id) => zid(id) });
      } catch {
        /* فشل؟ نفضل على اللي معروض */
      }
    });
    return;
  }

  setInterval(async () => {
    if (document.hidden) return;
    try {
      const rad = await fetch("/api/menu?live=1", { cache: "no-store" });
      if (!rad.ok) return;
      const bayan = await rad.json();
      if (bayan.ts === akherTs) return;
      akherTs = bayan.ts;
      hazem(bayan.asnaf, bayan.ts);
      hifzMahalli?.(bayan.asnaf, bayan.ts);
      ersimMenyu({ alaIdafa: (id) => zid(id) });
    } catch {
      /* الشبكة قطعت لحظة؟ نحاول تاني في الدورة اللي بعدها */
    }
  }, 3000);
}

ersimWaTabe3();

// الحالة بتتحدث كل دقيقة، لو الصفحة مفتوحة وقت الفتح أو القفل
setInterval(ersimSa3at, 60_000);

// كل مرة الصفحة ترجع من الكاش في الرجوع، السلة تتقري من جديد
window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
