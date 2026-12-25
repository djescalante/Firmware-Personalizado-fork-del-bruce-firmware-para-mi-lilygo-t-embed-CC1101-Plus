"""Simula la pantalla con la geometría y la fuente reales del firmware. Uso: sim.py <repo> <tema> <salida>"""
import sys, re, json
from PIL import Image, ImageDraw
repo, th, out = sys.argv[1:4]
F = [int(x,16) for x in re.findall(r'0x([0-9A-Fa-f]{2})', re.sub(r'//.*','',open(f"{repo}/lib/TFT_eSPI/Fonts/glcdfont.c").read()).split('{',1)[1])]
T = json.load(open(f"{th}/Abismo.json"))
def c(v): v=int(v,16); return ((v>>11)*255//31, (v>>5&63)*255//63, (v&31)*255//31)
P,S2,BG = c(T["priColor"]),c(T["secColor"]),c(T["bgColor"])
mix=lambda a,b,t: tuple(x+(y-x)*t//255 for x,y in zip(a,b))
def text(d,x,y,s,col,z=1):
    for ch in s:
        for i in range(5):
            b=F[ord(ch)*5+i]
            for j in range(8):
                if b>>j&1: d.rectangle([x+i*z,y+j*z,x+i*z+z-1,y+j*z+z-1],fill=col)
        x+=6*z
def bar(d):
    text(d,10,9,"BRUCE dev",P); text(d,250,9," 87%",P)
    d.rounded_rectangle([277,3,316,21],2,outline=P); d.rounded_rectangle([278,4,310,20],1,fill=P)
    for x in (290,303): d.line([x,4,x,20],fill=BG)
def menu(k):
    im=Image.new("RGB",(320,170),BG); d=ImageDraw.Draw(im); im.paste(Image.open(f"{th}/{k}.png"),(0,28)); bar(d); return im
def sub(title,opts,sel,mark=None):
    im=Image.new("RGB",(320,170),BG); d=ImageDraw.Draw(im); bar(d)
    text(d,10,25,title,P); top,H=36,132; n,gap=4,3; 
    for r in range(n):
        y=top+r*(H+gap)//n; h=top+(r+1)*(H+gap)//n-y-gap; s=r==sel
        a,b=(mix(BG,P,150),mix(BG,P,250)) if s else (mix(BG,P,15),mix(BG,P,60))
        m=Image.new("L",(310,h)); ImageDraw.Draw(m).rounded_rectangle([0,0,309,h-1],5,fill=255)
        g=Image.new("RGB",(310,h)); gd=ImageDraw.Draw(g)
        for j in range(h): gd.line([0,j,310,j],fill=mix(a,b,j*255//h))
        im.paste(g,(2,y),m); d.rounded_rectangle([2,y,311,y+h-1],5,outline=S2 if s else P)
        text(d,10,y+h//2-7,opts[r],BG if s else (S2 if r==mark else P),2)
    d.rounded_rectangle([314,top,317,top+44],2,fill=P); return im
if __name__=="__main__":
    g=Image.open(f"{th}/boot.gif"); g.seek(g.n_frames-1); boot=g.convert("RGB")
    ims=[boot,menu("wifi"),menu("ble"),sub("Bluetooth",["Media Cmds","BLE Scan","Tracker Detect","iBeacon"],2),menu("rfid"),menu("config")]
    s=Image.new("RGB",(2*660+20,3*360+20),(38,42,48))
    for i,m in enumerate(ims): s.paste(m.resize((640,340),0),(20+i%2*660,20+i//2*360))
    s.save(out)
