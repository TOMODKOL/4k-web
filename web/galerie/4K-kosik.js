/* 4K - obsah kosiku pro Ecomail (30. 12. 2026): pripomenuti opusteneho kosiku.
   Nacita 4K-galerie.js. Nic nedela a nic neposila, dokud neplati OBOJI:
   1) navstevnik povolil marketingove cookies (kategorie AD v cookies_confirmed),
   2) prisel z naseho e-mailu (odkaz s parametrem ecmid), takze ho Ecomail zna.
   Posila se jen obsah kosiku pri zmene, ne prohlizene stranky. Po odvolani souhlasu se ulozene udaje smazou.
   Dokoncenou objednavku hlasi Ecomailu Otik z Pohody (D:\Pomocnik\ecomail-kosik.ps1). */
(function () {
  if (window.k4Kosik) return; window.k4Kosik = 1;
  var K_ID = 'k4ecmid', K_STAV = 'k4kosik', bezi = false, pracuje = false;
  function cti(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pis(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function souhlas() {
    var m = /(?:^|; )cookies_confirmed=([^;]*)/.exec(document.cookie);
    if (!m) return false;
    var c; try { c = decodeURIComponent(m[1]); } catch (e) { return false; }
    return (',' + c.split(';')[0] + ',').indexOf(',AD,') !== -1;
  }
  function kdo() {
    var m = /[?&]ecmid=([^&#]+)/.exec(location.search), v = null;
    if (m) { try { v = decodeURIComponent(m[1]); } catch (e) {} }
    if (v && v.indexOf('|') === -1) pis(K_ID, v);
    return cti(K_ID);
  }
  function start(id) {
    if (bezi) return; bezi = true;
    if (!window.ecotrack) {
      window.GlobalSnowplowNamespace = window.GlobalSnowplowNamespace || [];
      window.GlobalSnowplowNamespace.push('ecotrack');
      var f = window.ecotrack = function () { (f.q = f.q || []).push(arguments); };
      f.q = [];
      var s = document.createElement('script'); s.async = true;
      s.src = 'https://d70shl7vidtft.cloudfront.net/ecmtr-2.4.2.js';
      document.head.appendChild(s);
      window.ecotrack('newTracker', 'cf', 'd2dpiwfhf3tz0r.cloudfront.net', { appId: '4kluciodkol' });
    }
    window.ecotrack('setUserId', id);
  }
  function podpis() {
    var b = document.querySelector('.SimpleBasketView'); if (!b) return null;
    var n = b.querySelector('.totalItemsParts .value'), c = b.querySelector('.priceParts .value');
    if (!n) return null;
    var p = parseInt(n.textContent.replace(/\D/g, ''), 10) || 0;
    return p ? p + '|' + (c ? c.textContent.replace(/\D/g, '') : '') : '0';
  }
  function zbozi(html) {
    var m = /"basketProducts":(\[[\s\S]*?\])\}\);/.exec(html); if (!m) return null;
    var data; try { data = JSON.parse(m[1]); } catch (e) { return null; }
    var d = new DOMParser().parseFromString(html, 'text/html');
    return data.slice(0, 10).map(function (x) {
      var a = d.querySelector('a.image[href$="-p' + x.product_id + '/"], a.image[href*="-p' + x.product_id + '/"], a.image[href*="vid=' + x.product_id + '"]');
      if (!a) { /* varianta (velikost) ma v odkazu ID masteru - najit radek podle nazvu */
        var n = d.querySelectorAll('a.name');
        for (var k = 0; k < n.length && !a; k++) if (n[k].textContent.trim() === x.product_name && n[k].closest('dc-root')) a = n[k].closest('dc-root').querySelector('a.image');
      }
      var i = a && a.querySelector('img'), src = i && (i.getAttribute('src') || i.getAttribute('data-src')) || '';
      return { productId: String(x.product_id), name: x.product_name, price: x.product_price_vat,
        url: a ? new URL(a.getAttribute('href'), location.origin).href : location.origin + '/objednat-krok1/',
        img_url: src.replace(/(\/images\/\d+\/[0-9a-f]+\/)\d+(\/)/, '$1100$2').replace(/\?.*$/, ''), description: x.product_brand || '' };
    });
  }
  function posli(p, stav) {
    window.ecotrack('trackUnstructEvent', { schema: '', data: { action: 'Basket', products: p } });
    pis(K_STAV, stav);
  }
  function kontrola() {
    if (!souhlas()) { if (cti(K_ID) || cti(K_STAV)) { pis(K_ID, null); pis(K_STAV, null); } return; }
    var id = kdo(); if (!id) return;
    var p = podpis(), minule = cti(K_STAV);
    if (p === null || p === minule || (p === '0' && !minule) || pracuje) return;
    start(id);
    if (p === '0') { posli([], '0'); return; }
    pracuje = true;
    fetch('/objednat-krok1/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var z = zbozi(h); if (z && z.length) posli(z, p); pracuje = false;
    })['catch'](function () { pracuje = false; });
  }
  kontrola();
  setInterval(kontrola, 2000);
})();
