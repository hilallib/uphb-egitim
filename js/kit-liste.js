/* Tabloların İçinde · Başyapıtlarda Yolculuk: tek liste.
   Galeride listedeki bütün eserler görünür (yalnız üretilmiş olanlar yazılır).
   kit: "yayinda" → "Kiti al" (form → PDF + ilk kare doğrudan indirme); "yakinda" → "Kit yakında".
   youtube: video kimliği; kapak kitler/medya/NN-youtube.jpg (yerel kopya). Kitler scratchpad kitgen/yap.py ile üretildi. */
window.KITLER = [
  { no: 1, slug: "mona-lisa", ad: "Mona Lisa", ressam: "Leonardo da Vinci", yil: "yaklaşık 1503–1519", kit: "yayinda", sayfa: "/kitler/mona-lisa.html",
    pdf: "/kitler/dosyalar/01-mona-lisa-kit.pdf", kare: "/kitler/dosyalar/01-mona-lisa-orijinal-eser.jpg", youtube: "SSiKL_gqf3E" },
  { no: 2, slug: "yildizli-gece", ad: "Yıldızlı Gece", ressam: "Vincent van Gogh", yil: "1889", kit: "yayinda", sayfa: "/kitler/yildizli-gece.html",
    pdf: "/kitler/dosyalar/02-yildizli-gece-kit.pdf", kare: "/kitler/dosyalar/02-yildizli-gece-orijinal-eser.jpg", youtube: "BpclsF0lNCk" },
  { no: 3, slug: "inci-kupeli-kiz", ad: "İnci Küpeli Kız", ressam: "Johannes Vermeer", yil: "yaklaşık 1665", kit: "yayinda", sayfa: "/kitler/inci-kupeli-kiz.html",
    pdf: "/kitler/dosyalar/03-inci-kupeli-kiz-kit.pdf", kare: "/kitler/dosyalar/03-inci-kupeli-kiz-orijinal-eser.jpg", youtube: "fqICAJ4u_c8" },
  { no: 4, slug: "ciglik", ad: "Çığlık", ressam: "Edvard Munch", yil: "1893", kit: "yayinda", sayfa: "/kitler/ciglik.html",
    pdf: "/kitler/dosyalar/04-ciglik-kit.pdf", kare: "/kitler/dosyalar/04-ciglik-orijinal-eser.jpg", youtube: "p1Rnawcqu90" },
  { no: 5, slug: "venusun-dogusu", ad: "Venüs'ün Doğuşu", ressam: "Sandro Botticelli", yil: "yaklaşık 1484–1486", kit: "yayinda", sayfa: "/kitler/venusun-dogusu.html",
    pdf: "/kitler/dosyalar/05-venusun-dogusu-kit.pdf", kare: "/kitler/dosyalar/05-venusun-dogusu-orijinal-eser.jpg", youtube: "SYr3i9gBHEY" },
  { no: 6, slug: "son-aksam-yemegi", ad: "Son Akşam Yemeği", ressam: "Leonardo da Vinci", yil: "1495–1498", kit: "yayinda", sayfa: "/kitler/son-aksam-yemegi.html",
    pdf: "/kitler/dosyalar/06-son-aksam-yemegi-kit.pdf", kare: "/kitler/dosyalar/06-son-aksam-yemegi-orijinal-eser.jpg", youtube: "2mCI_xmKXZI" },
  { no: 7, slug: "ademin-yaratilisi", ad: "Âdem'in Yaratılışı", ressam: "Michelangelo", yil: "yaklaşık 1508–1512", kit: "yayinda", sayfa: "/kitler/ademin-yaratilisi.html",
    pdf: "/kitler/dosyalar/07-ademin-yaratilisi-kit.pdf", kare: "/kitler/dosyalar/07-ademin-yaratilisi-orijinal-eser.jpg", youtube: null },
  { no: 8, slug: "atina-okulu", ad: "Atina Okulu", ressam: "Raffaello", yil: "1509–1511", kit: "yayinda", sayfa: "/kitler/atina-okulu.html",
    pdf: "/kitler/dosyalar/08-atina-okulu-kit.pdf", kare: "/kitler/dosyalar/08-atina-okulu-orijinal-eser.jpg", youtube: "AdZEipdZF40" },
  { no: 9, slug: "gece-devriyesi", ad: "Gece Devriyesi", ressam: "Rembrandt van Rijn", yil: "1642", kit: "yayinda", sayfa: "/kitler/gece-devriyesi.html",
    pdf: "/kitler/dosyalar/09-gece-devriyesi-kit.pdf", kare: "/kitler/dosyalar/09-gece-devriyesi-orijinal-eser.jpg", youtube: "fO6uJywA52A" },
  { no: 11, slug: "arnolfininin-evlenmesi", ad: "Arnolfini'nin Evlenmesi", ressam: "Jan van Eyck", yil: "1434", kit: "yayinda", sayfa: "/kitler/arnolfininin-evlenmesi.html",
    pdf: "/kitler/dosyalar/11-arnolfininin-evlenmesi-kit.pdf", kare: "/kitler/dosyalar/11-arnolfininin-evlenmesi-orijinal-eser.jpg", youtube: "v-vRSfpDCJY" },
  { no: 12, slug: "dunyevi-zevkler-bahcesi", ad: "Dünyevi Zevkler Bahçesi", ressam: "Hieronymus Bosch", yil: "1490–1500", kit: "yayinda", sayfa: "/kitler/dunyevi-zevkler-bahcesi.html",
    pdf: "/kitler/dosyalar/12-dunyevi-zevkler-bahcesi-kit.pdf", kare: "/kitler/dosyalar/12-dunyevi-zevkler-bahcesi-orijinal-eser.jpg", youtube: "EpSWFheuASc" },
  { no: 15, slug: "sutcu-kiz", ad: "Sütçü Kız", ressam: "Johannes Vermeer", yil: "yaklaşık 1660", kit: "yayinda", sayfa: "/kitler/sutcu-kiz.html",
    pdf: "/kitler/dosyalar/15-sutcu-kiz-kit.pdf", kare: "/kitler/dosyalar/15-sutcu-kiz-orijinal-eser.jpg", youtube: "GfPowcyR1VA" },
  { no: 18, slug: "cocuklarini-yiyen-saturn", ad: "Çocuklarını Yiyen Satürn", ressam: "Francisco Goya", yil: "1820–1823", kit: "yakinda", sayfa: null,
    pdf: null, kare: null, youtube: "YSiE1KzIxxc" },
  { no: 19, slug: "maratnin-olumu", ad: "Marat'nın Ölümü", ressam: "Jacques-Louis David", yil: "1793", kit: "yakinda", sayfa: null,
    pdf: null, kare: null, youtube: "LflobCFOxZA" },
  { no: 20, slug: "halka-yol-gosteren-ozgurluk", ad: "Halka Yol Gösteren Özgürlük", ressam: "Eugène Delacroix", yil: "1830", kit: "yakinda", sayfa: null,
    pdf: null, kare: null, youtube: "TqU_mvhTJKE" }
];
