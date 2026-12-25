// Señales inventadas de cada formato, con y sin ruido, y contraste con rtl_433 si esta instalado.
"use strict";
const fs = require("fs"), cp = require("child_process");
const bits = (v, n) => { let s = ""; for (let i = n - 1; i >= 0; i--) s += Math.floor(v / 2 ** i) % 2; return s; };
const t12 = (t) => bits(Math.round(t * 10) & 0xfff, 12);
const bytes = (s) => (s.match(/.{1,8}/g) || []).map((x) => parseInt(x.padEnd(8, "0"), 2));
const xor = (v) => bits(v, 8).split("1").length % 2 ? 0 : 1; // paridad
const dig8 = (b, g, k) => { let s = 0; for (const d of b) for (let i = 7; i >= 0; i--) { if ((d >> i) & 1) s ^= k; k = k & 1 ? (k >> 1) ^ g : k >> 1; } return s; };
const digR = (b, g, k) => { let s = 0; for (const d of b.slice().reverse()) for (let i = 0; i < 8; i++) { if ((d >> i) & 1) s ^= k; k = k & 128 ? ((k << 1) ^ g) & 255 : (k << 1) & 255; } return s; };
const crc8 = (b) => { let r = 0; for (const d of b) { r ^= d; for (let i = 0; i < 8; i++) r = r & 128 ? ((r << 1) ^ 0x31) & 255 : (r << 1) & 255; } return r; };
const crc4 = (b) => { let r = 0; for (const d of b) { r ^= d; for (let i = 0; i < 8; i++) r = r & 128 ? ((r << 1) ^ 0x30) & 255 : (r << 1) & 255; } return (r >> 4) & 15; };
const ppm = (s, m, a, b, fin, rep) => { const o = []; for (let i = 0; i < rep; i++) { for (const c of s) o.push([m, c === "1" ? b : a]); o.push([m, fin]); } return o; };
// Prologue, GT-WT02, 606 e inFactory: la fila termina en un pulso con silencio largo
const pwm = (s, c, l, sy, rep) => { const o = []; for (let i = 0; i < rep; i++) { for (let k = 0; k < 4; k++) o.push([sy, sy]); for (const x of s) o.push(x === "1" ? [l, c] : [c, l]); } o[o.length - 1][1] = 20000; return o; };
const T = [
    { n: "Nexus", v: [21.4, 47], p: () => ppm(bits(0xa5, 8) + "1001" + t12(21.4) + "1111" + bits(47, 8), 500, 1000, 2000, 4000, 10), d: 19 },
    { n: "Nexus", v: [-7.3, 81], p: () => ppm(bits(0x3c, 8) + "1010" + t12(-7.3) + "1111" + bits(81, 8), 500, 1000, 2000, 4000, 10), d: 19 },
    { n: "Prologue", v: [18.9, 55], p: () => ppm("1001" + bits(0x6b, 8) + "1001" + t12(18.9) + bits(55, 8), 500, 2000, 4000, 9000, 7), d: 3 },
    { n: "Acurite 606", v: [-12.6, null], p: () => { const s = bits(0x51, 8) + "1000" + t12(-12.6); return ppm(s + bits(dig8(bytes(s), 0x98, 0xf1), 8), 500, 2000, 4000, 9000, 6); }, d: 55 },
    { n: "GT-WT02", v: [24.8, 39], p: () => { const s = bits(0x91, 8) + "0001" + t12(24.8) + bits(39, 7); const n = (s + "0").match(/.{4}/g).reduce((a, x) => a + parseInt(x, 2), 0); return ppm(s + bits(n & 63, 6), 500, 2000, 4000, 9000, 6); }, d: 25 },
    { n: "inFactory", v: [22.2, 63], p: () => { const f = bits(Math.round((22.2 * 1.8 + 32) * 10 + 900), 12) + bits(6, 4) + bits(3, 4), st = "0000", ch = 1; const c = bytes(bits(0x7d, 8) + bits(ch, 4) + st + f.slice(0, 16)); const q = crc4(c) ^ 3; return [[1900, 1900], [1900, 1900], [500, 7500]].concat(ppm(bits(0x7d, 8) + bits(q, 4) + st + f + bits(ch, 4), 500, 2000, 4000, 16000, 6)); }, d: 91 },
    { n: "LaCrosse 141", v: [19.7, 58], p: () => { const s = bits(0xb4, 8) + "0001" + bits(19.7 * 10 + 500, 12) + bits(58, 8); return pwm(s + bits(digR(bytes(s), 0x31, 0xf4), 8), 208, 417, 833, 12); }, d: 73 },
    { n: "LaCrosse 141W", v: [16.1, 72], p: () => { const s = "00001" + bits(0x51234, 19) + "0001" + "0001" + bits(16.1 * 10 + 500, 12) + bits(72, 12); return pwm(s + bits(crc8(bytes(s)), 8), 208, 417, 833, 7); }, d: 73 },
    { n: "Bresser 3CH", v: [25.0, 44], p: () => { const s = bits(0xf4, 8) + "0010" + bits(Math.round((25 * 1.8 + 32) * 10 + 900), 12) + bits(44, 8); return pwm(s + bits(bytes(s).reduce((a, b) => a + b) & 255, 8), 250, 500, 750, 15); }, d: 52 },
    { n: "Acurite 592", v: [23.5, 41], p: () => { const e = (v) => v | (xor(v) << 7), r = 23.5 * 10 + 1000; const b = [0xc0 | 0x11, 0x5a, e(0x44), e(41), e(r >> 7), e(r & 127)]; return pwm(b.concat(b.reduce((a, x) => a + x) & 255).map((x) => bits(x, 8)).join(""), 220, 408, 620, 3); }, d: 40 },
    { n: "Mando/alarma", v: [null, null], p: () => { const s = bits(0x5a93c4, 24), o = []; for (let i = 0; i < 8; i++) { o.push([330, 10200]); for (const c of s) o.push(c === "1" ? [990, 330] : [330, 990]); } o.push([330, 20000]); return o; }, d: 30 },
];
module.exports = ({ simula, E, D, resume, que }) => {
    const tiembla = (p, j) => p.map(([m, g]) => [Math.round(m + (E.azar() - 0.5) * 2 * j), Math.round(g - (E.azar() - 0.5) * 2 * j)]);
    const ruido = (n) => Array.from({ length: n }, () => [30 + Math.floor(E.azar() ** 3 * 2500), 30 + Math.floor(E.azar() ** 3 * 5000)]);
    const sub = (p) => { const v = []; for (const [m, g] of p) v.push(m, -g); let s = "Filetype: Bruce SubGhz File\nVersion 1\nFrequency: 433920000\nPreset: 0\nProtocol: RAW\n"; for (let i = 0; i < v.length; i += 512) s += "RAW_Data: " + v.slice(i, i + 512).join(" ") + "\n"; return s; };
    const app = simula("Estacion.js", { dura: 50 }).ctx, dec = (p) => app.decodifica(sub(p));
    const hayRtl = cp.spawnSync("rtl_433", ["-V"]).status === 0;
    let mal = 0;
    for (const t of T) {
        const ok = (r) => r.length === 1 && r[0].m === t.n && r[0].t === t.v[0] && r[0].h === t.v[1];
        const limpio = dec(t.p());
        let con = 0; for (let i = 0; i < 200; i++) con += ok(dec(ruido(200).concat(tiembla(t.p(), 60), ruido(200)))) ? 1 : 0;
        let rtl = "";
        if (hayRtl) {
            const p = t.p(), f = D + "/s.ook"; fs.writeFileSync(f, ";pulse data\n;version 1\n;timescale 1us\n;ook " + p.length + " pulses\n" + p.map((x) => x.join(" ")).join("\n") + "\n;end\n");
            const out = cp.spawnSync("rtl_433", ["-R", String(t.d), "-r", f, "-F", "json", "-C", "si"]).stdout.toString().trim().split("\n")[0];
            try { const j = JSON.parse(out); rtl = [j.model, "id " + j.id, "ch " + j.channel, j.temperature_C, j.humidity, "bat " + j.battery_ok].join(" "); } catch (e) { rtl = "NO LO LEE"; }
        }
        if (!ok(limpio) || con < 190) mal++;
        console.log(ok(limpio) ? "bien" : "MAL ", t.n, JSON.stringify(limpio), "con ruido " + con + "/200", "| rtl_433:", rtl);
    }
    // Solo ruido: no debe inventar sensores. Y el peor tamano de captura.
    let falsos = 0; for (let i = 0; i < 3000; i++) falsos += dec(ruido(1000)).length;
    const t0 = process.hrtime.bigint(); dec(ruido(8192)); console.log("falsos en 3000 capturas de ruido:", falsos, "| captura llena ms:", Number(process.hrtime.bigint() - t0) / 1e6);
    // App completa
    const files = { "sd:/AppsAbismo/estacion.json": JSON.stringify({ nombres: { "Nexus-165-2": "Balcón" } }) };
    const raw = (ms) => {
        const s = Math.floor(ms / 1000), onda = 21 + 3 * Math.sin(s / 900);
        if (s % 50 < 2) return sub(ppm(bits(0xa5, 8) + "1001" + t12(onda) + "1111" + bits(47, 8), 500, 1000, 2000, 4000, 10));
        if (s % 67 < 2) return sub(T[6].p()); if (s > 300 && s < 303) return sub(T[10].p());
        return s % 5 ? "" : sub(ruido(300));
    };
    const h = 3600000;
    const l = simula("Estacion.js", { dura: h + 60000, raw, files, texto: "Sala", teclas: [[h, "e"], [h + 3000, "n"], [h + 5000, "n"], [h + 7000, "p"], [h + 9000, "s"], [h + 11000, "n"], [h + 12000, "s"], [h + 20000, "s"], [h + 21000, "p"], [h + 22000, "s"]], fotos: [[3000, D + "/estacion0.png"], [h - 1000, D + "/estacion1.png"], [h + 4000, D + "/estacion2.png"], [h + 6000, D + "/estacion3.png"], [h + 10000, D + "/estacion4.png"], [h + 14000, D + "/estacion5.png"]] });
    resume("estacion 1 h", l);
    const reg = l.files["sd:/AppsAbismo/sensores.csv"].trim().split("\n"); console.log("  registro:", reg.length, "lineas\n  " + reg.slice(0, 4).join("\n  ") + "\n  nombres:", l.files["sd:/AppsAbismo/estacion.json"], "frec:", l.frec);
    if (mal) { console.log("FALLAN", mal); process.exitCode = 1; }
};
