"""Reduce las hojas 4x a 320 px en RGB565 con tramado y arma el tema. Uso: pack.py <salida de render.js> <carpeta del tema>"""
import sys, json, os
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
C = json.load(open(f"{src}/tema.json", encoding="utf-8"))
KEYS = "wifi ble rf nrf ir rfid gps ethernet fm lora files interpreter clock connect wire others config".split()
B = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16 - 15/32
def cells(name, n, h):
    im = Image.open(f"{src}/{name}.png").convert("RGB")
    if im.width != 6400: sys.exit(f"{name}: ancho {im.width}, se esperaba 6400")
    im = im.resize((1600, im.height // 4), Image.LANCZOS)
    return [im.crop((i%5*320, i//5*h, i%5*320+320, i//5*h+h)) for i in range(n)]
for k, im in zip(KEYS, cells("menus", 17, 140)):
    a = np.asarray(im).astype(float); t = np.tile(B, (35, 80)); o = np.zeros_like(a, dtype=np.uint8)
    for c, bits in enumerate((5, 6, 5)):
        n = 2**bits - 1; q = np.clip(np.round(a[..., c]/255*n + t*.9), 0, n).astype(int)
        o[..., c] = (q << (8-bits)) | (q >> (2*bits-8))
    Image.fromarray(o).save(f"{dst}/{k}.png", optimize=True)
fr = cells("boot", 30, 170)
R = C["reserva"]; sheet = Image.new("RGB", (320, 170*8 + 60*len(R)))  # colores que no se pueden perder al reducir la paleta
for i, c in enumerate(R): sheet.paste(c, (0, 1360+60*i, 320, 1420+60*i))
for i, f in enumerate((0, 3, 6, 9, 14, 19, 24, 29)): sheet.paste(fr[f], (0, 170*i))
pal = sheet.quantize(200, method=Image.MEDIANCUT)
q = [f.quantize(palette=pal, dither=Image.NONE) for f in fr]
q[0].save(f"{dst}/boot.gif", save_all=True, append_images=q[1:], duration=[100]*29+[800], loop=0, optimize=True, disposal=1)
def c565(h):
    h = h.lstrip("#"); return format((int(h[:2],16)>>3)<<11 | (int(h[2:4],16)>>2)<<5 | int(h[4:],16)>>3, "04x")
theme = {k: f"{k}.png" for k in KEYS} | {"boot_img": "boot.gif", "priColor": c565(C["priColor"]), "secColor": c565(C["secColor"]), "bgColor": c565(C["bgColor"]),
  "border": 0, "label": 0, "gifDuration": 0, "ledBright": C["ledBright"], "ledColor": C["ledColor"], "ledEffect": C["ledEffect"], "ledEffectSpeed": C["ledEffectSpeed"], "ledEffectDirection": 1}
with open(f"{dst}/{C['nombre'].replace(' ', '_')}.json", "w", newline="\n") as f: json.dump(theme, f, indent=2)
s = Image.new("RGB", (330*3+10, 180*6+10), (38,42,48))
for i, k in enumerate(["boot"]+KEYS):
    im = q[-1].convert("RGB") if k == "boot" else Image.open(f"{dst}/{k}.png"); s.paste(im, (10+i%3*330, 10+i//3*180))
s.save(f"{src}/hoja.png"); b = Image.new("RGB", (330*5+10, 190), (38,42,48))
for i, f in enumerate((0, 6, 12, 18, 23)): b.paste(q[f].convert("RGB"), (10+i*330, 10))
b.save(f"{src}/arranque.png"); print(dst, sum(os.path.getsize(f"{dst}/{f}") for f in os.listdir(dst) if os.path.isfile(f"{dst}/{f}"))//1024, "KB")
