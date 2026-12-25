// Simulador para probar las apps sin el equipo: pantalla, teclas, radios y archivos de mentira.
// Imita los nombres y limites de src/modules/bjs_interpreter; no es el motor mquickjs real.
"use strict";
const fs = require("fs"), vm = require("vm"), zlib = require("zlib"), path = require("path");
const W = 320, H = 170;

function png(px, esc) {
    const w = W * esc, h = H * esc, raw = Buffer.alloc(h * (w * 3 + 1));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = px[Math.floor(y / esc) * W + Math.floor(x / esc)], o = y * (w * 3 + 1) + 1 + x * 3;
        raw[o] = (c >> 11) * 255 / 31; raw[o + 1] = ((c >> 5) & 63) * 255 / 63; raw[o + 2] = (c & 31) * 255 / 31;
    }
    const chunk = (t, d) => {
        const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4);
        l.writeUInt32BE(d.length); c.writeUInt32BE(zlib.crc32(b)); return Buffer.concat([l, b, c]);
    };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
    return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

function simula(app, o) {
    let t = o.t0 || 5000, fin = t + o.dura, cola = (o.teclas || []).map((k) => ({ t: 5000 + k[0], k: k[1] }));
    const fotos = (o.fotos || []).slice(), files = o.files || {}, log = { tonos: 0, led: [], ops: 0, maxOps: 0, cuadros: 0, errores: [], escaneos: 0, fin: "tiempo" };
    const flag = {};
    const pantalla = new Uint16Array(W * H);
    const mata = () => { const e = new Error("Script exited"); e.sim = true; throw e; };
    // Una pulsacion no leida se pierde a los 75 ms, como en taskInputHandler.
    const pasa = (ms, bloqueo) => {
        const f = t + ms;
        while (cola.length && cola[0].t <= f) { const k = cola.shift(); if (!bloqueo || f - k.t < 75) flag[k.k] = k.t; }
        t = f;
        for (const k in flag) if (t - flag[k] > 90) delete flag[k];
        if (t > fin) mata();
    };
    const usa = (k) => { if (k in flag) { delete flag[k]; return true; } return false; };
    const px = new Uint16Array(W * H);
    const N = (v) => { if (typeof v !== "number" || v !== v) throw new Error("argumento no numerico: " + v); return Math.trunc(v); };
    const pt = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c; };
    const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) pt(i, j, c); };
    const col = (c) => { c = N(c); if (c < 0 || c > 65535) throw new Error("color " + c); if (c === 0x0120) throw new Error("color transparente"); return c; };
    // Sin foto a la vista solo se comprueban los argumentos: asi una hora simulada tarda segundos.
    const cerca = () => o.gif || (fotos.length && t - 5000 > fotos[0][0] - 400);
    const op = (f) => function () { log.ops++; if (cerca()) return f.apply(null, arguments); for (const a of arguments) if (typeof a === "number" && a !== a) throw new Error("NaN en dibujo"); };
    const linea = (x0, y0, x1, y1, c) => { x0 = N(x0); y0 = N(y0); x1 = N(x1); y1 = N(y1); c = col(c); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { pt(x0, y0, c); if (x0 === x1 && y0 === y1) break; const q = 2 * e; if (q >= dy) { e += dy; x0 += sx; } if (q <= dx) { e += dx; y0 += sy; } } };
    const rr = (x, y, w, h, r, c, lleno) => { x = N(x); y = N(y); w = N(w); h = N(h); r = N(r); c = col(c); const den = (i, j, k) => { const X = x + k, Y = y + k, ww = w - 2 * k, hh = h - 2 * k, R = Math.max(0, r - k); if (i < X || j < Y || i >= X + ww || j >= Y + hh) return false; const a = i < X + R ? X + R - i : i >= X + ww - R ? i - (X + ww - R - 1) : 0, b = j < Y + R ? Y + R - j : j >= Y + hh - R ? j - (Y + hh - R - 1) : 0; return a * a + b * b <= R * R + R; }; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (den(i, j, 0) && (lleno || !den(i, j, 1))) pt(i, j, c); };
    const circ = (x, y, r, c, lleno) => { x = N(x); y = N(y); r = N(r); c = col(c); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = i * i + j * j; if (d <= r * r + r && (lleno || d > r * r - r)) pt(x + i, y + j, c); } };
    const sprite = {
        fill: op((c) => px.fill(col(c))),
        drawFillRect: op((x, y, w, h, c) => rect(N(x), N(y), N(w), N(h), col(c))),
        drawRect: op((x, y, w, h, c) => { x = N(x); y = N(y); w = N(w); h = N(h); c = col(c); rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y, 1, h, c); rect(x + w - 1, y, 1, h, c); }),
        drawLine: op(linea), drawPixel: op((x, y, c) => pt(N(x), N(y), col(c))),
        drawCircle: op((x, y, r, c) => circ(x, y, r, c, false)), drawFillCircle: op((x, y, r, c) => circ(x, y, r, c, true)),
        drawRoundRect: op((x, y, w, h, r, c) => rr(x, y, w, h, r, c, false)), drawFillRoundRect: op((x, y, w, h, r, c) => rr(x, y, w, h, r, c, true)),
        drawXBitmap: op((x, y, d, w, h, c) => { x = N(x); y = N(y); c = col(c); const b = (w + 7) >> 3; if (d.length !== b * h) throw new Error("bitmap " + d.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[j * b + (i >> 3)] & (1 << (i & 7))) pt(x + i, y + j, c); }),
        width: () => W, height: () => H, deleteSprite: () => 1,
        pushSprite: () => {
            log.cuadros++; log.maxOps = Math.max(log.maxOps, log.ops); const costo = 22 + log.ops * 0.06; log.ops = 0; pantalla.set(px);
            if (o.gif && (log.cuadros % (o.cada || 2)) === 0) o.gif.push(Buffer.from(pantalla.buffer.slice(0)));
            while (fotos.length && t - 5000 >= fotos[0][0]) { fs.writeFileSync(fotos[0][1], png(pantalla, o.esc || 2)); fotos.shift(); }
            pasa(costo);
        },
    };
    const clave = (r) => { if (!r || !r.path || !r.fs) throw new Error("ruta"); return r.fs + ":" + r.path; };
    let principal = null;
    const radio = { auto: true, wifi: false, t: -9999 };
    const g = {
        display: { width: () => W, height: () => H, createSprite: () => sprite },
        keyboard: { getNextPress: () => usa("n"), getPrevPress: () => usa("p"), getSelPress: () => usa("s"), getEscPress: () => usa("e"), keyboard: () => o.texto || "" },
        audio: { tone: (f, d, a) => { if (!(f > 0) || !(d > 0)) throw new Error("tono " + f); if (a !== true) throw new Error("tono bloqueante"); log.tonos++; } },
        led: { setColor: (r, gg, b) => log.led.push([t - 5000, r, gg, b]), off: () => {} },
        // Fallos vistos en el equipo: apagar el Bluetooth reinicia, el WiFi sin soltar da 0 redes y las dos radios juntas agotan la memoria.
        wifi: { connected: () => radio.auto, disconnect: () => { radio.auto = radio.wifi = false; radio.t = t; }, scan: () => { log.escaneos++; const mal = radio.auto || t - radio.t < 700; radio.wifi = true; pasa(2600, true); return mal || !o.wifi ? [] : o.wifi(t - 5000); } },
        ble: { scan: (s) => { if (radio.auto || radio.wifi) throw new Error("BLE con el WiFi encendido"); log.escaneos++; pasa(s * 1000, true); return o.ble ? o.ble(t - 5000) : []; }, stopAdvertise: () => { const e = new Error("REINICIO"); log.errores.push("REINICIO"); throw e; } },
        subghz: { setFrequency: (f) => { log.frec = f; }, read: (s) => { pasa(s * 1000, true); return o.rf ? o.rf(t - 5000) : ""; }, readRaw: (s) => { const e = cola.findIndex((k) => k.k === "e" && k.t <= t + s * 1000); if (e >= 0) { const d = Math.max(1, cola[e].t - t + 1); pasa(d); return ""; } pasa(s * 1000, true); return o.raw ? o.raw(t - 5000) : ""; } },
        storage: {
            spaceSDCard: () => ({ total: 1000, used: 1, free: 999 }), mkdir: () => true,
            read: (r) => { const k = clave(r); if (!(k in files)) throw new Error("no existe " + k); return files[k]; },
            write: (r, d, m) => { if (typeof d !== "string") throw new Error("write"); const k = clave(r); files[k] = (m === "write" ? "" : files[k] || "") + d; return true; },
            readdir: (r) => { const p = clave(r) + "/", l = Object.keys(files).filter((k) => k.startsWith(p)).map((k) => k.slice(p.length)); if (!l.length) throw new Error("sin carpeta"); return l; },
        },
        device: { getFreeHeapSize: () => ({ ram_free: 120000, ram_largest_free_block: 60000 }), getBatteryCharge: () => 80 },
        runtime: { main: (f) => { principal = f; } },
        delay: (ms) => pasa(ms), now: () => t, gc: () => {}, console: { log: (m) => log.errores.push(String(m)) },
        random: (a, b) => b === undefined ? Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a)),
    };
    const ctx = vm.createContext(g);
    vm.runInContext("Date.now=function(){return " + (o.reloj === false ? "now()" : "1798160000000+now()") + "};", ctx);
    try {
        vm.runInContext('"use strict";' + fs.readFileSync(path.join(__dirname, "../../sd_files/apps_abismo", app), "utf8"), ctx, { filename: app });
        principal(); log.fin = "salida";
    } catch (e) { if (!e.sim) throw e; }
    log.files = files; log.ctx = ctx; log.t = t - 5000; log.pantalla = pantalla;
    return log;
}
module.exports = { simula, W, H };
