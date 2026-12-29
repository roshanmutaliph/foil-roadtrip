"""Legt von jedem Foto zwei kleine Fassungen unter bilder/ ab (240 und 500 px breit, WebP).
Wikimedia bremst Browser, die viele Bilder auf einmal holen. Listen nutzen deshalb die eigenen Fassungen,
große Bilder kommen von Wikimedia und fallen bei Fehlern auf die eigene Fassung zurück.
Aufruf nach fotos.py; lädt nur, was fehlt. Braucht Pillow."""
import io, json, os, time, urllib.error, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); Z = os.path.join(H, '..', '..', 'bilder'); os.makedirs(Z, exist_ok=True)
F = json.load(open(os.path.join(H, 'fotos.json')))['f']; ST = os.path.join(Z, 'stand.json'); S = json.load(open(ST)) if os.path.exists(ST) else {}
ENDE = time.time() + float(os.environ.get('T', '600'))
def hol(kv):
    k, p = kv[0], kv[1][0]; w = min(500, (kv[1][4:] or [[500]])[0][-1])  # sehr kleine Originale: 330
    if S.get(k) == p and os.path.exists(f'{Z}/{k}.webp'): return
    u = f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{p}/{w}px-{p.split('/')[-1]}"
    while time.time() < ENDE:
        try: d = U.urlopen(U.Request(u, headers={'User-Agent': 'roadtrip-page-builder/1.0 (static site build)'}), timeout=20).read(); break
        except urllib.error.HTTPError as e:
            if e.code != 429: return print(e.code, k)
            time.sleep(min(int(e.headers.get('retry-after') or 2), 10))
        except Exception as e: print(k, e); time.sleep(2)
    else: return
    im = Image.open(io.BytesIO(d)).convert('RGB'); im.save(f'{Z}/{k}.webp', quality=66, method=6)
    im.resize((240, max(1, round(im.height * 240 / im.width))), Image.LANCZOS).save(f'{Z}/{k}-k.webp', quality=62, method=6); S[k] = p
with ThreadPoolExecutor(3) as x: list(x.map(hol, F.items()))
for f in os.listdir(Z):
    if f.endswith('.webp') and f[:-5].removesuffix('-k') not in F: os.remove(f'{Z}/{f}')
json.dump({k: S[k] for k in sorted(S) if k in F}, open(ST, 'w'), ensure_ascii=False, indent=0)
print(sum(k in S for k in F), 'von', len(F), 'Bildern abgelegt,', sum(os.path.getsize(f'{Z}/{f}') for f in os.listdir(Z)) // 1024, 'KB')
