/*
 * Rezerve Et — Klanlar (Tribal Wars) için tek tıkla klan rezervasyonu
 *
 * Ne yapar:
 *   - Açık sayfadaki hedef köyü klan rezervasyonuna ekler. Oyundaki "Rezerve et"
 *     bağlantısının aynısını, sizin açık oturumunuzla çağırır (bir tıklama = bir işlem).
 *   - Çalıştığı sayfalar:
 *       * Köy bilgisi sayfası (barbar botunun Link 1'i)
 *       * Hedef seçili asker gönderme ekranı (barbar botunun Link 2 / Link 3'ü)
 *
 * Ne YAPMAZ:
 *   - Asker göndermez, başka hiçbir işlem yapmaz. Hiçbir şeyi saklamaz; oturum kodunu
 *     her seferinde açık sayfadan okur.
 *
 * Kullanım (hızlı erişim çubuğuna "Rezerve" adıyla ekleyin):
 *   javascript:$.getScript('https://cdn.jsdelivr.net/gh/XantilDev/barbar-izle@main/betikler/rezerve.js');
 */
(function () {
    "use strict";

    function mesaj(metin, hata) {
        try {
            if (window.UI && UI[hata ? "ErrorMessage" : "SuccessMessage"]) {
                UI[hata ? "ErrorMessage" : "SuccessMessage"](metin, 4000);
                return;
            }
        } catch (e) { /* yoksa aşağıdaki kutu */ }
        var kutu = document.createElement("div");
        kutu.textContent = metin;
        kutu.style.cssText = "position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:99999;" +
            "padding:8px 14px;border-radius:6px;font:bold 14px sans-serif;color:#fff;background:" +
            (hata ? "#a33" : "#2a7a2a");
        document.body.appendChild(kutu);
        setTimeout(function () { kutu.remove(); }, 4000);
    }

    function parametre(ad) {
        var m = location.search.match(new RegExp("[?&]" + ad + "=(\\d+)"));
        return m ? m[1] : null;
    }

    var ekran = (location.search.match(/[?&]screen=([a-z_]+)/) || [])[1];
    var hedef = ekran === "info_village" ? parametre("id") : parametre("target");
    var gd = window.game_data;

    if (!gd || !gd.csrf || !gd.village) {
        mesaj("Bu betik oyun sayfasında çalışır (giriş yapmış olmalısın).", true);
        return;
    }
    if (!hedef) {
        mesaj("Hedef köy yok. Köy bilgisi sayfasında ya da hedef seçili asker gönderme ekranında çalıştır.", true);
        return;
    }
    if (window.__barbarRezervSuruyor) return;
    window.__barbarRezervSuruyor = true;

    var adres = "/game.php?village=" + gd.village.id + "&screen=info_village&id=" + hedef +
        "&action=reserve_village&h=" + encodeURIComponent(gd.csrf);

    mesaj("Rezerve ediliyor…");
    fetch(adres, { credentials: "same-origin" }).then(function (y) { return y.text(); }).then(function (t) {
        var d = new DOMParser().parseFromString(t, "text/html");
        var hata = d.querySelector(".error_box, .autoHideBox.error");
        if (hata && hata.textContent.trim()) {
            mesaj("Rezerv olmadı: " + hata.textContent.trim().slice(0, 150), true);
        } else {
            mesaj("📌 Köy rezerve edildi.");
            if (ekran === "info_village") setTimeout(function () { location.reload(); }, 1200);
        }
    }).catch(function () {
        mesaj("Bağlantı hatası, tekrar dene.", true);
    }).then(function () {
        window.__barbarRezervSuruyor = false;
    });
})();
