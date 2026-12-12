/* ==========================================================================
   بيانات الواجهة
   القرار: الصفحة مبقتش شايلة أسعار ولا أصناف جواها. بتقرا من /api/menu اللي
   بيرجّع اللي صاحب المطعم حافظه من الداشبورد. عشان التحديث يبان على طول،
   بنسأل السيرفر كل ٣ ثواني، وبنعيد الرسم بس لو البيانات اتغيرت فعلًا.
   ========================================================================== */

export let ASNAF = [];
export let ASNAF_MAP = new Map();
export let AKHIR_TAHDITH = "";

/* بتبني الفهرس اللي السلة بتدور بيه على الصنف بالـ id */
export function hazem(asnaf, ts) {
  ASNAF = Array.isArray(asnaf) ? asnaf : [];
  ASNAF_MAP = new Map(
    ASNAF.flatMap((qism) =>
      (qism.asnaf || []).map((sinf) => [sinf.id, { ...sinf, qism: qism.ism, qismId: qism.id }])
    )
  );
  AKHIR_TAHDITH = ts || "";
}

/* آخر منيو ناجح بيتخزن في المتصفح. لو السيرفر وقع أو الكوتة خلصت، الصفحة
   بتعرض النسخة دي بدل ما تفضل فاضية. */
const MIFTAH_MAHALLI = "tabouna-menu-akhir";

export function hifzMahalli(asnaf, ts) {
  try {
    localStorage.setItem(MIFTAH_MAHALLI, JSON.stringify({ asnaf, ts }));
  } catch {
    /* التخزين المحلي مقفول (تصفح خفي مثلًا) — مش مشكلة، بنكمل عادي */
  }
}

export function qraMahalli() {
  try {
    const kham = localStorage.getItem(MIFTAH_MAHALLI);
    if (!kham) return null;
    const bayan = JSON.parse(kham);
    if (!Array.isArray(bayan?.asnaf) || !bayan.asnaf.length) return null;
    return bayan;
  } catch {
    return null;
  }
}

/* نسخة ستاتيك في الريبو: بتشتغل لأول زائر حتى لو الـKV أو الـAPI واقعين،
   لأن الملف نفسه بيتقدم من حافة Cloudflare مش من الدالة. */
export async function hamilStatik() {
  const rad = await fetch("/menyu-akhir.json", { cache: "force-cache" });
  if (!rad.ok) throw new Error("مفيش نسخة ستاتيك");
  const bayan = await rad.json();
  if (!Array.isArray(bayan?.asnaf) || !bayan.asnaf.length) throw new Error("النسخة الستاتيك فاضية");
  hazem(bayan.asnaf, bayan.ts);
  return bayan;
}

/* hayy=true بيقرا من غير كاش الحافة، وده اللي البولينج بيستخدمه عشان
   التعديل يبان في ٣ ثواني. القراءة العادية بتاخد كاش الحافة (سريعة ورخيصة). */
export async function hamilMenyu({ hayy = false } = {}) {
  // سويتش للتجربة بس: بيحاكي فشل السيرفر عشان نتأكد إن النسخة المحلية بتظهر
  if (new URLSearchParams(location.search).has("tajriba-fashal")) {
    throw new Error("فشل محاكى للتجربة");
  }
  const rad = await fetch(hayy ? "/api/menu?live=1" : "/api/menu", { cache: "no-store" });
  if (!rad.ok) throw new Error("المنيو مش راضي يتحمل");
  const bayan = await rad.json();
  hazem(bayan.asnaf, bayan.ts);
  hifzMahalli(bayan.asnaf, bayan.ts);
  return bayan;
}
