/* Eğitimler zemini: dolaşan ışık çizgileri, zerreler ve hologram kareler (uphbacademy atmosferi).
   Hareket azaltma açıksa tek kare çizilir; sekme gizliyken durur; telefonda seyrek ve ~30 fps. */
(function () {
  var c = document.getElementById("egZemin"); if (!c) return;
  var x = c.getContext("2d"), az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var acik = document.body.classList.contains("eg-acik");
  var R = acik ? ["233,93,180", "0,0,255", "0,190,200", "255,168,0"] : ["0,255,244", "223,102,191", "77,107,255", "232,180,90"];
  var g, y, mob, zer = [], kar = [], mx = 0, my = 0, son = 0, id = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function boy() {
    var eski = g; g = innerWidth; y = innerHeight; mob = g < 861;
    var d = Math.min(devicePixelRatio || 1, mob ? 1.25 : 1.75);
    c.width = g * d; c.height = y * d; x.setTransform(d, 0, 0, d, 0, 0);
    if (eski === g) return; /* telefonda adres çubuğu açılıp kapanınca yeniden dağıtma */
    zer = []; kar = []; var i;
    for (i = 0; i < (mob ? 28 : 70); i++) zer.push({ x: Math.random(), y: Math.random(), r: rnd(.7, 2.2), v: rnd(.004, .014), f: rnd(0, 6.3), k: R[i % 4] });
    for (i = 0; i < (mob ? 3 : 6); i++) kar.push({ x: (i + rnd(.1, .9)) / (mob ? 3 : 6), y: Math.random(), b: rnd(46, 120), a: rnd(-.4, .4), f: rnd(0, 6.3), k: R[i % 3] });
  }
  /* çizgi: ekranı boydan boya geçen dalga + üstünde koşan parlak ışık */
  function cizgi(i, n, t, kay) {
    var k = R[i % 3], yy = y * (i + .6) / n, h = y * .13, f = i * 1.7, hiz = .16 + i * .025, p, s = mob ? 26 : 18;
    function Y(a) { return yy + Math.sin(a / g * 4.2 + t * hiz + f) * h + Math.sin(a / g * 9 - t * hiz * 1.4 + f * 2) * h * .3 + my * 12 * (i % 2 ? 1 : -1) - (kay * .05 * (1 + i % 3)) % 40; }
    x.beginPath(); for (p = -s; p <= g + s; p += s) p < 0 ? x.moveTo(p, Y(p)) : x.lineTo(p, Y(p));
    x.strokeStyle = "rgba(" + k + "," + (acik ? .2 : .26) + ")"; x.lineWidth = 1.2; x.stroke();
    var u = g * .22, bas = ((t * (46 + i * 13) + i * 420) % (g + u * 2)) - u;
    if (i % 2) bas = g - bas;
    var gr = x.createLinearGradient(bas - u / 2, 0, bas + u / 2, 0);
    gr.addColorStop(0, "rgba(" + k + ",0)"); gr.addColorStop(.5, "rgba(" + k + "," + (acik ? .6 : .95) + ")"); gr.addColorStop(1, "rgba(" + k + ",0)");
    x.beginPath(); for (p = bas - u / 2; p <= bas + u / 2; p += 8) p === bas - u / 2 ? x.moveTo(p, Y(p)) : x.lineTo(p, Y(p));
    x.strokeStyle = gr; x.lineWidth = 2.2; x.stroke();
  }
  function ciz(ms) {
    var t = ms / 1000, kay = scrollY, i, n = mob ? 4 : 6;
    x.clearRect(0, 0, g, y);
    for (i = 0; i < n; i++) cizgi(i, n, t, kay);
    kar.forEach(function (q, i) {
      var px = q.x * g + Math.sin(t * .13 + q.f) * 60 + mx * 14, py = ((q.y * y + Math.cos(t * .17 + q.f) * 40 - kay * .08 * (1 + i % 2)) % (y + 200) + y + 200) % (y + 200) - 100;
      x.save(); x.translate(px, py); x.rotate(q.a + Math.sin(t * .1 + q.f) * .25); x.transform(1, .12, Math.sin(t * .2 + q.f) * .3, 1, 0, 0);
      x.fillStyle = "rgba(" + q.k + "," + (acik ? .05 : .07) + ")"; x.strokeStyle = "rgba(" + q.k + "," + (acik ? .3 : .42) + ")"; x.lineWidth = 1;
      x.fillRect(-q.b / 2, -q.b * .31, q.b, q.b * .62); x.strokeRect(-q.b / 2, -q.b * .31, q.b, q.b * .62); x.restore();
    });
    zer.forEach(function (q) {
      var py = (((q.y - t * q.v) % 1 + 1) % 1) * y;
      x.fillStyle = "rgba(" + q.k + "," + (.35 + Math.sin(t * 1.4 + q.f) * .28) + ")";
      x.beginPath(); x.arc(q.x * g + Math.sin(t * .3 + q.f) * 18, py, q.r, 0, 6.3); x.fill();
    });
  }
  function dongu(ms) { id = requestAnimationFrame(dongu); if (mob && ms - son < 33) return; son = ms; ciz(ms); }
  addEventListener("resize", function () { boy(); if (az) ciz(9000); });
  addEventListener("pointermove", function (e) { mx = e.clientX / g - .5; my = e.clientY / y - .5; }, { passive: true });
  boy();
  if (az) { ciz(9000); return; }
  id = requestAnimationFrame(dongu);
  document.addEventListener("visibilitychange", function () { cancelAnimationFrame(id); if (!document.hidden) id = requestAnimationFrame(dongu); });

})();

/* Sekmeler: tıklanan bölümün içine girilir, diğerleri gizlenir. Betik çalışmazsa hepsi alt alta görünür. #akis gibi adresle de açılır. */
(function () {
  var nav = document.getElementById("sekmeler"); if (!nav) return;
  var sek = [].slice.call(nav.querySelectorAll("a")), pan = sek.map(function (a) { return document.querySelector(a.hash); });
  nav.setAttribute("role", "tablist");
  sek.forEach(function (a, i) { a.setAttribute("role", "tab"); a.id = "sek-" + pan[i].id; a.setAttribute("aria-controls", pan[i].id); pan[i].setAttribute("role", "tabpanel"); pan[i].setAttribute("aria-labelledby", a.id); });
  document.body.classList.add("sekmeli");
  function ac(i, kay) {
    sek.forEach(function (a, k) { var b = k === i; a.classList.toggle("ac", b); a.setAttribute("aria-selected", b); a.tabIndex = b ? 0 : -1; pan[k].hidden = !b; });
    if (i === 0) window.dispatchEvent(new Event("resize")); /* gizliyken küçülen e-kitap yeniden ölçülsün */
    if (kay) { var u = nav.parentNode.querySelector(".ed-bas").getBoundingClientRect().bottom - 84; if (u < 0) window.scrollTo(0, scrollY + u); }
  }
  function bul() { for (var i = 0; i < sek.length; i++) if (sek[i].hash === location.hash) return i; return 0; }
  nav.addEventListener("click", function (e) { /* capture: akıcı kaydırma betiğinden önce */
    var i = sek.indexOf(e.target.closest("a")); if (i < 0) return;
    e.preventDefault(); e.stopPropagation(); if (location.hash !== sek[i].hash) history.pushState(null, "", sek[i].hash); ac(i, true);
  }, true);
  nav.addEventListener("keydown", function (e) {
    var i = sek.indexOf(document.activeElement), y = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (i < 0 || !y) return;
    e.preventDefault(); e.stopPropagation(); i = (i + y + sek.length) % sek.length; ac(i, true); sek[i].focus();
  });
  addEventListener("popstate", function () { ac(bul(), true); });
  ac(bul(), false);
})();
