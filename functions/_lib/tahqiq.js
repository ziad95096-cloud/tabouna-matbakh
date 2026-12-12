/* ==========================================================================
   تنضيف البيانات الجاية من الداشبورد
   القرار: السيرفر مش بيثق في المتصفح. أي حاجة بتيجي من بره بتتقص وتتحول
   لنوعها الصح قبل ما تتخزن، والأصناف اللي مفيهاش اسم أو سعر بتتشال بدل ما
   تكسر الرسم في صفحة العرض.
   ========================================================================== */

const AQSHA_ASNAF = 400;
const AQSHA_TAFSIL = 80;

/* الصورة: يا لينك جوه الموقع بتاعنا، يا لينك https من بره. أي حاجة تانية بتتشال */
export function suraSahiha(z) {
  const n = String(z ?? "").trim().slice(0, 300);
  if (/^\/api\/sura\?id=[a-z0-9-]{1,40}(&v=\d+)?$/.test(n)) return n;
  if (/^https:\/\/[^\s"'<>]+$/.test(n)) return n;
  return "";
}

const nass = (z, had = 80) => String(z ?? "").replace(/\s+/g, " ").trim().slice(0, had);
export const idSahih = (z) => /^[a-z0-9-]{1,40}$/.test(String(z ?? "")) ? String(z) : "";

export function se3rSahih(z) {
  const raqam = Number(z);
  if (!Number.isFinite(raqam) || raqam < 0 || raqam > 100000) return null;
  return Math.round(raqam);
}

export function nazifMenyu(kham) {
  if (!kham || !Array.isArray(kham.asnaf)) return { ghalat: "البيانات مش على شكل منيو" };
  const asnaf = [];
  let adad = 0;

  for (const qism of kham.asnaf) {
    const ismQism = nass(qism?.ism, 40);
    if (!ismQism) continue;
    const idQism = idSahih(qism.id) || `qism-${asnaf.length + 1}`;
    const tafsil = [];
    for (const sinf of qism.asnaf || []) {
      if (adad >= AQSHA_ASNAF) break;
      const ism = nass(sinf?.ism, AQSHA_TAFSIL);
      const se3r = se3rSahih(sinf?.se3r);
      if (!ism || se3r === null) continue;
      tafsil.push({
        id: idSahih(sinf.id) || `sinf-${adad + 1}`,
        ism,
        wasf: nass(sinf.wasf, 140),
        se3r,
        ...(nass(sinf.wsm, 24) ? { wsm: nass(sinf.wsm, 24) } : {}),
        ...(suraSahiha(sinf.sura) ? { sura: suraSahiha(sinf.sura) } : {}),
      });
      adad += 1;
    }
    asnaf.push({
      id: idQism,
      ism: ismQism,
      en: nass(qism.en, 40),
      wasf: nass(qism.wasf, 160),
      asnaf: tafsil,
    });
  }

  if (!asnaf.length) return { ghalat: "المنيو فاضي، لازم قسم واحد على الأقل" };
  return { asnaf };
}
