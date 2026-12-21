/* Włącza animacje wejścia (jeśli użytkownik nie wyłączył animacji w systemie).
   Bez animacji tylko wtedy, gdy ktoś przechodzi na drugą wersję językową tej samej strony
   (zapasowa ścieżka przełącznika PL / ENG). Bez JavaScriptu cała treść jest od razu widoczna. */
(function () {
  var malyRuch = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var zmianaJezyka = false;
  try {
    var r = document.referrer ? new URL(document.referrer) : null;
    var bezJezyka = function (p) { return p.replace(/^\/en\//, "/").replace(/index\.html$/, ""); };
    zmianaJezyka = !!r && r.origin === location.origin && r.pathname !== location.pathname &&
      bezJezyka(r.pathname) === bezJezyka(location.pathname);
  } catch (e) {}
  // przejście z bloga na stronę kancelarii: strona wjeżdża z prawej gotowa (bez animacji wejścia)
  var zBloga = false;
  try { var rr = document.referrer ? new URL(document.referrer) : null;
        zBloga = !!rr && rr.origin === location.origin && (/\/blog\//.test(rr.pathname) !== /\/blog\//.test(location.pathname))
                 && !/polityka|privacy/.test(rr.pathname); } catch (e) {}
  // każda strona (kancelaria, blog) animuje wejście tylko przy pierwszym wczytaniu w danej sesji
  var klucz = "widziano:" + location.pathname.replace(/[^/]*\.html$/, "").replace(/^\/en\//, "/");
  var widziana = false;
  try { widziana = sessionStorage.getItem(klucz) === "1"; sessionStorage.setItem(klucz, "1"); } catch (e) {}
  // przejście ze strony usługi (treść wjeżdża od dołu, gotowa – bez animacji wejścia)
  var uslugaRe = /^\/(en\/)?(mediacje-i-ugody|prawo-spadkowe|odszkodowania|obsluga-przedsiebiorcow|prawo-karne|prawo-rodzinne|prawo-pracy|prawo-rzeczowe|odzyskiwanie-dlugow|mediation|inheritance-law|personal-injury|business-law|criminal-law|family-law|employment-law|property-law|debt-recovery)\/?$/;
  var zUslugi = false;
  try { var od0 = (window.navigation && navigation.activation && navigation.activation.from) ? navigation.activation.from.url : document.referrer;
        var u0 = od0 ? new URL(od0) : null; zUslugi = !!u0 && u0.origin === location.origin && uslugaRe.test(u0.pathname); } catch (e) {}
  if (!malyRuch && !zmianaJezyka && !zBloga && !zUslugi && !widziana) document.documentElement.classList.add("anim");
  // telefon: po przejściu z bloga animujemy przyciski menu
  // telefon: przyciski menu wchodzą przy każdym wczytaniu strony kancelarii i bloga (także gdy reszta strony już się nie animuje)
  if (!malyRuch && !zmianaJezyka && window.matchMedia("(max-width: 1099px)").matches && !document.documentElement.classList.contains("anim"))
    document.documentElement.classList.add("anim-menu");

  // przejścia między stronami (View Transitions): tylko blog → kancelaria = przesunięcie w lewo
  // szerokość paska przewijania – zdjęcia stron w przejściu są o nią węższe, bez tej poprawki
  // między wyjeżdżającą a wjeżdżającą stroną widać wąski pasek tła
  var ustawPasek = function () {
    try { document.documentElement.style.setProperty("--sb", Math.max(0, window.innerWidth - document.documentElement.clientWidth) + "px"); } catch (x) {}
  };
  document.addEventListener("DOMContentLoaded", ustawPasek);
  window.addEventListener("pagereveal", function (e) {
    ustawPasek();
    if (!e.viewTransition) return;
    ["ready", "finished", "updateCallbackDone"].forEach(function (k) { var o = e.viewTransition[k]; if (o && o.catch) o.catch(function () {}); });
    var od = "";
    try { od = navigation.activation && navigation.activation.from ? new URL(navigation.activation.from.url).pathname : ""; } catch (x) {}
    if (!od) { try { var rf = document.referrer ? new URL(document.referrer) : null; if (rf && rf.origin === location.origin) od = rf.pathname; } catch (x) {} }
    var naBlogu = /\/blog\//.test(location.pathname), zBlogu = /\/blog\//.test(od);
    if (uslugaRe.test(od)) {
      // strona usługi → kancelaria / blog: treść wjeżdża od dołu pod pasek menu; pasek stoi w miejscu
      // (nowa strona startuje z nagłówkiem w postaci paska, a po przejściu sama decyduje o jego postaci)
      e.viewTransition.types.add("z-uslugi");
      var h = document.querySelector(".naglowek"), html = document.documentElement;
      if (h) {
        h.classList.add("bez-przejscia", "naglowek--pasek");
        void h.offsetWidth;
        h.classList.remove("bez-przejscia");
        html.classList.add("vt-z-uslugi");
        var koniec = function () { html.classList.remove("vt-z-uslugi"); window.dispatchEvent(new Event("scroll")); };
        e.viewTransition.finished.then(koniec, koniec);
      }
    }
    else if (zBlogu && !naBlogu) e.viewTransition.types.add("z-bloga");          // blog → kancelaria: w lewo
    else if (od && !zBlogu && naBlogu) e.viewTransition.types.add("do-bloga"); // kancelaria → blog: w prawo
    else e.viewTransition.skipTransition();
  });
})();
