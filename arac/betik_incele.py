import re, urllib.request
u = "https://media.innogamescdn.com/com_DS_TR/Scripts/Scavenging.js"
s = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "replace")
s = re.sub(r"\s+", " ", s)
s = re.sub(r"[^\x20-\x7e]", "?", s)
def n(m): print("::notice::" + m.replace("%", "%25"))
for kelime in ["is_locked", "unlocked", "locked", "scavenging_squad", "squad", "return_time", "active", "free", "btn-disabled", "options[", "haul1", "haulCategory =", "categoryNames"]:
    yer = [m.start() for m in re.finditer(re.escape(kelime), s)]
    n(f"[{kelime}] {len(yer)} kez: {yer[:8]}")
    for p in yer[:2]:
        n(f"  [{kelime}@{p}] {s[max(0,p-220):p+260]}")
