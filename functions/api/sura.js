/* ==========================================================================
   GET  /api/sura?id=…   الصورة نفسها (قراءة للكل، وكاش طويل لأن اللينك فيه v)
   POST /api/sura        رفع/حذف صورة (للمالك بس)
   ========================================================================== */

import { hifzSura, qraSura, imsahSura } from "../_lib/suwar.js";
import { idSahih } from "../_lib/tahqiq.js";
import { tahaqqaq } from "../_lib/jalsa.js";

export async function onRequestGet({ request, env }) {
  const id = idSahih(new URL(request.url).searchParams.get("id"));
  if (!id) return new Response("مفيش صورة", { status: 400 });
  const sura = await qraSura(env, id);
  if (!sura) return new Response("مفيش صورة", { status: 404 });
  return new Response(sura.bytes, {
    headers: {
      "content-type": sura.naw3,
      // اللينك فيه v بيتغير مع كل رفع، فالكاش الطويل آمن
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}

export async function onRequestPost({ request, env }) {
  const raya = { "cache-control": "no-store" };
  if (!(await tahaqqaq(request, env))) {
    return Response.json({ ghalat: "الجلسة خلصت، سجّل دخول تاني" }, { status: 401, headers: raya });
  }
  let kham;
  try {
    kham = await request.json();
  } catch {
    return Response.json({ ghalat: "مفيش بيانات في الطلب" }, { status: 400, headers: raya });
  }
  const id = idSahih(kham?.id);
  if (!id) return Response.json({ ghalat: "الصنف مش معروف" }, { status: 400, headers: raya });
  try {
    if (kham.hadhf) {
      await imsahSura(env, id);
      return Response.json({ tamam: true, url: "" }, { headers: raya });
    }
    const url = await hifzSura(env, id, kham.dataUrl);
    return Response.json({ tamam: true, url }, { headers: raya });
  } catch (e) {
    return Response.json({ ghalat: String(e.message || e) }, { status: 400, headers: raya });
  }
}
