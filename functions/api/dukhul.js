/* ==========================================================================
   POST /api/dukhul — دخول المالك بكلمة سر واحدة
   القرار: المقارنة على السيرفر بس، والكلمة نفسها مش موجودة في الكود.
   ========================================================================== */

import { bniJalsa, kokiJalsa } from "../_lib/jalsa.js";

export async function onRequestPost({ request, env }) {
  const raya = { "cache-control": "no-store" };
  if (!env.OWNER_PASS) {
    return Response.json({ ghalat: "كلمة السر مش متظبطة على السيرفر" }, { status: 500, headers: raya });
  }
  let sirr = "";
  try {
    ({ sirr } = await request.json());
  } catch {
    return Response.json({ ghalat: "مفيش بيانات في الطلب" }, { status: 400, headers: raya });
  }
  if (String(sirr ?? "") !== String(env.OWNER_PASS)) {
    // تأخير بسيط: بيخلي التخمين بالشبكة أبطأ من غير ما يضايق حد
    await new Promise((z) => setTimeout(z, 600));
    return Response.json({ ghalat: "كلمة السر غلط" }, { status: 401, headers: raya });
  }
  const jalsa = await bniJalsa(env);
  return Response.json({ tamam: true }, { headers: { ...raya, "set-cookie": kokiJalsa(jalsa) } });
}
