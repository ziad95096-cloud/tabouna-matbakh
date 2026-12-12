/* ==========================================================================
   ساعات العمل — مصدر واحد للحقيقة
   القرار: الجدول الظاهر، وحالة "مفتوح دلوقتي"، ومواعيد الحجز، وJSON-LD
   كلهم بيقروا من SA3AT اللي تحت. عشان كده مستحيل يتعارضوا مع بعض.
   اللي بيفتح بعد نص الليل مكتوب بساعة أصغر من ساعة الفتح (02:00 < 12:00)
   والكود بيتعامل مع الحالة دي صريح.
   ========================================================================== */

export const SA3AT = {
  tz: "Africa/Cairo",
  week: [
    { i: 0, ar: "الأحد",    schema: "Sunday",    open: "12:00", close: "02:00" },
    { i: 1, ar: "الاثنين",  schema: "Monday",    open: "12:00", close: "02:00" },
    { i: 2, ar: "الثلاثاء", schema: "Tuesday",   open: "12:00", close: "02:00" },
    { i: 3, ar: "الأربعاء", schema: "Wednesday", open: "12:00", close: "02:00" },
    { i: 4, ar: "الخميس",   schema: "Thursday",  open: "12:00", close: "03:00" },
    { i: 5, ar: "الجمعة",   schema: "Friday",    open: "13:00", close: "03:00" },
    { i: 6, ar: "السبت",    schema: "Saturday",  open: "12:00", close: "02:00" }
  ]
};

const AYYAM_ING = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function da2ay2a(hm) {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
}

/* 14:30 → "2:30 م" — الأرقام لاتينية زي الأسعار، والحرف عربي */
export function sa3aNas(hm) {
  const [h0, m] = hm.split(":").map(Number);
  const nus = h0 >= 12 ? "م" : "ص";
  const h = h0 % 12 === 0 ? 12 : h0 % 12;
  return `${h}:${String(m).padStart(2, "0")} ${nus}`;
}

/* الوقت الحالي في القاهرة، من غير ما نعتمد على ساعة الجهاز */
export function delwa2ti() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SA3AT.tz, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const yom = AYYAM_ING.indexOf(get("weekday"));
  const da2ay2aNow = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  return { yom: yom === -1 ? 0 : yom, da2ay2a: da2ay2aNow };
}

export function hagzhaByom(i) {
  return SA3AT.week.find((d) => d.i === i) || SA3AT.week[0];
}

/* هل المطعم فاتح دلوقتي؟ بنشوف نافذة النهاردة، وكمان نافذة امبارح لو كانت
   بتعدي نص الليل (يعني الساعة ١ صباح الثلاثاء لسه ضمن نافذة الاثنين). */
export function hala2() {
  const { yom, da2ay2a: now } = delwa2ti();
  const nhar = hagzhaByom(yom);
  const embareh = hagzhaByom((yom + 6) % 7);
  const o = da2ay2a(nhar.open), c = da2ay2a(nhar.close);
  const oe = da2ay2a(embareh.open), ce = da2ay2a(embareh.close);

  let fateh = false, elha7ad = nhar;
  if (c > o) {
    fateh = now >= o && now < c;
  } else {
    // نافذة بتعدي نص الليل: من o لحد 24، أو من 0 لحد c (بس دي بتاعة امبارح)
    fateh = now >= o || now < c;
    if (now < ce && ce < oe) elha7ad = embareh;
  }
  return {
    fateh,
    elha7ad,
    nas: fateh
      ? `مفتوح دلوقتي لحد ${sa3aNas(elha7ad.close)}`
      : `مقفول دلوقتي — بنفتح ${sa3aNas(nhar.open)}`
  };
}

/* مواعيد الحجز كل نص ساعة. لو اليوم هو النهاردة، بنشيل المواعيد اللي عدّت
   (بنحجز بعد ٤٥ دقيقة على الأقل). */
export function mawa3idHagz(i, { bu3d = 45 } = {}) {
  const yom = hagzhaByom(i);
  const o = da2ay2a(yom.open);
  let c = da2ay2a(yom.close);
  if (c <= o) c += 24 * 60;
  const now = delwa2ti();
  const bedaya = now.yom === i ? now.da2ay2a + bu3d : -1;
  const mawa3id = [];
  for (let m = o; m < c - 30; m += 30) {
    if (m <= bedaya) continue;
    const hh = Math.floor((m % 1440) / 60);
    const mm = m % 60;
    mawa3id.push(`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`);
  }
  return mawa3id;
}

/* JSON-LD بيتولد من نفس SA3AT */
export function jsonLdSa3at() {
  return SA3AT.week.map((d) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: `https://schema.org/${d.schema}`,
    opens: d.open,
    closes: d.close
  }));
}
