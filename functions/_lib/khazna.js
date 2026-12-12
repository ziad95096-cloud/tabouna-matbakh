/* ==========================================================================
   المخزن
   القرار: البيانات في KV باسم MENU، مفتاح واحد بس (menu). المفتاح الواحد
   كفاية لأن المنيو كله بيتقرا ويتكتب مرة واحدة، ومفيش داعي لعشرين مفتاح.
   لو الربط ناقص، القراءة بترجّع البذرة بدل ما الصفحة تقع.
   ========================================================================== */

import { BIDAYA } from "./bidaya.js";

const MIFTAH = "menu";
/* نفس المنيو بس بمفتاح تاني بيتقدم للجمهور من غير دالة (كاش حافة).
   بيتكتب في نفس الحفظ، عشان يبقى دايمًا آخر منيو منشور. */
const MIFTAH_SNAPSHOT = "menyu-akhir";

export async function qraMenyu(env) {
  if (!env.MENU) return { asnaf: BIDAYA, ts: "bidaya" };
  const kham = await env.MENU.get(MIFTAH);
  if (!kham) return { asnaf: BIDAYA, ts: "bidaya" };
  try {
    const bayan = JSON.parse(kham);
    if (!Array.isArray(bayan.asnaf)) return { asnaf: BIDAYA, ts: "bidaya" };
    return { asnaf: bayan.asnaf, ts: bayan.ts || "bidaya" };
  } catch {
    return { asnaf: BIDAYA, ts: "bidaya" };
  }
}

export async function hifzMenyu(env, asnaf) {
  if (!env.MENU) throw new Error("مفيش مخزن مربوط بالمشروع (MENU)");
  const ts = new Date().toISOString();
  const kham = JSON.stringify({ asnaf, ts });
  // كتابتين لكل حفظ (الحفظ نادر) بدل ما نضرب KV في كل قراءة
  await Promise.all([env.MENU.put(MIFTAH, kham), env.MENU.put(MIFTAH_SNAPSHOT, kham)]);
  return ts;
}

/* النسخة الستاتيك اللي بتتقدم لأول زائر: آخر منيو منشور، ولو مفيش، البذرة */
export async function qraSnapshot(env) {
  if (env.MENU) {
    const kham = await env.MENU.get(MIFTAH_SNAPSHOT);
    if (kham) return kham;
  }
  return JSON.stringify({ asnaf: BIDAYA, ts: "bidaya" });
}

export async function rgaaBidaya(env) {
  return hifzMenyu(env, BIDAYA);
}
