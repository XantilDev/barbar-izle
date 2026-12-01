"""Tek seferlik: temizlik betiğinin hesaplama mantığını oku."""
import re, urllib.request
u = "https://media.innogamescdn.com/com_DS_TR/Scripts/Scavenging.js"
s = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "replace")
s = re.sub(r"[ \t]+", " ", s)
def parca(bas, uzunluk, ad):
    i = s.find(bas)
    if i < 0:
        print(f"::notice::{ad}: bulunamadı"); return
    metin = s[i:i+uzunluk].replace("\n", " ")
    for k in range(0, len(metin), 950):
        print(f"::notice::{ad}#{k//950:02d} {metin[k:k+950]}")
for kelime in ["Enabled"]:
    yerler = [m.start() for m in re.finditer(kelime, s)]
    print(f"::notice::'{kelime}' {len(yerler)} yerde geçiyor: {yerler}")
parca("function calculateHauls", 4800, "calc")
i = s.find("Enabled")
parca(s[max(0, i-400):i-300], 1800, "enabled_ilk") if i > 0 else None
