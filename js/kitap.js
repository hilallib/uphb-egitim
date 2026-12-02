/* Sayfa çevirmeli e-kitap (page-flip). Betik çalışmazsa sayfalar yatay kaydırmalı liste olarak kalır. */
(function () {
  var el = document.getElementById("kitap"), kutu = document.getElementById("kitapKutu");
  if (!el || !window.St) return;
  var alan = kutu.parentNode, s = el.querySelectorAll(".kitap-s"), n = s.length;
  var no = document.getElementById("kNo"), tam = document.getElementById("kTam");
  var az = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var k = new St.PageFlip(el, { width: 500, height: 707, size: "stretch", minWidth: 250, maxWidth: 900, minHeight: 353, maxHeight: 1273,
    showCover: true, usePortrait: true, mobileScrollSupport: true, flippingTime: az ? 1 : 800, maxShadowOpacity: 0.35 });
  kutu.classList.add("hazir");
  k.loadFromHTML(s);
  function yaz() {
    var i = k.getCurrentPageIndex() + 1, cift = k.getOrientation() === "landscape" && i > 1 && i < n;
    no.textContent = (cift ? i + "–" + Math.min(i + 1, n) : i) + " / " + n;
    /* yatayda kapak ve arka kapak ortada dursun */
    kutu.setAttribute("data-kapak", k.getOrientation() === "landscape" ? (i === 1 ? "on" : i === n ? "arka" : "") : "");
  }
  k.on("flip", yaz); k.on("changeOrientation", yaz); yaz();
  function ileri() { az ? k.turnToNextPage() : k.flipNext(); }
  function geri() { az ? k.turnToPrevPage() : k.flipPrev(); }
  document.getElementById("kIleri").onclick = ileri;
  document.getElementById("kGeri").onclick = geri;
  document.addEventListener("keydown", function (e) {
    var r = kutu.getBoundingClientRect();
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === "ArrowRight") ileri(); else if (e.key === "ArrowLeft") geri();
  });
  if (!alan.requestFullscreen) tam.hidden = true;
  tam.onclick = function () { document.fullscreenElement ? document.exitFullscreen() : alan.requestFullscreen(); };
  document.addEventListener("fullscreenchange", function () {
    tam.textContent = document.fullscreenElement ? "Kapat" : "Tam ekran";
    setTimeout(function () { k.update(); yaz(); }, 80);
  });
})();
