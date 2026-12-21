/* wersja 141 */
/* Podstrony usług: pasek menu przy przewijaniu – jak na stronie głównej i na blogu
   (przewinięcie w górę pokazuje menu, więc zawsze można wrócić na stronę główną). */
(function () {
  "use strict";
  // strzałki klawiatury ← → przełączają na sąsiednią specjalizację (poza polami tekstowymi)
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "")) || e.target.isContentEditable) return;
    const a = e.key === "ArrowLeft" ? document.querySelector(".usluga__strzalka--lewo")
            : e.key === "ArrowRight" ? document.querySelector(".usluga__strzalka--prawo") : null;
    if (a) location.href = a.href;
  });
  // strzałki boczne: dokładna szerokość nazwy, żeby belka rozwijała się do końca płynnie
  document.querySelectorAll(".usluga__strzalka-nazwa").forEach((n) => {
    const r = document.createRange(); r.selectNodeContents(n);
    n.style.setProperty("--szer", Math.ceil(r.getBoundingClientRect().width) + 16 + "px");   /* + odstęp od kółka */
  });
  // belka specjalizacji na telefonie: przewiń tak, żeby bieżąca była widoczna
  const pm = document.querySelector(".usluga__podmenu ul"), biez = pm && pm.querySelector("[aria-current]");
  if (pm && biez && pm.scrollWidth > pm.clientWidth) {
    pm.scrollLeft = Math.max(0, biez.parentElement.offsetLeft - (pm.clientWidth - biez.offsetWidth) / 2);
  }
  // przejścia między stronami: na podstronie bez animacji (bez błędów odrzuconych obietnic)
  window.addEventListener("pageswap", (e) => {
    if (!e.viewTransition) return;
    ["ready", "finished", "updateCallbackDone"].forEach((k) => { const o = e.viewTransition[k]; if (o && o.catch) o.catch(() => {}); });
    e.viewTransition.skipTransition();
  });
  window.addEventListener("pagereveal", (e) => {
    if (!e.viewTransition) return;
    ["ready", "finished", "updateCallbackDone"].forEach((k) => { const o = e.viewTransition[k]; if (o && o.catch) o.catch(() => {}); });
    e.viewTransition.skipTransition();
  });
  /* ---------- 1. Pasek menu ---------- */
  const naglowek = document.querySelector(".naglowek");
  let ostatnieY = window.scrollY, dolNaglowka = 0;
  function aktualizujPasek() {
    const y = window.scrollY;
    const pasek = naglowek.classList.contains("naglowek--pasek");
    if (!pasek) dolNaglowka = naglowek.offsetTop + naglowek.offsetHeight;
    if (!pasek && y > dolNaglowka + 40) {
      naglowek.classList.add("bez-przejscia", "naglowek--pasek", "naglowek--ukryty");
      void naglowek.offsetWidth;
      naglowek.classList.remove("bez-przejscia");
    } else if (pasek && y <= 2) {
      // jak na stronie kancelarii: na samej górze pasek odjeżdża (1 s, cień gaśnie przed końcem),
      // a w tej samej chwili wraca zwykły nagłówek – logotypy rosną z 60%, przyciski wychodzą z przezroczystości
      if (!naglowek.classList.contains("naglowek--ukryty")) {
        const kopia = naglowek.cloneNode(true);
        kopia.setAttribute("aria-hidden", "true");
        kopia.inert = true;
        kopia.style.viewTransitionName = "none";
        kopia.classList.remove("naglowek--wejscie");
        kopia.classList.add("naglowek--odjazd");
        document.body.appendChild(kopia);
        setTimeout(() => kopia.remove(), 1100);
      }
      naglowek.classList.add("bez-przejscia");
      naglowek.classList.remove("naglowek--pasek", "naglowek--ukryty", "naglowek--odjazd");
      void naglowek.offsetWidth;
      naglowek.classList.remove("bez-przejscia", "naglowek--wejscie");
      void naglowek.offsetWidth;
      naglowek.classList.add("naglowek--wejscie");
      setTimeout(() => naglowek.classList.remove("naglowek--wejscie"), 600);
    } else if (pasek) {
      if (y > ostatnieY + 3) naglowek.classList.add("naglowek--ukryty");
      else if (y < ostatnieY - 3 && performance.now() > bezPaskaDo) naglowek.classList.remove("naglowek--ukryty");
    }
    ostatnieY = y;
  }
  let bezPaskaDo = 0;   // przewijanie wywołane otwarciem/zamknięciem wpisu nie pokazuje paska menu
  let zaplanowane = false;
  window.addEventListener("scroll", () => {
    if (zaplanowane) return;
    zaplanowane = true;
    requestAnimationFrame(() => { aktualizujPasek(); zaplanowane = false; });
  }, { passive: true });

})();
