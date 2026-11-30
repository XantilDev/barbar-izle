"""Tek seferlik: onaylı temizlik betiğinin ayarlarını incele (sadece okur)."""
import re, urllib.request
u = "https://media.innogamescdn.com/com_DS_TR/Scripts/Scavenging.js"
s = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "replace")
print(f"::notice::Boyut {len(s)} bayt")
def n(m): print("::notice::" + m[:900].replace("\n", " "))
anahtar = re.findall(r"localStorage\.(?:getItem|setItem)\(\s*['\"]([^'\"]+)", s)
n("localStorage: " + ", ".join(sorted(set(anahtar))))
for kelime in ["categoryEnabled", "category", "enabled", "runTime", "runtime", "Balance", "balanced", "perHour", "per hour", "keepHome", "sendOrder", "prio"]:
    yer = [m.start() for m in re.finditer(re.escape(kelime), s)][:3]
    for p in yer:
        n(f"[{kelime}] …{s[max(0,p-160):p+200]}…")
