/* ==========================================================================
   GET /menyu-akhir.json — آخر منيو منشور كملف ستاتيك
   القرار: الراوت ده بياخد الكاش بتاع حافة Cloudflare زي أي ملف ثابت، بس
   محتواه بيتكتب في نفس لحظة الحفظ (نفس المفتاح اللي بيتكتب في KV)، فمفيش
   خطوة نشر يدوية. أول زائر بيشوف منيو كامل حتى لو الـAPI واقع.
   ========================================================================== */

import { qraSnapshot } from "./_lib/khazna.js";

const RAYA_KASH = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=0, s-maxage=60, stale-while-revalidate=600",
};

export async function onRequestGet({ env }) {
  return new Response(await qraSnapshot(env), { headers: RAYA_KASH });
}
