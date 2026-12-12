/* ==========================================================================
   GET  /api/menu   قراءة للكل
   POST /api/menu   كتابة للمالك بس
   ========================================================================== */

import { qraMenyu, hifzMenyu } from "../_lib/khazna.js";
import { nazifMenyu } from "../_lib/tahqiq.js";
import { tahaqqaq } from "../_lib/jalsa.js";

const RAYA = { "cache-control": "no-store" };

export async function onRequestGet({ env }) {
  return Response.json(await qraMenyu(env), { headers: RAYA });
}

export async function onRequestPost({ request, env }) {
  if (!(await tahaqqaq(request, env))) {
    return Response.json({ ghalat: "الجلسة خلصت، سجّل دخول تاني" }, { status: 401, headers: RAYA });
  }
  let kham;
  try {
    kham = await request.json();
  } catch {
    return Response.json({ ghalat: "مفيش بيانات في الطلب" }, { status: 400, headers: RAYA });
  }
  const natiga = nazifMenyu(kham);
  if (natiga.ghalat) {
    return Response.json({ ghalat: natiga.ghalat }, { status: 400, headers: RAYA });
  }
  try {
    const ts = await hifzMenyu(env, natiga.asnaf);
    return Response.json({ tamam: true, ts }, { headers: RAYA });
  } catch (e) {
    return Response.json({ ghalat: String(e.message || e) }, { status: 500, headers: RAYA });
  }
}
