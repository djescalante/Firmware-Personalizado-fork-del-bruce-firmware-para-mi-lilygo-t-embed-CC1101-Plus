#!/usr/bin/env node
// Une src/comun.js con cada app y deja los scripts listos en sd_files/apps_abismo.
// Uso: node tools/apps_abismo/build.js
"use strict";
const fs = require("fs");
const path = require("path");
const raiz = path.join(__dirname, "..", "..");
const salida = path.join(raiz, "sd_files", "apps_abismo");
const apps = { "sonar.js": "Sonar.js", "guardian.js": "Guardian.js", "estacion.js": "Estacion.js", "mascota.js": "Mascota.js" };

// Fuente 8x12 del firmware; en el script cada fila va con el bit 0 a la izquierda (XBM).
const h = fs.readFileSync(path.join(raiz, "lib/TFT_eSPI/Fonts/fixed8x12.h"), "utf8");
const cuerpo = h.slice(h.indexOf("= {") + 3);
const bytes = [...cuerpo.replace(/\/\/.*$/gm, "").matchAll(/0x([0-9A-Fa-f]{2})/g)].map((m) => parseInt(m[1], 16));
if (bytes.length !== 191 * 12) throw new Error("fuente inesperada: " + bytes.length);
let chars = "";
for (let c = 0x21; c < 0x7f; c++) chars += String.fromCharCode(c);
chars += "áéíóúüñÁÉÍÓÚÜÑ¿¡°ºç";
const inv = (b) => { let r = 0; for (let i = 0; i < 8; i++) if (b & (1 << i)) r |= 128 >> i; return r; };
let hex = "";
for (const ch of chars) {
    const c = ch.charCodeAt(0);
    const i = c < 0x7f ? c - 0x20 : 95 + c - 0xa0;
    for (let j = 0; j < 12; j++) hex += inv(bytes[i * 12 + j]).toString(16).padStart(2, "0");
}
const comun = fs.readFileSync(path.join(__dirname, "src/comun.js"), "utf8")
    .replace("@@FONT_CHARS@@", () => chars.replace(/\\/g, "\\\\").replace(/"/g, '\\"'))
    .replace("@@FONT_HEX@@", () => hex);

fs.mkdirSync(salida, { recursive: true });
for (const [src, dst] of Object.entries(apps)) {
    const f = path.join(__dirname, "src", src);
    if (!fs.existsSync(f)) continue;
    const app = fs.readFileSync(f, "utf8");
    const js = "// Generado por tools/apps_abismo/build.js: no editar a mano.\n" + comun + "\n" + app;
    const limpio = app.replace(/\/\/.*$/gm, "").replace(/"(\\.|[^"\\])*"/g, '""');
    if (/\b(let|const|class)\b|=>|`/.test(limpio)) throw new Error(src + ": solo ES5");
    new Function('"use strict";' + js); // sintaxis en modo estricto
    fs.writeFileSync(path.join(salida, dst), js);
    console.log(dst, js.length, "bytes");
}
