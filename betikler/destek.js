/*
 * Destek Doldurucu — Klanlar (Tribal Wars) içtima meydanı (asker gönderme) ekranı için
 *
 * Ne yapar:
 *   - Köydeki TÜM askerleri kutulara yazar, MİSYONER (snob) hariç.
 *   - Barbar botunun "Link 2 / Link 3" bağlantısı hedefi zaten seçili açar;
 *     bu betik sadece asker sayılarını doldurur.
 *
 * Ne YAPMAZ:
 *   - Hiçbir şeyi kendi başına göndermez. "Destek" / "Saldırı" düğmesine siz basarsınız.
 *   - Hiçbir yere istek atmaz; sadece açık sayfadaki kutulara yazar.
 *
 * Kullanım (hızlı erişim çubuğuna ekleyin, asker gönderme ekranındayken tıklayın):
 *   javascript:$.getScript('https://cdn.jsdelivr.net/gh/XantilDev/barbar-izle@main/betikler/destek.js');
 */
(function () {
    "use strict";

    var HARIC = { snob: true };   // misyoner

    function mesaj(metin, hata) {
        try {
            if (window.UI && UI[hata ? "ErrorMessage" : "SuccessMessage"]) {
                UI[hata ? "ErrorMessage" : "SuccessMessage"](metin, 3000);
                return;
            }
        } catch (e) { /* yoksa aşağıdaki kutu */ }
        var kutu = document.createElement("div");
        kutu.textContent = metin;
        kutu.style.cssText = "position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:99999;" +
            "padding:8px 14px;border-radius:6px;font:bold 14px sans-serif;color:#fff;background:" +
            (hata ? "#a33" : "#2a7a2a");
        document.body.appendChild(kutu);
        setTimeout(function () { kutu.remove(); }, 3000);
    }

    function mevcut(girdi, ad) {
        var n = girdi.getAttribute("data-all-count");
        if (n !== null && n !== "") return parseInt(n, 10) || 0;
        // Yedek: kutunun yanındaki "(123)" bağlantısı
        var bag = document.getElementById("units_entry_all_" + ad);
        if (bag) {
            var m = (bag.textContent || "").replace(/\./g, "").match(/\d+/);
            if (m) return parseInt(m[0], 10);
        }
        return 0;
    }

    var girdiler = document.querySelectorAll("input.unitsInput, #command-data-form input[id^='unit_input_']");
    if (!girdiler.length) {
        mesaj("Bu betik asker gönderme (içtima meydanı) ekranında çalışır.", true);
        return;
    }

    var toplam = 0, gorulen = {};
    Array.prototype.forEach.call(girdiler, function (g) {
        var ad = g.name || g.id.replace("unit_input_", "");
        if (gorulen[ad]) return;
        gorulen[ad] = true;
        var sayi = HARIC[ad] ? 0 : mevcut(g, ad);
        g.value = sayi > 0 ? String(sayi) : "";
        toplam += sayi;
        g.dispatchEvent(new Event("input", { bubbles: true }));
        g.dispatchEvent(new Event("change", { bubbles: true }));
    });

    if (toplam > 0) {
        mesaj("Misyoner hariç tüm askerler dolduruldu (" + toplam.toLocaleString("tr-TR") + "). Göndermeyi sen onayla.");
    } else {
        mesaj("Bu köyde gönderilecek asker yok.", true);
    }
})();
