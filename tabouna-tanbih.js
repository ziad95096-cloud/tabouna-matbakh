/* ==========================================================================
   نافذة التنبيه
   القرار: الصفحة دي نموذج، فمفيش زرار بيوهم إن وراه مطعم شغال. أي فعل
   (اطلب / احجز / اتصل) بيفتح النافذة دي وبس. مفيش رقم حقيقي ولا رسالة بتتبعت
   لحساب حد، ولا حتى لزياد.
   ========================================================================== */

let sitar, onwan, nass, alam, akharElMarkaz;

export function bniTanbih() {
  sitar = document.querySelector("[data-tanbih-sitar]");
  if (!sitar) return;
  onwan = sitar.querySelector("[data-tanbih-onwan]");
  nass = sitar.querySelector("[data-tanbih-nass]");
  alam = sitar.querySelector("[data-tanbih-alam]");
  akharElMarkaz = document.activeElement;

  sitar.querySelector("[data-tanbih-ghalaq]").addEventListener("click", ghlaqTanbih);
  sitar.addEventListener("click", (e) => { if (e.target === sitar) ghlaqTanbih(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sitar.classList.contains("fath")) ghlaqTanbih();
  });
}

export function iftahTanbih(opts = {}) {
  if (!sitar) bniTanbih();
  if (!sitar) return;
  onwan.textContent = opts.onwan ?? "ده نموذج تجريبي";
  nass.textContent = opts.nass ?? "";
  alam.textContent = opts.alam ?? "!";
  sitar.hidden = false;
  sitar.classList.add("fath");
  sitar.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  sitar.querySelector("[data-tanbih-ghalaq]").focus();
}

export function ghlaqTanbih() {
  sitar.classList.remove("fath");
  sitar.setAttribute("aria-hidden", "true");
  sitar.hidden = true;
  document.body.style.overflow = "";
  if (akharElMarkaz) akharElMarkaz.focus();
}

/* نصوص جاهزة لكل زرار، عشان مفيش مكان يفتح نافذة فاضية */
export const NUSUS = {
  talab: {
    onwan: "السلة دي عرض بس",
    nass: "الصفحة دي نموذج تجريبي، فمفيش طلب حقيقي بيتبعت ولا رقم بيتواصل معاه. السلة شغالة عشان تشوف التجربة كاملة.",
    alam: "!"
  },
  hagz: {
    onwan: "الحجز هنا للعرض",
    nass: "اخترت اليوم والوقت والعدد، لكن مفيش حجز حقيقي اتسجل ومفيش رسالة راحت لأي حد. دي خطوات الحجز زي ما هتكون في الموقع الحقيقي.",
    alam: "!"
  },
  tawasul: {
    onwan: "مفيش رقم حقيقي",
    nass: "ده نموذج تجريبي، فالزرار ده مش بيوصّل لحد. في النسخة الحقيقية بيبقى فيه واتساب المطعم أو رقمه.",
    alam: "!"
  }
};
