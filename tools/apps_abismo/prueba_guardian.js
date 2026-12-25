"use strict";
module.exports = ({ simula, E, D, resume }) => {
    const conf = { "littlefs:/bruce.conf": '{"ledColor":"c896","ledBright":40}' };
    const avisos = (l) => (l.files["sd:/AppsAbismo/guardian_registro.csv"] || "").split("\n").slice(1, -1).map((s) => s.split('","').slice(1, 3).join(" / "));
    // 1. Aprende y no avisa de nada si nada cambia (una hora).
    let l = simula("Guardian.js", { dura: 3600000, wifi: E.wifi, ble: E.ble, files: { ...conf }, fotos: [[20000, D + "/guardian0.png"], [70000, D + "/guardian1.png"]] });
    resume("guardian calma 1 h", l); console.log("  avisos:", avisos(l));
    const f = l.files;
    // 2. Copia abierta, repetidor ajeno, red caida, BT con y sin nombre, y ruido de direcciones rotativas.
    const wifi = (t) => { const w = E.wifi().filter((x) => !(t > 200000 && x.SSID === "Casa Abismo 5")); if (t > 60000) w.push(E.red("Casa Abismo", "02:11:22:AA:BB:CC", -50, 6, "OPEN")); if (t > 90000) w.push(E.red("FibraVecino_8F2A", "00:C0:CA:01:01:01", -60, 6, "WPA2_PSK"), E.red("iPhone de Ana", "9A:00:11:22:33:44", -48, 6, "WPA2_PSK")); return w; };
    let n = 0;
    const ble = (t) => { const b = E.ble(); b.push(E.disp("<unknown>", "5" + (n++ % 10) + ":aa:bb:cc:dd:ee", -50)); if (t > 60000) b.push(E.disp("<unknown>", "e1:22:33:44:55:66", -60), E.disp("JBL Flip 6", "28:fa:19:00:00:01", -55)); return b; };
    l = simula("Guardian.js", { dura: 1000000, wifi, ble, files: { ...f }, fotos: [[88000, D + "/guardian2.png"], [700000, D + "/guardian3.png"], [901200, D + "/guardian4.png"], [903000, D + "/guardian5.png"], [905500, D + "/guardian6.png"]], teclas: [[900000, "n"], [902000, "s"], [904500, "s"], [906500, "n"], [907000, "s"]] });
    resume("guardian ataques", l); console.log("  avisos:", avisos(l)); console.log("  luz:", JSON.stringify(l.led));
};
