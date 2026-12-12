/* ==========================================================================
   تشغيل الإنترو
   القرار: الإنترو نفسه كله CSS عشان يشتغل حتى لو الجافاسكريبت اتأخر.
   الملف ده مسؤول عن حاجتين بس: إن المستخدم يقدر يتخطاه، وإن العنصر يتشال
   من الصفحة بعد ما يخلص عشان مايقفش قدام أي حاجة.
   ========================================================================== */

export function bniIntro() {
  const intro = document.querySelector("[data-intro]");
  if (!intro) return;

  const qalilHaraka = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (qalilHaraka) {
    intro.remove();
    return;
  }

  const tarri = () => {
    if (!intro.isConnected) return;
    intro.classList.add("tarri");
    // بنشيله بعد ما الاختفاء يخلص، وبنسيب الصفحة تكمل عادي
    setTimeout(() => intro.remove(), 320);
  };

  // أي تفاعل = تخطي فوري
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((hadath) =>
    window.addEventListener(hadath, tarri, { once: true, passive: true })
  );
  intro.addEventListener("click", tarri);

  // ولو المستخدم ساب الصفحة زي ما هي، بيتشال لوحده بعد آخر لقطة
  setTimeout(() => {
    if (intro.isConnected) intro.remove();
  }, 1700);

  return { tarri };
}

/* حركة الأطباق مع الماوس: بسيطة، بتتحسب مرة في الفريم */
export function harakatSuwar() {
  const makan = document.querySelector(".hero-suwar");
  if (!makan) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;

  let talab = 0;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (talab) return;
      talab = requestAnimationFrame(() => {
        talab = 0;
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        makan.style.setProperty("--px", x.toFixed(3));
        makan.style.setProperty("--py", y.toFixed(3));
      });
    },
    { passive: true }
  );
}
