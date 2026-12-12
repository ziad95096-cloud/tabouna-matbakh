/* ==========================================================================
   المخزن
   القرار: البيانات في KV باسم MENU، مفتاح واحد بس (menu). المفتاح الواحد
   كفاية لأن المنيو كله بيتقرا ويتكتب مرة واحدة، ومفيش داعي لعشرين مفتاح.
   لو الربط ناقص، القراءة بترجّع البذرة بدل ما الصفحة تقع.
   ========================================================================== */

import { BIDAYA } from "./bidaya.js";

const MIFTAH = "menu";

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
  await env.MENU.put(MIFTAH, JSON.stringify({ asnaf, ts }));
  return ts;
}

export async function rgaaBidaya(env) {
  return hifzMenyu(env, BIDAYA);
}
