/*
 * Temizlik Bölücü — Klanlar (Tribal Wars) temizlik ekranı için asker dağıtma yardımcısı
 *
 * Ne yapar:
 *   - Köydeki askerleri, seçtiğiniz temizlik seviyelerine AYNI ANDA BİTECEK şekilde böler.
 *   - Her seviye için tahmini süre ve getiriyi gösterir.
 *   - "Doldur" düğmesine basınca o seviyenin asker sayılarını oyundaki kutulara yazar.
 *
 * Ne YAPMAZ:
 *   - Hiçbir şeyi kendi başına göndermez. "Başlat" düğmesine her zaman siz basarsınız.
 *   - Oyun sunucusu dahil hiçbir yere istek atmaz; sadece açık sayfayı okur ve kutulara yazar.
 *
 * Kullanım (hızlı erişim çubuğuna ekleyin, temizlik ekranındayken tıklayın):
 *   javascript:$.getScript('https://cdn.jsdelivr.net/gh/XantilDev/barbar-izle@main/betikler/temizlik.js');
 */
(function () {
    "use strict";

    var AYAR_ANAHTARI = "temizlikBolucuAyar";
    var BIRLIKLER = [
        // [oyundaki ad, Türkçe ad, taşıma kapasitesi]
        ["spear", "Mızrakçı", 25],
        ["sword", "Kılıç ustası", 15],
        ["axe", "Baltacı", 10],
        ["archer", "Okçu", 10],
        ["light", "Hafif atlı", 80],
        ["marcher", "Atlı okçu", 50],
        ["heavy", "Ağır atlı", 50],
        ["knight", "Şövalye", 100]
    ];
    var SEVIYE_ADLARI = ["Tembel Çapulcular", "Mütevazı İstifçiler", "Zeki Toplayıcılar", "Büyük Toplayıcılar"];
    var VARSAYILAN_KAT = [0.10, 0.25, 0.50, 0.75];

    // ------------------------------------------------------------------ yardımcılar
    function ayarOku() {
        var varsayilan = {
            seviyeler: [false, true, true, true],
            birlikler: { spear: true, sword: true, axe: true, archer: true, light: true, marcher: true, heavy: true, knight: false },
            evdeKalsin: {}
        };
        try {
            var a = JSON.parse(localStorage.getItem(AYAR_ANAHTARI) || "null");
            if (a && a.seviyeler && a.birlikler) {
                a.evdeKalsin = a.evdeKalsin || {};
                return a;
            }
        } catch (e) { /* bozuk ayar: varsayılanı kullan */ }
        return varsayilan;
    }

    function ayarYaz(a) {
        try { localStorage.setItem(AYAR_ANAHTARI, JSON.stringify(a)); } catch (e) { /* özel sekme vb. */ }
    }

    function sayi(metin) {
        var m = String(metin || "").replace(/\./g, "").match(/\d+/);
        return m ? parseInt(m[0], 10) : 0;
    }

    function sureMetni(sn) {
        sn = Math.round(sn);
        var s = Math.floor(sn / 3600), d = Math.floor((sn % 3600) / 60), k = sn % 60;
        return s + ":" + (d < 10 ? "0" : "") + d + ":" + (k < 10 ? "0" : "") + k;
    }

    // ------------------------------------------------------------------ oyundan okuma
    function seviyeBilgileri() {
        // Oyunun temizlik verisi varsa formül sabitlerini oradan al; yoksa yaygın varsayılanlar.
        var bilgi = [];
        var secenekler = (window.ScavengeScreen && window.ScavengeScreen.village &&
                          window.ScavengeScreen.village.options) || {};
        for (var i = 0; i < 4; i++) {
            var s = secenekler[i + 1] || {};
            var b = s.base || {};
            bilgi.push({
                kat: b.loot_factor || VARSAYILAN_KAT[i],
                us: b.duration_exponent || 0.45,
                baslangic: b.duration_initial_seconds || 1800,
                carpan: b.duration_factor || Math.pow(2, -0.55)
            });
        }
        return bilgi;
    }

    function seviyeMusaitMi(i) {
        // Seviye kilitli ya da şu an temizlikteyse "Başlat" düğmesi yoktur ya da pasiftir.
        var kutu = document.querySelectorAll(".scavenge-option")[i];
        if (!kutu) return false;
        var dugme = kutu.querySelector("a.free_send_button");
        return !!dugme && !dugme.classList.contains("btn-disabled");
    }

    function evdekiBirlikler() {
        var sonuc = {};
        BIRLIKLER.forEach(function (b) {
            var el = document.querySelector(".units-entry-all[data-unit='" + b[0] + "']");
            if (el) sonuc[b[0]] = sayi(el.textContent);
        });
        return sonuc;
    }

    function sure(bilgi, getiri) {
        return (Math.pow(getiri * getiri * 100, bilgi.us) + bilgi.baslangic) * bilgi.carpan;
    }

    // ------------------------------------------------------------------ hesaplama
    function plani_hesapla(ayar) {
        var bilgi = seviyeBilgileri();
        var evde = evdekiBirlikler();
        var secili = [];
        for (var i = 0; i < 4; i++) {
            if (ayar.seviyeler[i] && seviyeMusaitMi(i)) secili.push(i);
        }
        var plan = { seviyeler: [], uyari: "" };
        if (!secili.length) {
            plan.uyari = "Seçili seviyelerin hiçbiri şu an müsait değil (kilitli ya da zaten temizlikte).";
            return plan;
        }
        // Aynı sürede bitmesi için her seviyenin getirisi eşit olmalı: kapasite payı 1/kat ile orantılı.
        var payToplam = 0;
        secili.forEach(function (i) { payToplam += 1 / bilgi[i].kat; });
        var dagilim = {};
        secili.forEach(function (i) { dagilim[i] = {}; });

        BIRLIKLER.forEach(function (b) {
            var tur = b[0];
            if (!ayar.birlikler[tur]) return;
            var adet = Math.max(0, (evde[tur] || 0) - (ayar.evdeKalsin[tur] || 0));
            if (!adet) return;
            var dagitilan = 0;
            secili.forEach(function (i) {
                var n = Math.floor(adet * (1 / bilgi[i].kat) / payToplam);
                dagilim[i][tur] = n;
                dagitilan += n;
            });
            // Artan birlikleri en düşük seviyeden başlayarak dağıt (o seviyelerin payı daha büyük)
            var k = 0;
            while (dagitilan < adet) {
                dagilim[secili[k % secili.length]][tur] += 1;
                dagitilan++;
                k++;
            }
        });

        secili.forEach(function (i) {
            var kapasite = 0;
            BIRLIKLER.forEach(function (b) { kapasite += (dagilim[i][b[0]] || 0) * b[2]; });
            var getiri = kapasite * bilgi[i].kat;
            plan.seviyeler.push({
                no: i,
                birlikler: dagilim[i],
                getiri: getiri,
                sure: getiri > 0 ? sure(bilgi[i], getiri) : 0
            });
        });
        return plan;
    }

    // ------------------------------------------------------------------ kutulara yazma
    function doldur(birlikler) {
        BIRLIKLER.forEach(function (b) {
            var kutu = document.querySelector("input.unitsInput[name='" + b[0] + "']");
            if (!kutu) return;
            var deger = birlikler[b[0]] ? String(birlikler[b[0]]) : "";
            kutu.value = deger;
            // Oyunun kendi hesaplarını güncellemesi için değişiklik olaylarını tetikle
            kutu.dispatchEvent(new Event("input", { bubbles: true }));
            kutu.dispatchEvent(new Event("change", { bubbles: true }));
            kutu.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
        });
    }

    // ------------------------------------------------------------------ panel
    var AYAR = ayarOku();           // ayarlar bellekte tutulur; kaydedilemese de çalışır
    var cizimBekliyor = false;

    function yenidenCiz() {         // art arda gelen olayları tek çizimde topla
        if (cizimBekliyor) return;
        cizimBekliyor = true;
        setTimeout(function () { cizimBekliyor = false; panelCiz(); }, 0);
    }

    function panelCiz() {
        var eski = document.getElementById("temizlikBolucuPanel");
        if (eski && eski.parentNode) eski.parentNode.removeChild(eski);
        if (!document.querySelector(".scavenge-option")) {
            alert("Temizlik Bölücü: önce Toplanma Yeri > Temizlik ekranını açın.");
            return;
        }
        var ayar = AYAR;
        var plan = plani_hesapla(ayar);

        var p = document.createElement("div");
        p.id = "temizlikBolucuPanel";
        p.style.cssText = "background:#f4e4bc;border:2px solid #7d510f;padding:8px;margin:6px 0;" +
                          "font-size:13px;color:#2b1a05;max-width:640px;";

        var h = "<b>Temizlik Bölücü</b> — aynı anda bitecek şekilde böler, gönderme işi sizde.<br>";
        h += "<div style='margin:6px 0'><b>Seviyeler:</b> ";
        for (var i = 0; i < 4; i++) {
            h += "<label style='margin-right:8px;white-space:nowrap'><input type='checkbox' data-seviye='" + i + "'" +
                 (ayar.seviyeler[i] ? " checked" : "") + "> " + (i + 1) + ". " + SEVIYE_ADLARI[i] +
                 (seviyeMusaitMi(i) ? "" : " <i>(meşgul)</i>") + "</label>";
        }
        h += "</div><div style='margin:6px 0'><b>Birlikler:</b> ";
        var evde = evdekiBirlikler();
        BIRLIKLER.forEach(function (b) {
            if (!(b[0] in evde)) return;
            h += "<label style='margin-right:8px;white-space:nowrap'><input type='checkbox' data-birlik='" + b[0] + "'" +
                 (ayar.birlikler[b[0]] ? " checked" : "") + "> " + b[1] + " (" + evde[b[0]] + ")" +
                 " evde kalsın: <input type='number' min='0' style='width:52px' data-evde='" + b[0] + "' value='" +
                 (ayar.evdeKalsin[b[0]] || 0) + "'></label> ";
        });
        h += "</div>";

        if (plan.uyari) {
            h += "<div style='color:#a00'>" + plan.uyari + "</div>";
        } else {
            h += "<table class='vis' style='width:100%;margin-top:4px'><tr><th>Seviye</th><th>Askerler</th>" +
                 "<th>Getiri</th><th>Süre</th><th></th></tr>";
            plan.seviyeler.forEach(function (s, j) {
                var liste = [];
                BIRLIKLER.forEach(function (b) {
                    if (s.birlikler[b[0]]) liste.push(s.birlikler[b[0]] + " " + b[1].toLowerCase());
                });
                h += "<tr><td>" + (s.no + 1) + ". " + SEVIYE_ADLARI[s.no] + "</td><td>" + (liste.join(", ") || "-") +
                     "</td><td>" + Math.round(s.getiri) + "</td><td>" + sureMetni(s.sure) + "</td>" +
                     "<td><button class='btn' data-doldur='" + j + "'>Doldur</button></td></tr>";
            });
            h += "</table><div style='margin-top:4px;font-size:12px'>Sırayla: <b>Doldur</b> → oyundaki seviyenin " +
                 "<b>Başlat</b> düğmesi. Bitince sonraki satır.</div>";
        }
        p.innerHTML = h;

        var hedef = document.getElementById("scavenge_screen") || document.getElementById("content_value") || document.body;
        hedef.insertBefore(p, hedef.firstChild);

        // Ayar değişince kaydet ve yeniden hesapla
        p.querySelectorAll("input[data-seviye]").forEach(function (el) {
            el.addEventListener("change", function () {
                ayar.seviyeler[+el.getAttribute("data-seviye")] = el.checked;
                ayarYaz(ayar); yenidenCiz();
            });
        });
        p.querySelectorAll("input[data-birlik]").forEach(function (el) {
            el.addEventListener("change", function () {
                ayar.birlikler[el.getAttribute("data-birlik")] = el.checked;
                ayarYaz(ayar); yenidenCiz();
            });
        });
        p.querySelectorAll("input[data-evde]").forEach(function (el) {
            el.addEventListener("change", function () {
                ayar.evdeKalsin[el.getAttribute("data-evde")] = Math.max(0, parseInt(el.value, 10) || 0);
                ayarYaz(ayar); yenidenCiz();
            });
        });
        p.querySelectorAll("button[data-doldur]").forEach(function (el) {
            el.addEventListener("click", function (olay) {
                olay.preventDefault();
                var s = plan.seviyeler[+el.getAttribute("data-doldur")];
                doldur(s.birlikler);
                p.querySelectorAll("button[data-doldur]").forEach(function (d) { d.style.fontWeight = ""; });
                el.style.fontWeight = "bold";
                el.textContent = "Dolduruldu ✓";
            });
        });
    }

    panelCiz();
})();
