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

export async function hamilMenyu() {
  const rad = await fetch("/api/menu", { cache: "no-store" });
  if (!rad.ok) throw new Error("المنيو مش راضي يتحمل");
  const bayan = await rad.json();
  hazem(bayan.asnaf, bayan.ts);
  return bayan;
}
