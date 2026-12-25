"use strict";
const { simula } = require("./sim"), E = require("./escenas"), fs = require("fs");
const D = process.argv[2] || "/tmp"; fs.mkdirSync(D, { recursive: true });
const que = process.argv[3];
const resume = (n, l) => console.log(n, "fin:", l.fin, "t:", l.t, "cuadros:", l.cuadros, "maxOps:", l.maxOps, "tonos:", l.tonos, "escaneos:", l.escaneos, "errores:", l.errores, "archivos:", Object.keys(l.files).join(" "));
if (!que || que === "sonar") {
    const rf = (t) => (t < 60000 ? "Filetype: Bruce\nFrequency: 433920000\nPreset: X\nProtocol: Princeton\nBit: 24\nKey: 00 11 22\nTE: 300\n" : "");
    let l = simula("Sonar.js", { dura: 70000, wifi: E.wifi, ble: E.ble, rf, teclas: [[60000, "n"], [60200, "n"], [60500, "n"]], fotos: [[4500, D + "/sonar0.png"], [58000, D + "/sonar1.png"], [62000, D + "/sonar2.png"]] });
    resume("sonar", l);
    let n = 0;
    l = simula("Sonar.js", { dura: 90000, wifi: () => { n++; return [E.red("Casa Abismo", "A4:2B:B0:11:22:33", -88 + n * 3, 6, "WPA2_PSK")]; }, teclas: [[9000, "n"], [9500, "s"], [58000, "e"], [59500, "e"]], fotos: [[45000, D + "/sonar3.png"]] });
    resume("sonar rastreo", l);
    l = simula("Sonar.js", { dura: 60000, wifi: E.wifi, teclas: [[12000, "s"], [12600, "n"], [13500, "n"], [14000, "n"], [14500, "s"], [16500, "s"], [18000, "p"], [18600, "s"], [19000, "e"], [20000, "e"]], fotos: [[13800, D + "/sonar4.png"], [15800, D + "/sonar5.png"]] });
    resume("sonar menu", l);
}
module.exports = { simula, E, D, resume, que };
for (const f of ["guardian", "estacion", "mascota"]) if (fs.existsSync(__dirname + "/prueba_" + f + ".js") && (!que || que === f)) require("./prueba_" + f + ".js")(module.exports);
