/* Ölçüm + çerez onayı (WebTech, 02.12.2026)
   Ziyaretçi "Kabul et" demeden Google'a hiçbir istek gitmez, çerez yazılmaz. Reklam özellikleri kapalıdır.
   Yalnız canlı alan adında çalışır; yerel önizlemede bant görünür ama ölçüm gönderilmez. */
(function () {
  "use strict";
  var GA = "G-64FSNM39W0";
  var ANAHTAR = "uphb-cerez-onayi";
  var SURE = 365 * 24 * 60 * 60 * 1000; // karar 12 ay geçerli
  var CANLI = /(^|\.)uphbacademy\.com\.tr$/.test(location.hostname);
  var acik = false;
  var bant = null;

  function oku() {
    try {
      var v = JSON.parse(localStorage.getItem(ANAHTAR));
      if (v && Date.now() - v.t < SURE) return v.k;
    } catch (e) {}
    return null;
  }
  function yaz(k) { try { localStorage.setItem(ANAHTAR, JSON.stringify({ k: k, t: Date.now() })); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function baslat() {
    if (acik || !CANLI) return;
    acik = true;
    window["ga-disable-" + GA] = false;
    if (document.getElementById("ga-kod")) return;
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", GA, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 34128000 }); // 13 ay
    var s = document.createElement("script");
    s.id = "ga-kod"; s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA;
    document.head.appendChild(s);
  }

  function durdur() {
    acik = false;
    window["ga-disable-" + GA] = true;
    document.cookie.split(";").forEach(function (c) {
      var ad = c.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(ad)) return;
      ["", "; domain=" + location.hostname, "; domain=.uphbacademy.com.tr"].forEach(function (d) {
        document.cookie = ad + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  /* Sayfalar buradan olay gönderir; onay yoksa hiçbir şey yapmaz. Kişisel veri (ad, e-posta, telefon) gönderilmez. */
  window.uphbOlay = function (ad, alanlar) { if (acik) gtag("event", ad, alanlar || {}); };

  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[href]") : null;
    if (!a) return;
    if (a.hasAttribute("data-cerez-tercih")) { e.preventDefault(); goster(); return; }
    var h = a.href;
    if (/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(h)) {
      var m = h.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
      window.uphbOlay("youtube_izle", { video_id: m ? m[1] : "kanal" });
    } else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) {
      window.uphbOlay("whatsapp_tikla");
    } else if (/^https?:\/\/(www\.)?(hb-academy\.com\.tr|ab-etkinlik\.com)\//.test(h)) {
      window.uphbOlay("egitim_sitesi_tikla", { hedef: a.pathname });
    } else if (/^mailto:/.test(h)) {
      window.uphbOlay("eposta_tikla");
    } else if (a.id === "kitIndir" || a.id === "kitKare" || /\/kitler\/.*\.(zip|pdf|mp4)$/.test(a.pathname)) {
      window.uphbOlay("kit_indir", { dosya: a.pathname.split("/").pop() });
    }
  }, true);

  var CSS =
    ".cerez{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:90;width:min(520px,calc(100vw - 24px));box-sizing:border-box;padding:18px 20px;border-radius:18px;" +
    "background:rgba(10,10,18,.96);border:1px solid rgba(0,255,244,.28);box-shadow:0 18px 50px rgba(0,0,0,.55);color:#f5f1e8;font:400 14px/1.55 Inter,-apple-system,'Segoe UI',sans-serif}" +
    ".cerez p{margin:0 0 14px}.cerez a{color:#00fff4}" +
    ".cerez div{display:flex;gap:10px}" +
    ".cerez button{flex:1;min-height:44px;border-radius:999px;border:1px solid rgba(0,255,244,.55);background:rgba(0,255,244,.1);color:#f5f1e8;font:600 14px Inter,-apple-system,'Segoe UI',sans-serif;cursor:pointer}" +
    ".cerez button:hover{background:rgba(0,255,244,.22)}.cerez button:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    "@media(max-width:860px){.cerez{bottom:118px;padding:14px 16px}}";

  function goster() {
    if (bant) return;
    if (!document.getElementById("cerez-css")) {
      var st = document.createElement("style"); st.id = "cerez-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    bant = document.createElement("section");
    bant.className = "cerez";
    bant.setAttribute("aria-label", "Çerez tercihi");
    bant.innerHTML =
      "<p>Hangi sayfaların ilgi gördüğünü anlamak için Google Analytics çerezi kullanmak istiyoruz. İzin vermezsen site aynen çalışır. <a href=\"/gizlilik.html#cerezler\">Ayrıntılar</a></p>" +
      "<div><button type=\"button\" data-k=\"red\">Reddet</button><button type=\"button\" data-k=\"kabul\">Kabul et</button></div>";
    bant.addEventListener("click", function (e) {
      var k = e.target.getAttribute && e.target.getAttribute("data-k");
      if (!k) return;
      yaz(k);
      bant.remove(); bant = null;
      if (k === "kabul") baslat(); else durdur();
    });
    document.body.appendChild(bant);
  }

  var karar = oku();
  if (karar === "kabul") baslat();
  else if (karar !== "red") goster();
})();
