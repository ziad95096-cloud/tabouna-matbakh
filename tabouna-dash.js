/* ==========================================================================
   لوحة صاحب المطعم — التشغيل
   القرار: الصفحة دي مالهاش أي بيانات محلية دائمة. كل حاجة بتتحفظ على
   السيرفر (KV) وبترجع منه، عشان المعاينة على جهاز تاني تبقى نفس الحاجة.
   الشغل هنا تلات حاجات: دخول، تحرير في الذاكرة، وحفظ لما المالك يقرر.
   ========================================================================== */

const el = (s) => document.querySelector(s);
const makan = {
  dukhul: el("[data-dukhul]"),
  formDukhul: el("[data-form-dukhul]"),
  ghalatDukhul: el("[data-ghalat-dukhul]"),
  muharrir: el("[data-muharrir]"),
  tahrir: el("[data-tahrir]"),
  halaNass: el("[data-hala-nass]"),
  akhbar: el("[data-akhbar]"),
  sharit: el(".dash-sharit"),
  hifz: el("[data-hifz]"),
  rgou3: el("[data-rgou3]"),
  khurug: el("[data-khurug]"),
  mo3ayna: el("[data-mo3ayna]"),
  haddithMo3ayna: el("[data-haddith-mo3ayna]"),
  tost: el("[data-tost]"),
};

let hala = { asnaf: [] };
let akherTs = "";
let mutalawith = false;

/* ---------- رسايل صغيرة ---------- */

let tostTimer = 0;
function tost(nass, ghalat = false) {
  makan.tost.textContent = nass;
  makan.tost.classList.toggle("ghalat", ghalat);
  makan.tost.classList.add("zahar");
  clearTimeout(tostTimer);
  tostTimer = setTimeout(() => makan.tost.classList.remove("zahar"), 2600);
}

function sajjilMutalawith(flag) {
  mutalawith = flag;
  makan.sharit.dataset.mutalawith = flag ? "1" : "0";
  makan.halaNass.textContent = flag ? "فيه تعديلات مش محفوظة" : "كله محفوظ";
}

function warriWa2t(ts) {
  if (!ts || ts === "bidaya") {
    makan.akhbar.textContent = "آخر تحديث: البيانات الأصلية";
    return;
  }
  const d = new Date(ts);
  makan.akhbar.textContent = "آخر تحديث: " + d.toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" });
}

/* ---------- قراءة المنيو ---------- */

async function hamilMenyu() {
  const rad = await fetch("/api/menu", { cache: "no-store" });
  if (!rad.ok) throw new Error("المنيو مش راضي يتحمل");
  const bayan = await rad.json();
  hala.asnaf = bayan.asnaf || [];
  akherTs = bayan.ts || "";
  ersim();
  warriWa2t(akherTs);
  sajjilMutalawith(false);
}

/* ---------- رسم المحرر ---------- */

/* على الموبايل الحقول بتتراص تحت بعض، فكل حقل بياخد لافتة صغيرة فوقه.
   على الديسكتوب اللافتات مستخبية لأن الأعمدة واضحة من مكانها. */
function khil(hadath, nass) {
  const lab = document.createElement("label");
  lab.className = "dash-kh";
  const span = document.createElement("span");
  span.textContent = nass;
  lab.append(span, hadath);
  return lab;
}

/* ---------- صور الأصناف ---------- */

/* بنصغّر الصورة في المتصفح قبل الرفع: عرض ٨٠٠px كفاية للكارت، والجودة بتنزل
   لحد ما الحجم يوصل تحت ٢٠٠KB، عشان الرفع يبقى سريع والـKV تفضل خفيفة. */
const AQSHA_SURA = 200 * 1024;

async function sghirSura(file) {
  const bitmap = await createImageBitmap(file);
  const nisba = Math.min(1, 800 / bitmap.width);
  const wasf = Math.round(bitmap.width * nisba);
  const toul = Math.round(bitmap.height * nisba);
  const lawha = document.createElement("canvas");
  lawha.width = wasf;
  lawha.height = toul;
  lawha.getContext("2d").drawImage(bitmap, 0, 0, wasf, toul);
  bitmap.close?.();
  let jawda = 0.82;
  let data = lawha.toDataURL("image/jpeg", jawda);
  // base64 بياخد ~1.37 من الحجم الأصلي
  while (data.length > AQSHA_SURA * 1.37 && jawda > 0.4) {
    jawda -= 0.12;
    data = lawha.toDataURL("image/jpeg", jawda);
  }
  return data;
}

/* بيرفع الصورة على السيرفر وبيرجّع اللينك اللي بيتحفظ في المنيو */
async function irfa3Sura(id, dataUrl) {
  const rad = await fetch("/api/sura", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id, dataUrl }),
  });
  const natiga = await rad.json().catch(() => ({}));
  if (rad.status === 401) throw new Error("الجلسة خلصت، سجّل دخول تاني");
  if (!rad.ok) throw new Error(natiga.ghalat || "الرفع فشل");
  return natiga.url;
}

function suraHadhf(id) {
  return fetch("/api/sura", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id, hadhf: true }),
  });
}

/* بلوك الصورة جوه صف الصنف: معاينة ٤:٣ + رفع + لينك + شيل */
function blokSura(sinf, alaTaghyir) {
  const blok = document.createElement("div");
  blok.className = "dash-su";

  const mu3ayna = document.createElement("img");
  mu3ayna.className = "dash-su-mu3ayna";
  mu3ayna.alt = "";
  mu3ayna.hidden = !sinf.sura;
  if (sinf.sura) mu3ayna.src = sinf.sura;

  const bla = document.createElement("span");
  bla.className = "dash-su-bla";
  bla.textContent = "مفيش صورة";
  bla.hidden = !!sinf.sura;

  const rfi3 = document.createElement("button");
  rfi3.type = "button";
  rfi3.className = "dash-su-zar";
  rfi3.textContent = "ارفع صورة";

  const milaf = document.createElement("input");
  milaf.type = "file";
  milaf.accept = "image/*";
  milaf.hidden = true;
  milaf.setAttribute("aria-label", `صورة ${sinf.ism}`);

  const rabt = document.createElement("input");
  rabt.className = "dash-su-rabt";
  rabt.placeholder = "أو الصق لينك صورة (https://…)";
  rabt.setAttribute("aria-label", "لينك صورة الصنف");
  rabt.value = /^https?:/.test(sinf.sura || "") ? sinf.sura : "";

  const shil = document.createElement("button");
  shil.type = "button";
  shil.className = "dash-su-shil";
  shil.textContent = "شيل الصورة";
  shil.hidden = !sinf.sura;

  function warri(url) {
    sinf.sura = url || undefined;
    if (!sinf.sura) delete sinf.sura;
    mu3ayna.hidden = !sinf.sura;
    bla.hidden = !!sinf.sura;
    shil.hidden = !sinf.sura;
    if (sinf.sura) mu3ayna.src = sinf.sura;
    else {
      mu3ayna.removeAttribute("src");
      rabt.value = "";
    }
    alaTaghyir();
  }

  rfi3.addEventListener("click", () => milaf.click());

  milaf.addEventListener("change", async () => {
    const file = milaf.files?.[0];
    milaf.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return tost("الملف مش صورة", true);
    rfi3.disabled = true;
    rfi3.textContent = "بيصغّر…";
    try {
      const dataUrl = await sghirSura(file);
      rfi3.textContent = "بيرفع…";
      const url = await irfa3Sura(sinf.id, dataUrl);
      warri(url);
      tost("الصورة اترفعت ✓ اضغط حفظ التعديلات");
    } catch (e) {
      tost(String(e.message || e), true);
    } finally {
      rfi3.disabled = false;
      rfi3.textContent = "ارفع صورة";
    }
  });

  rabt.addEventListener("change", () => {
    const n = rabt.value.trim();
    if (!n) return warri("");
    if (!/^https:\/\//.test(n)) return tost("اللينك لازم يبدأ بـ https://", true);
    warri(n);
  });

  shil.addEventListener("click", async () => {
    warri("");
    try {
      await suraHadhf(sinf.id);
    } catch {
      /* الصورة هتتشال من المنيو على أي حال، والملف الزايد بيتشال مع الرجوع للأصل */
    }
  });

  blok.append(mu3ayna, bla, rfi3, milaf, rabt, shil);
  return blok;
}

function ersim() {
  makan.tahrir.replaceChildren();

  hala.asnaf.forEach((qism, iQism) => {
    const kart = document.createElement("section");
    kart.className = "dash-qism";

    const ras = document.createElement("div");
    ras.className = "dash-qism-ras";

    const ismQism = document.createElement("input");
    ismQism.className = "qism-ism";
    ismQism.value = qism.ism || "";
    ismQism.setAttribute("aria-label", "اسم القسم");
    ismQism.addEventListener("input", () => {
      qism.ism = ismQism.value;
      sajjilMutalawith(true);
    });

    const hadhfQism = document.createElement("button");
    hadhfQism.type = "button";
    hadhfQism.className = "dash-hadhf";
    hadhfQism.textContent = "✕";
    hadhfQism.title = "احذف القسم";
    hadhfQism.setAttribute("aria-label", `احذف قسم ${qism.ism}`);
    hadhfQism.addEventListener("click", () => {
      if (!confirm(`تحذف قسم «${qism.ism}» وكل أصنافه؟`)) return;
      hala.asnaf.splice(iQism, 1);
      ersim();
      sajjilMutalawith(true);
    });

    ras.append(ismQism, hadhfQism);
    kart.appendChild(ras);

    (qism.asnaf || []).forEach((sinf, iSinf) => {
      const satr = document.createElement("div");
      satr.className = "dash-satr";

      const ism = document.createElement("input");
      ism.value = sinf.ism || "";
      ism.placeholder = "اسم الصنف";
      ism.setAttribute("aria-label", "اسم الصنف");
      ism.addEventListener("input", () => {
        sinf.ism = ism.value;
        sajjilMutalawith(true);
      });

      const wasf = document.createElement("input");
      wasf.value = sinf.wasf || "";
      wasf.placeholder = "الوصف (اختياري)";
      wasf.setAttribute("aria-label", "وصف الصنف");
      wasf.addEventListener("input", () => {
        sinf.wasf = wasf.value;
        sajjilMutalawith(true);
      });

      const se3r = document.createElement("input");
      se3r.type = "number";
      se3r.min = "0";
      se3r.step = "1";
      se3r.value = String(sinf.se3r ?? 0);
      se3r.setAttribute("aria-label", "السعر بالجنيه");
      se3r.addEventListener("input", () => {
        sinf.se3r = Number(se3r.value);
        sajjilMutalawith(true);
      });

      const wsm = document.createElement("input");
      wsm.value = sinf.wsm || "";
      wsm.placeholder = "وسم";
      wsm.setAttribute("aria-label", "وسم الصنف (اختياري)");
      wsm.addEventListener("input", () => {
        if (wsm.value.trim()) sinf.wsm = wsm.value;
        else delete sinf.wsm;
        sajjilMutalawith(true);
      });

      const hadhf = document.createElement("button");
      hadhf.type = "button";
      hadhf.className = "dash-hadhf";
      hadhf.textContent = "✕";
      hadhf.title = "احذف الصنف";
      hadhf.setAttribute("aria-label", `احذف ${sinf.ism}`);
      hadhf.addEventListener("click", () => {
        qism.asnaf.splice(iSinf, 1);
        ersim();
        sajjilMutalawith(true);
      });

      satr.append(khil(ism, "الاسم"), khil(wasf, "الوصف"), khil(se3r, "السعر"), khil(wsm, "الوسم"), hadhf);
      satr.appendChild(blokSura(sinf, () => sajjilMutalawith(true)));
      kart.appendChild(satr);
    });

    const zid = document.createElement("button");
    zid.type = "button";
    zid.className = "zar zar-khamid dash-zid-sinf";
    zid.textContent = "أضف صنف للقسم ده";
    zid.addEventListener("click", () => {
      qism.asnaf = qism.asnaf || [];
      qism.asnaf.push({ id: `sinf-${Date.now().toString(36)}`, ism: "", wasf: "", se3r: 0 });
      ersim();
      sajjilMutalawith(true);
      const inputs = makan.tahrir.querySelectorAll(".dash-qism")[iQism]?.querySelectorAll(".dash-satr input");
      inputs?.[inputs.length - 5]?.focus();
    });

    kart.appendChild(zid);
    makan.tahrir.appendChild(kart);
  });

  const zidQism = document.createElement("button");
  zidQism.type = "button";
  zidQism.className = "zar zar-sufr";
  zidQism.textContent = "أضف قسم جديد";
  zidQism.addEventListener("click", () => {
    hala.asnaf.push({ id: `qism-${Date.now().toString(36)}`, ism: "قسم جديد", en: "", wasf: "", asnaf: [] });
    ersim();
    sajjilMutalawith(true);
  });
  makan.tahrir.appendChild(zidQism);
}

/* ---------- الحفظ ---------- */

async function hifz() {
  makan.hifz.disabled = true;
  makan.hifz.textContent = "بيحفظ…";
  try {
    const rad = await fetch("/api/menu", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ asnaf: hala.asnaf }),
    });
    const natiga = await rad.json().catch(() => ({}));
    if (rad.status === 401) {
      tost("الجلسة خلصت. سجّل دخول تاني.", true);
      wrriDukhul();
      return;
    }
    if (!rad.ok) throw new Error(natiga.ghalat || "الحفظ فشل");
    akherTs = natiga.ts || akherTs;
    // بنقرا اللي اتخزن فعلًا، عشان الشاشة تعرض نفس اللي السيرفر قبله
    await hamilMenyu();
    haddithMo3ayna();
    tost("اتحفظ ✓ صفحة العرض اتحدثت");
  } catch (e) {
    tost(String(e.message || e), true);
  } finally {
    makan.hifz.disabled = false;
    makan.hifz.textContent = "حفظ التعديلات";
  }
}

async function rgou3() {
  if (!confirm("هيرجع كل صنف وسعر لحالتهم الأصلية، وكل تعديل هيتشال. متأكد؟")) return;
  try {
    const rad = await fetch("/api/reset", { method: "POST" });
    const natiga = await rad.json().catch(() => ({}));
    if (rad.status === 401) {
      tost("الجلسة خلصت. سجّل دخول تاني.", true);
      wrriDukhul();
      return;
    }
    if (!rad.ok) throw new Error(natiga.ghalat || "الرجوع فشل");
    await hamilMenyu();
    haddithMo3ayna();
    tost("رجعت البيانات الأصلية");
  } catch (e) {
    tost(String(e.message || e), true);
  }
}

function haddithMo3ayna() {
  // إعادة تحميل الـiframe بتقرا /api/menu من جديد
  makan.mo3ayna.src = `/?live=1&t=${Date.now()}#menyu`;
  se33arMo3ayna();
  // الفريم بيعمل سكرول لنفسه على قسم المنيو؛ لو حطينا # في اللينك المتصفح بيزحلق الصفحة الأم كلها
  makan.mo3ayna.addEventListener("load", () => {
    if (!se33arMo3ayna.marra) {
      se33arMo3ayna.marra = true;
      // الـ # جوه الفريم بيزحلق الصفحة الأم، فبنرجّعها لأولها مرة واحدة بعد ما الفريم يستقر
      setTimeout(() => window.scrollTo({ top: 0, behavior: "instant" }), 400);
    }
  });
}

/* ---------- الدخول ---------- */

function wrriMuharrir() {
  makan.dukhul.hidden = true;
  makan.muharrir.hidden = false;
  makan.khurug.hidden = false;
}

function wrriDukhul() {
  makan.muharrir.hidden = true;
  makan.dukhul.hidden = false;
  makan.khurug.hidden = true;
  mutalawith = false;
  makan.formDukhul.querySelector("input").focus();
}

makan.formDukhul.addEventListener("submit", async (e) => {
  e.preventDefault();
  makan.ghalatDukhul.textContent = "";
  const sirr = makan.formDukhul.querySelector("input").value;
  const zorar = makan.formDukhul.querySelector("button");
  zorar.disabled = true;
  try {
    const rad = await fetch("/api/dukhul", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sirr }),
    });
    const natiga = await rad.json().catch(() => ({}));
    if (!rad.ok) throw new Error(natiga.ghalat || "الدخول فشل");
    makan.formDukhul.querySelector("input").value = "";
    wrriMuharrir();
    await hamilMenyu();
  } catch (err) {
    makan.ghalatDukhul.textContent = String(err.message || err);
  } finally {
    zorar.disabled = false;
  }
});

makan.khurug.addEventListener("click", async () => {
  await fetch("/api/khurug", { method: "POST" });
  wrriDukhul();
});

makan.hifz.addEventListener("click", hifz);
makan.rgou3.addEventListener("click", rgou3);
makan.haddithMo3ayna.addEventListener("click", haddithMo3ayna);

window.addEventListener("beforeunload", (e) => {
  if (!mutalawith) return;
  e.preventDefault();
  e.returnValue = "";
});

/* ---------- البداية ---------- */

// المعاينة تنزل على قسم المنيو جوه الفريم، من غير # في اللينك (الـ # بيزحلق الصفحة الأم)
function se33arMo3ayna() {
  // المنيو بيتجاب من الـ API بعد التحميل، فبنحاول كذا مرة لحد ما القسم يظهر
  [0, 400, 900, 1600, 2600].forEach((ms) =>
    setTimeout(() => {
      try {
        const w = makan.mo3ayna.contentWindow;
        const q = w && w.document.getElementById("menyu");
        if (q) {
          // smooth على صفحة العرض بيخلي السكرول ما يوصلش، فبنلغيه لحظة النزول
          const d = w.document;
          d.documentElement.style.scrollBehavior = "auto";
          q.scrollIntoView({ behavior: "auto", block: "start" });
        }
      } catch { /* فريم من أصل تاني: نسيبها */ }
    }, ms)
  );
}

async function bud() {
  // من غير كده المتصفح بيرجع لمكان السكرول القديم، وده بيلخبط أول نظرة على اللوحة
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  try {
    const rad = await fetch("/api/hala", { cache: "no-store" });
    const { malik } = await rad.json();
    if (malik) {
      wrriMuharrir();
      await hamilMenyu();
    } else {
      wrriDukhul();
    }
  } catch {
    wrriDukhul();
    makan.ghalatDukhul.textContent = "مش قادر أوصل للسيرفر. جرّب تحديث الصفحة.";
  }
}

bud();
