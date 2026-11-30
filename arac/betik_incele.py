"""Tek seferlik: onaylı temizlik betiğinin ayarlarını incele (sadece okur)."""
import re, urllib.request
u = "https://media.innogamescdn.com/com_DS_TR/Scripts/Scavenging.js"
s = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "replace")
def n(m): print("::notice::" + re.sub(r"\s+", " ", m)[:1000])
for kelime in ["haulCategory", "checkboxValues", "ScavengeTime"]:
    for i, mm in enumerate(re.finditer(kelime, s)):
        if i >= 3: break
        p = mm.start(); n(f"[{kelime}#{i}] {s[max(0,p-250):p+350]}")
# Arayüzdeki görünen metinler (radio/checkbox etiketleri)
etiketler = re.findall(r'(?:type=\\?"(?:radio|checkbox)\\?"[^>]{0,120}>[^<]{0,80})', s)
n("Girdiler: " + " | ".join(etiketler[:25]))
