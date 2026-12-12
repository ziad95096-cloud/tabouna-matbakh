/* ==========================================================================
   صور الأصناف
   القرار: الصورة بتتخزن في KV بمفتاح لوحدها (sura:<id>) مش جوه المنيو، عشان
   المنيو يفضل خفيف ويتقرا كل ٣ ثواني من غير ما نسحب ميجابايتات. الصورة نفسها
   بتتصغّر في المتصفح قبل الرفع (٨٠٠px و~٢٠٠KB)، فـKV كفاية ومش محتاجين R2.
   ========================================================================== */

const AQSHA_SURA = 400 * 1024; // ٤٠٠KB سقف أمان بعد فك التشفير

export const miftahSura = (id) => `sura:${id}`;

export async function hifzSura(env, id, dataUrl) {
  if (!env.MENU) throw new Error("مفيش مخزن مربوط بالمشروع (MENU)");
  const matab = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
  if (!matab) throw new Error("الصورة مش بصيغة مدعومة (JPEG أو PNG أو WebP)");
  const [, naw3, base64] = matab;
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  if (!bytes.length) throw new Error("الصورة فاضية");
  if (bytes.length > AQSHA_SURA) throw new Error("الصورة كبيرة، جرّب صورة أصغر");
  await env.MENU.put(miftahSura(id), bytes, { metadata: { naw3 } });
  return `/api/sura?id=${encodeURIComponent(id)}&v=${Date.now()}`;
}

export async function qraSura(env, id) {
  if (!env.MENU) return null;
  const { value, metadata } = await env.MENU.getWithMetadata(miftahSura(id), { type: "arrayBuffer" });
  if (!value) return null;
  return { bytes: value, naw3: metadata?.naw3 || "image/jpeg" };
}

export async function imsahSura(env, id) {
  if (!env.MENU) return;
  await env.MENU.delete(miftahSura(id));
}

/* بيمسح كل صورة مبقاش ليها صنف بيشاور عليها: صنف اتشال، أو صورته اتشالت */
export async function imsahSuwarZayda(env, asnaf) {
  if (!env.MENU) return;
  const mehtaga = new Set();
  for (const qism of asnaf) {
    for (const sinf of qism.asnaf || []) {
      if (sinf.sura && sinf.sura.includes(`id=${sinf.id}`)) mehtaga.add(miftahSura(sinf.id));
    }
  }
  let cursor;
  do {
    const safha = await env.MENU.list({ prefix: "sura:", cursor });
    const zayda = safha.keys.filter((k) => !mehtaga.has(k.name)).map((k) => k.name);
    await Promise.all(zayda.map((n) => env.MENU.delete(n)));
    cursor = safha.list_complete ? undefined : safha.cursor;
  } while (cursor);
}

/* زرار «رجّع البيانات الأصلية» بيمسح كل الصور، لأن البذرة مفيهاش صور */
export async function imsahKulSuwar(env) {
  if (!env.MENU) return;
  let cursor;
  do {
    const safha = await env.MENU.list({ prefix: "sura:", cursor });
    await Promise.all(safha.keys.map((k) => env.MENU.delete(k.name)));
    cursor = safha.list_complete ? undefined : safha.cursor;
  } while (cursor);
}
