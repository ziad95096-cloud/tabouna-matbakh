/* ==========================================================================
   POST /api/reset — بيرجّع البذرة الأصلية (للمالك بس)
   ========================================================================== */

import { rgaaBidaya } from "../_lib/khazna.js";
import { tahaqqaq } from "../_lib/jalsa.js";

export async function onRequestPost({ request, env }) {
  const raya = { "cache-control": "no-store" };
  if (!(await tahaqqaq(request, env))) {
    return Response.json({ ghalat: "الجلسة خلصت، سجّل دخول تاني" }, { status: 401, headers: raya });
  }
  try {
    const ts = await rgaaBidaya(env);
    return Response.json({ tamam: true, ts }, { headers: raya });
  } catch (e) {
    return Response.json({ ghalat: String(e.message || e) }, { status: 500, headers: raya });
  }
}
