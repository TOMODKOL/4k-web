/* 4K - harmonizovane oznameni o zakonne zaruce (zakon c. 271/2026 Sb., od 1. 1. 2027)
   Odkaz "Zakonna zaruka" otevre oficialni barevne oznameni EU (zakonna-zaruka.png - neupravovat, vzor stanovi narizeni (EU) 2025/1960).
   Kde je: vypis v radku "Nachazite se", detail zbozi vedle "Potrebuji poradit" (nacita 4K-galerie.js) a kosik pod platbou (nacita Uzivatelsky obsah -> Objednavka -> Krok 1).
   Nemazat bez nahrady. */
(function () {
  if (window.k4Zaruka) return; window.k4Zaruka = 1;
  var ja = document.currentScript && document.currentScript.src || '';
  var m = /4k-web@([^/]+)\//.exec(ja), verze = m ? m[1] : 'main';
  var OBR = 'https://cdn.jsdelivr.net/gh/TOMODKOL/4k-web@' + verze + '/web/galerie/zakonna-zaruka.png';
  var EU = 'https://europa.eu/youreurope/z%C3%A1ruky_cs';
  var okno = null, zpet = null;

  var st = document.createElement('style');
  st.textContent =
    'button.k4-zar{appearance:none;-webkit-appearance:none;background:none;border:0;margin:0;padding:0;font:inherit;font-size:15px;line-height:1.3;color:inherit;text-decoration:underline;text-underline-offset:2px;cursor:pointer;white-space:nowrap}' +
    '#BreadcrumbNavigation:has(.k4-zar){position:relative;padding-right:128px;box-sizing:border-box}#BreadcrumbNavigation button.k4-zar{position:absolute;right:0;top:0;line-height:17px}' +
    '#PDMaster button.k4-zar{position:relative;z-index:1;grid-column:2 / -1;grid-row:10;margin:10px 0 0;font-size:13px;line-height:1.4;color:#6a6a66;justify-self:start;align-self:start}' +
    '@media (max-width:899px){#PDMaster button.k4-zar{grid-column:1 / -1;grid-row:10;margin:20px 0 0;justify-self:end}}' +
    '.k4-zar-kos{clear:both;grid-column:1/-1;padding:14px 16px 18px}' +
    '.k4-zar-okno{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;overflow:auto;background:rgba(11,11,11,.8);padding:56px 12px 24px;box-sizing:border-box;text-align:center}' +
    '.k4-zar-okno img{display:block;width:100%;max-width:760px;height:auto;margin:0 auto;background:#fff}' +
    '.k4-zar-okno a{display:inline-block;margin:14px 0 0;color:#fff;font-size:15px;text-decoration:underline}' +
    '.k4-zar-okno .k4-zar-x{position:fixed;top:8px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:#ffc524;color:#0b0b0b;font:400 30px/44px Arial,sans-serif;padding:0;cursor:pointer}';
  document.head.appendChild(st);

  function zavri() {
    if (!okno) return;
    okno.parentNode.removeChild(okno); okno = null;
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', esc);
    if (zpet) zpet.focus();
  }
  function esc(e) { if (e.key === 'Escape') zavri(); }
  function otevri(e) {
    e.preventDefault(); zpet = e.currentTarget;
    if (okno) return;
    okno = document.createElement('div'); okno.className = 'k4-zar-okno';
    okno.setAttribute('role', 'dialog'); okno.setAttribute('aria-modal', 'true'); okno.setAttribute('aria-label', 'Zákonná záruka');
    var x = document.createElement('button'); x.type = 'button'; x.className = 'k4-zar-x'; x.textContent = '\u00d7'; x.setAttribute('aria-label', 'Zavřít');
    var i = document.createElement('img');
    i.alt = 'Zákonná záruka: ochrana poskytovaná minimálně dvouletou zákonnou zárukou na zboží prodávané v Evropské unii.';
    i.src = OBR;
    var a = document.createElement('a'); a.href = EU; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Další informace: europa.eu/youreurope/záruky_cs';
    okno.appendChild(x); okno.appendChild(i); okno.appendChild(a);
    x.addEventListener('click', zavri);
    okno.addEventListener('click', function (ev) { if (ev.target === okno) zavri(); });
    document.body.appendChild(okno);
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', esc);
    x.focus();
  }
  function tlacitko(text) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'k4-zar'; b.textContent = text;
    b.addEventListener('click', otevri); return b;
  }
  function vloz() {
    var n = document.getElementById('BreadcrumbNavigation');
    if (n && !n.querySelector('.k4-zar') && document.getElementById('ProductsMaster')) n.appendChild(tlacitko('Zákonná záruka'));
    /* detail zbozi: radek "Potrebuji poradit / Hlidaci pes" pod dostupnosti (mrizka #PDMaster, viz 4K-novy-detail-produktu.css) */
    var q = document.querySelector('#PDMaster .PDActionPanel .askQuestion');
    if (q && !document.querySelector('#PDMaster .k4-zar')) q.parentNode.insertBefore(tlacitko('Zákonná záruka'), q.nextSibling);
    if (/objednat-krok1/.test(location.pathname) && !document.querySelector('.k4-zar-kos')) {
      var r = document.querySelectorAll('input[type=radio][aria-label^="Způsob platby"]');
      var p = K1(r);
      if (p) { var d = document.createElement('div'); d.className = 'k4-zar-kos'; d.appendChild(tlacitko('Na zboží platí zákonná záruka')); p.appendChild(d); }
    }
  }
  /* sloupec "Zpusob platby" v kosiku = nejblizsi predek, ktery obsahuje vsechny platby */
  function K1(r) {
    if (!r.length) return null;
    var p = r[0].parentNode;
    while (p && !p.contains(r[r.length - 1])) p = p.parentNode;
    while (p && p.parentNode && !/Způsob platby/.test(p.textContent)) p = p.parentNode;
    return p === document.body ? null : p;
  }
  function start() {
    vloz(); var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(vloz, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
