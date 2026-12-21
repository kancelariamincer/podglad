/* wersja 166 */
/* Strony bez start.js (polityka prywatności): wejście ze strony usługi – treść wjeżdża od dołu
   (jak na stronie głównej i blogu); pozostałe przejścia bez zmian. */
"use strict";
(function () {
  var uslugaRe = /^\/(en\/)?(mediacje-i-ugody|prawo-spadkowe|odszkodowania|obsluga-przedsiebiorcow|prawo-karne|prawo-rodzinne|prawo-pracy|prawo-rzeczowe|odzyskiwanie-dlugow|mediation|inheritance-law|personal-injury|business-law|criminal-law|family-law|employment-law|property-law|debt-recovery)\/?$/;
  window.addEventListener("pagereveal", function (e) {
    if (!e.viewTransition) return;
    ["ready", "finished", "updateCallbackDone"].forEach(function (k) { var o = e.viewTransition[k]; if (o && o.catch) o.catch(function () {}); });
    var od = "";
    try { od = navigation.activation && navigation.activation.from ? new URL(navigation.activation.from.url).pathname : ""; } catch (x) {}
    if (!od) { try { var rf = document.referrer ? new URL(document.referrer) : null; if (rf && rf.origin === location.origin) od = rf.pathname; } catch (x) {} }
    if (uslugaRe.test(od)) e.viewTransition.types.add("z-uslugi");
  });
})();
