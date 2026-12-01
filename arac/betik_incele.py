"""Tek seferlik: Shinko to Kuma betik sayfalarının açıklamalarını oku."""
import html, re, sys, urllib.request
for sid in sys.argv[1:]:
    try:
        r = urllib.request.urlopen(urllib.request.Request(
            f"https://shinko-to-kuma.com/script-details.php?scriptID={sid}", headers={"User-Agent": "Mozilla/5.0"}), timeout=30)
        s = r.read().decode("utf-8", "replace")
    except Exception as e:
        print(f"::notice::{sid}: hata {e}"); continue
    s = re.sub(r"(?is)<(script|style|nav|header|footer)[^>]*>.*?</\1>", " ", s)
    t = html.unescape(re.sub(r"<[^>]+>", " ", s))
    t = re.sub(r"\s+", " ", t)
    i = t.find("Description")
    govde = t[i:] if i >= 0 else t
    satir = re.findall(r"\$\.getScript\([^)]*\)", s)
    print(f"::notice::#{sid} {govde[:1100]} || SATIR: {satir[:1]}".replace("%", "%25"))
