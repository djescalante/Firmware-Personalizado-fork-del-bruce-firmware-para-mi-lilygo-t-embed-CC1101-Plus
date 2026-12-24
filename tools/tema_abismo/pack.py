"""Reduce las escenas a 320 px, las lleva a RGB565 con tramado y arma el tema. Uso: pack.py <4x> <tema>"""
import sys, json, os, glob
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
B = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16 - 15/32
keys = "wifi ble rf nrf ir rfid gps ethernet fm lora files interpreter clock connect wire others config".split()
def small(p): 
    im = Image.open(p).convert("RGB"); return im.resize((im.width//4, im.height//4), Image.LANCZOS)
for k in keys:
    a = np.asarray(small(f"{src}/{k}.png")).astype(float); h, w, _ = a.shape
    t = np.tile(B, (h//4+1, w//4+1))[:h, :w]
    o = np.zeros_like(a, dtype=np.uint8)
    for c, bits in enumerate((5, 6, 5)):
        n = 2**bits - 1
        q = np.clip(np.round(a[..., c]/255*n + t*.9), 0, n).astype(int)
        o[..., c] = (q << (8-bits)) | (q >> (2*bits-8))
    Image.fromarray(o).save(f"{dst}/{k}.png", optimize=True)
fr = [small(p) for p in sorted(glob.glob(f"{src}/boot_*.png"))]
sheet = Image.new("RGB", (320, 170*4+100))
sheet.paste((255,176,58), (0, 680, 320, 700)); sheet.paste((234,255,249), (0, 700, 320, 720)) ; sheet.paste((60,84,90), (0, 720, 320, 740)); sheet.paste((112,136,138), (0, 740, 320, 760)); sheet.paste((172,194,192), (0, 760, 320, 780)) # reserva ámbar, blanco y su fundido
for i, f in enumerate((2, 9, 16, 29)): sheet.paste(fr[f], (0, 170*i))
pal = sheet.quantize(96, method=Image.MEDIANCUT)
q = [f.quantize(palette=pal, dither=Image.NONE) for f in fr]
q[0].save(f"{dst}/boot.gif", save_all=True, append_images=q[1:], duration=[100]*29+[800], loop=0, optimize=False, disposal=1)
c565 = lambda h: format((int(h[:2],16)>>3)<<11 | (int(h[2:4],16)>>2)<<5 | int(h[4:],16)>>3, "04x")
theme = {k: f"{k}.png" for k in keys} | {"boot_img": "boot.gif", "priColor": c565("5df5d0"), "secColor": c565("ffb03a"),
  "bgColor": c565("02080f"), "border": 0, "label": 0, "ledBright": 40, "ledColor": "00c896", "ledEffect": 1, "ledEffectSpeed": 2, "ledEffectDirection": 1}
json.dump(theme, open(f"{dst}/Abismo.json", "w"), indent=2)
