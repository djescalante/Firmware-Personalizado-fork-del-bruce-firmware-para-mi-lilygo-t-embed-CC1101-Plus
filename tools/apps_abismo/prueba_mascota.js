"use strict";
module.exports = ({ simula, E, D, resume }) => {
    const K = "sd:/AppsAbismo/mascota.json", hex = (n) => ("0" + (n & 255).toString(16)).slice(-2);
    let n = 0;
    const wifi = () => E.wifi().concat(Array.from({ length: 5 }, () => { n++; return E.red("Red " + n, "aa:bb:cc:" + hex(n >> 16) + ":" + hex(n >> 8) + ":" + hex(n), -60, 6, n % 3 ? "WPA2_PSK" : "OPEN"); }));
    // Nace desde cero, con ayuda, mimos y menus
    let l = simula("Mascota.js", { dura: 400000, wifi, ble: E.ble, texto: "Kraken", teclas: [[3000, "s"], [100000, "n"], [100300, "n"], [100600, "p"], [30000, "s"], [31000, "n"], [31500, "n"], [32000, "s"], [34000, "s"], [35500, "s"], [36500, "n"], [37000, "n"], [37500, "n"], [38000, "s"], [395000, "e"], [396000, "e"]].sort((a, b) => a[0] - b[0]), fotos: [[1000, D + "/mascota0.png"], [5000, D + "/mascota1.png"], [33000, D + "/mascota3.png"], [101000, D + "/mascota2.png"]] });
    resume("mascota nace", l); const o = JSON.parse(l.files[K]); console.log("  ", o.nombre, o.total, o.com, "barriga", Math.round(o.sac), "vistos", o.vistos.length);
    if (o.nombre !== "Kraken" || o.total !== o.vistos.length || o.com.reduce((a, b) => a + b) !== o.total) throw new Error("cuentas");
    // Cada etapa y su evolucion
    [[38, 3], [148, 0], [398, 1], [998, 2]].forEach(([tot, f], i) => {
        const com = [0, 0, 0, 0]; com[f] = tot; n = 10000 * (i + 1);
        const files = { [K]: JSON.stringify({ nombre: "Kraken", vistos: Array.from({ length: tot }, (_, k) => k), com, total: tot, sac: 70, ani: 80, nacio: 0, visto: 0, sonido: true }) };
        l = simula("Mascota.js", { dura: 40000, wifi, ble: E.ble, files, fotos: [[2300, D + "/etapa" + i + "a.png"], [7500, D + "/etapa" + i + "b.png"], [38000, D + "/etapa" + i + "c.png"]] });
        resume("mascota etapa " + (i + 1) + "+", l);
    });
    // Tres dias apagada, sin nada que comer: duerme, no muere. Y un archivo roto recurre a la copia.
    const buena = JSON.stringify({ nombre: "Kraken", vistos: [1], com: [160, 0, 0, 0], total: 160, sac: 70, ani: 80, nacio: 1797000000000, visto: 1798160000000 - 3 * 86400000, sonido: false });
    l = simula("Mascota.js", { dura: 7200000, files: { [K]: '{"nombre":"Kr', "sd:/AppsAbismo/mascota_copia.json": buena }, wifi: () => [], ble: () => [], fotos: [[7000000, D + "/mascota4.png"]] });
    resume("mascota sin comer 2 h", l); const q = JSON.parse(l.files[K]); console.log("  ", q.nombre, q.total, "barriga", q.sac.toFixed(1), "animo", q.ani.toFixed(1));
};
