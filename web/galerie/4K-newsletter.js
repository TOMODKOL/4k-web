/* 4K - registrace: souhlas s novinkami nesmi byt predem zaskrtnuty. Nacita 4K-galerie.js jen na /registrace/. V kosiku stejny kod v Objednavka -> Krok 2. */
/* Policko "Mam zajem o zasilani novinek a akci" BSSHOP vykresli zaskrtnute. Skript ho jednou odskrtne;
   jakmile s nim zakaznik sam neco udela, jeho volba se drzi (i po navratu z kroku 3 a po prekresleni). */
(function () {
  var K = 'k4newsletter', S = 'input.subscribeToNewsletter';
  function cti() { try { return sessionStorage.getItem(K); } catch (e) { return null; } }
  function srovnej() {
    var chce = cti() === '1', p = document.querySelectorAll(S);
    for (var i = 0; i < p.length; i++) if (!p[i].k4) {
      p[i].k4 = 1;
      if (p[i].checked !== chce) p[i].click();
      p[i].addEventListener('change', function (e) { try { sessionStorage.setItem(K, e.target.checked ? '1' : '0'); } catch (x) {} });
    }
  }
  srovnej();
  document.addEventListener('DOMContentLoaded', srovnej);
  new MutationObserver(srovnej).observe(document.documentElement, { childList: true, subtree: true });
})();
