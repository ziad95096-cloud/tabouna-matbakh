/* ==========================================================================
   GET  /api/menu   قراءة للكل
   POST /api/menu   كتابة للمالك بس
   ========================================================================== */

import { qraMenyu, hifzMenyu } from "../_lib/khazna.js";
import { nazifMenyu } from "../_lib/tahqiq.js";
import { imsahSuwarZayda } from "../_lib/suwar.js";
import { tahaqqaq } from "../_lib/jalsa.js";

/* القراءة العادية بتتخزن على حافة Cloudflare دقيقة، فزيارة كتير للموقع
   مش بتعمل زيارة لكل واحد على KV. ?live=1 بيعدي الكاش عشان اللوحة والمعاينة
   يشوفوا التعديل في ٣ ثواني. */
const RAYA = { "cache-control": "no-store" };
const RAYA_KASH = {
  "cache-control": "public, max-age=0, s-maxage=60, stale-while-revalidate=600",
};

export async function onRequestGet({ request, env }) {
  const hayy = new URL(request.url).searchParams.has("live");
  const bayan = await qraMenyu(env);
  return Response.json(bayan, { headers: hayy ? RAYA : RAYA_KASH });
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
    // صور الأصناف اللي اتشالت (أو اللي صورتها اتشالت) مش لازم تفضل في KV
    await imsahSuwarZayda(env, natiga.asnaf);
    return Response.json({ tamam: true, ts }, { headers: RAYA });
  } catch (e) {
    return Response.json({ ghalat: String(e.message || e) }, { status: 500, headers: RAYA });
  }
}
