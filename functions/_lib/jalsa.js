/* ==========================================================================
   جلسة المالك
   القرار: من غير قاعدة مستخدمين. كوكي واحد موقّع بـ HMAC-SHA256 بمفتاح
   SITE_SECRET، وجواه تاريخ الانتهاء بس. التوقيع هو اللي بيمنع أي حد يزوّر
   الكوكي، والكوكي HttpOnly عشان الجافاسكريبت في الصفحة م توصلهوش.
   ========================================================================== */

const KOKI = "tabouna_jalsa";
const MUDDA = 12 * 60 * 60;

function b64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function miftah(env) {
  const sirr = env.SITE_SECRET || "sirr-mo2aqat-lil-tajriba-b7";
  return crypto.subtle.importKey(
    "raw", new TextEncoder().encode(sirr), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
}

async function waqqe3(env, nass) {
  const tawqi3 = await crypto.subtle.sign("HMAC", await miftah(env), new TextEncoder().encode(nass));
  return b64(tawqi3);
}

export async function bniJalsa(env) {
  const nihaya = Math.floor(Date.now() / 1000) + MUDDA;
  const nass = `malik.${nihaya}`;
  return `${nass}.${await waqqe3(env, nass)}`;
}

/* بترجّع true بس لو الكوكي موجود وتوقيعه صح ولسه مخلصش */
export async function tahaqqaq(request, env) {
  const koki = request.headers.get("cookie") || "";
  const laqta = koki.split(/;\s*/).find((z) => z.startsWith(KOKI + "="));
  if (!laqta) return false;
  const qima = laqta.slice(KOKI.length + 1);
  const [man, nihaya, tawqi3] = qima.split(".");
  if (man !== "malik" || !nihaya || !tawqi3) return false;
  if (Number(nihaya) < Math.floor(Date.now() / 1000)) return false;
  const sahih = await waqqe3(env, `${man}.${nihaya}`);
  return sahih === tawqi3;
}

export function kokiJalsa(qima) {
  return `${KOKI}=${qima}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MUDDA}`;
}

export function kokiKhurug() {
  return `${KOKI}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
