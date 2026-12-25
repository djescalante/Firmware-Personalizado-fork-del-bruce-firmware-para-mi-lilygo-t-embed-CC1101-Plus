// ---- ESTACION SUB-GHZ: lee sensores de clima cercanos y guarda su historial ----
// Solo escucha. Formatos segun rtl_433: Nexus, Prologue, GT-WT02, inFactory, Acurite 606 y 592,
// LaCrosse TX141TH y TX141W, Bresser 3CH, mas mandos y sensores de alarma de 24 bits.

var FREC = [433.92, 315, 868.35, 915];
var cfg = leeJson("estacion.json", {});
if (!cfg.nombres) cfg.nombres = {};
if (cfg.frec === undefined) cfg.frec = 0;
SONIDO = cfg.sonido !== false;

var sens = [], sel = 0, capturas = 0, tInicio = now(), explorar = 0, mensaje = "";
var REG = "sensores.csv";

// ---- Integridad ----
function digesto8(b, n, gen, key) {
    var s = 0;
    for (var k = 0; k < n; k++)
        for (var i = 7; i >= 0; i--) {
            if ((b[k] >> i) & 1) s ^= key;
            key = key & 1 ? (key >> 1) ^ gen : key >> 1;
        }
    return s;
}
function digestoInv(b, n, gen, key) {
    var s = 0;
    for (var k = n - 1; k >= 0; k--)
        for (var i = 0; i < 8; i++) {
            if ((b[k] >> i) & 1) s ^= key;
            key = key & 128 ? ((key << 1) ^ gen) & 255 : (key << 1) & 255;
        }
    return s;
}
function crc(b, n, poli, bits) {
    var r = 0, alto = 128, p = bits === 4 ? poli << 4 : poli;
    for (var k = 0; k < n; k++) {
        r ^= b[k];
        for (var i = 0; i < 8; i++) r = r & alto ? ((r << 1) ^ p) & 255 : (r << 1) & 255;
    }
    return bits === 4 ? (r >> 4) & 15 : r;
}
function par(v) {
    var n = 0;
    for (; v; v >>= 1) n ^= v & 1;
    return n;
}
function octetos(s) {
    var b = [];
    for (var i = 0; i < s.length; i += 8) {
        var v = 0;
        for (var j = 0; j < 8; j++) v = v * 2 + (s.charAt(i + j) === "1" ? 1 : 0);
        b.push(v);
    }
    return b;
}
function signo12(v) {
    return v & 0x800 ? v - 4096 : v;
}
function lectura(m, id, ch, t, h, bat) {
    if (t < -45 || t > 75 || (h !== null && (h < 0 || h > 100))) return null;
    return { m: m, id: id, ch: ch, t: Math.round(t * 10) / 10, h: h, bat: bat };
}
// Una fila repetida "n" veces en la captura. esc: A y B distancia entre pulsos, P ancho de pulso, E mando.
function interpreta(escala, s, n) {
    var l = s.length, b = octetos(s), h;
    if (escala === "E") {
        if (l !== 24 || n < 3 || s.indexOf("1") < 0 || s.indexOf("0") < 0) return null;
        // Solo una huella de 16 bits: sirve para reconocerlo, no para copiarlo.
        return { m: "Mando/alarma", id: hash("m" + s) & 0xffff, ch: 0, t: null, h: null, bat: 1 };
    }
    if (escala === "A") {
        if (l < 36 || l > 37 || n < 3 || (b[3] & 0xf0) !== 0xf0) return null;
        if ((!b[0] && !b[2]) || (b[0] === 255 && b[2] === 255)) return null;
        h = ((b[3] & 15) << 4) | (b[4] >> 4);
        return lectura("Nexus", b[0], ((b[1] >> 4) & 3) + 1, signo12(((b[1] & 15) << 8) | b[2]) / 10, h ? h : null, b[1] >> 7);
    }
    if (escala === "B") {
        if (l === 32 || l === 33) {
            if (!(b[0] | b[1] | b[2] | b[3]) || digesto8(b, 3, 0x98, 0xf1) !== b[3]) return null;
            return lectura("Acurite 606", b[0], ((b[1] >> 4) & 3) + 1, signo12(((b[1] & 15) << 8) | b[2]) / 10, null, b[1] >> 7);
        }
        if (l === 37 && n >= 2 && (b[0] | b[1] | b[2] | b[3])) {
            var suma = 0;
            for (var i = 0; i < 4; i++) suma += (b[i] >> 4) + (b[i] & (i === 3 ? 14 : 15));
            if ((suma & 63) === ((b[3] & 1) << 5) + (b[4] >> 3)) {
                h = b[3] >> 1;
                return lectura("GT-WT02", b[0], ((b[1] >> 4) & 3) + 1, signo12(((b[1] & 15) << 8) | b[2]) / 10, h <= 10 ? 0 : h > 90 ? 100 : h, b[1] >> 7 ? 0 : 1);
            }
        }
        if ((l === 36 || l === 37) && n >= 4) {
            var tipo = b[0] >> 4;
            if (tipo !== 9 && tipo !== 5) return null;
            h = ((b[3] & 15) << 4) | (b[4] >> 4);
            return lectura("Prologue", ((b[0] & 15) << 4) | (b[1] >> 4), (b[1] & 3) + 1, signo12((b[2] << 4) | (b[3] >> 4)) / 10, h === 0xcc ? null : h, (b[1] >> 3) & 1);
        }
        if (l === 40 && b[4] & 15) {
            var c = [b[0], (b[1] & 15) | ((b[4] & 15) << 4), b[2], b[3]];
            if ((crc(c, 4, 3, 4) ^ (b[4] >> 4)) !== b[1] >> 4) return null;
            return lectura("inFactory", b[0], b[4] & 3, ((((b[2] << 4) | (b[3] >> 4)) - 900) / 10 - 32) / 1.8, (b[3] & 15) * 10 + (b[4] >> 4), (b[1] >> 2) & 1 ? 0 : 1);
        }
        return null;
    }
    // Ancho de pulso
    if (l === 56) {
        var t = 0;
        for (var k = 0; k < 6; k++) t += b[k];
        if ((t & 255) !== b[6] || par(b[2]) || par(b[3]) || par(b[4]) || par(b[5]) || (b[2] & 0x3f) !== 4) return null;
        h = b[3] & 127;
        return lectura("Acurite 592", ((b[0] & 63) << 8) | b[1], [3, 0, 2, 1][b[0] >> 6], (((b[4] & 127) << 7) + (b[5] & 127) - 1000) / 10, h === 127 ? null : h, (b[2] >> 6) & 1);
    }
    if (l === 64 || l === 65) {
        if (b[0] >> 3 !== 1 || crc(b, 8, 0x31, 8) || (b[3] & 15) !== 1) return null;
        return lectura("LaCrosse 141W", ((b[0] & 7) << 16) | (b[1] << 8) | b[2], (b[3] >> 4) & 3, (((b[4] << 4) | (b[5] >> 4)) - 500) / 10, ((b[5] & 15) << 8) | b[6], b[3] >> 7 ? 0 : 1);
    }
    if (l >= 40 && l <= 42) {
        var crudo = ((b[1] & 15) << 8) | b[2], canal = (b[1] >> 4) & 3, bat = b[1] >> 7 ? 0 : 1;
        if (b[0] && b[3] && digestoInv(b, 4, 0x31, 0xf4) === b[4]) return lectura("LaCrosse 141", b[0], canal, (crudo - 500) / 10, b[3], bat);
        if (canal && n >= 2 && ((b[0] + b[1] + b[2] + b[3]) & 255) === b[4]) return lectura("Bresser 3CH", b[0], canal, ((crudo - 900) / 10 - 32) / 1.8, b[3], bat);
    }
    return null;
}

// Recorre la captura una sola vez. Los bits van en tablas fijas para no llenar la memoria con el ruido.
var MAXB = 72;
var bufs = { A: new Uint8Array(MAXB), B: new Uint8Array(MAXB), P: new Uint8Array(MAXB), E: new Uint8Array(MAXB) };
function decodifica(sub) {
    var filas = {}, nA = 0, nB = 0, nP = 0, nE = 0, tot = 0;
    var bA = bufs.A, bB = bufs.B, bP = bufs.P, bE = bufs.E;
    function cierra(esc, buf, n) {
        if (esc === "E" ? n !== 24 : n < 32) return;
        var s = "";
        for (var i = 0; i < n; i++) s += buf[i];
        filas[esc + s] = (filas[esc + s] || 0) + 1;
    }
    function par2(m, g) {
        if (m >= 250 && m <= 950) {
            if (g >= 600 && g < 2700) {
                if (nA < MAXB) bA[nA++] = g < 1500 ? 0 : 1;
            } else {
                if (nA >= 32) cierra("A", bA, nA);
                nA = 0;
            }
            if (g >= 1400 && g < 6000) {
                if (nB < MAXB) bB[nB++] = g < 3100 ? 0 : 1;
            } else {
                if (nB >= 32) cierra("B", bB, nB);
                nB = 0;
            }
        } else {
            nA = 0;
            nB = 0;
        }
        var s = m + g;
        if (m >= 110 && m <= 640 && g >= 90 && g <= 640 && s >= 450 && s <= 960) {
            if (nP < MAXB) bP[nP++] = m > g ? 1 : 0;
            tot = s;
        } else {
            // El ultimo bit de la fila lleva pegado el silencio que separa las repeticiones.
            if (nP >= 32) {
                if (m <= 640 && g > 640 && nP < MAXB && tot) bP[nP++] = m > tot / 2 ? 1 : 0;
                cierra("P", bP, nP);
            }
            nP = 0;
        }
        if (s >= 650 && s <= 2700 && (m > g * 1.8 || g > m * 1.8)) {
            if (nE < MAXB) bE[nE++] = m > g ? 1 : 0;
        } else {
            if (nE === 24 && m < 800 && g > 3500) cierra("E", bE, nE);
            nE = 0;
        }
    }
    var i = sub.indexOf("RAW_Data:"), marca = 0, v = 0, neg = false, num = false, n = 0, c;
    if (i < 0) return [];
    var L = sub.length;
    for (; i <= L; i++) {
        c = i < L ? sub.charCodeAt(i) : 32;
        if (c >= 48 && c <= 57) {
            v = v * 10 + c - 48;
            num = true;
        } else if (c === 45) neg = true;
        else {
            if (num) {
                if (neg) {
                    if (marca) par2(marca, v);
                    marca = 0;
                } else marca += v;
                n++;
            }
            v = 0;
            neg = false;
            num = false;
        }
    }
    if (marca) par2(marca, 30000);
    else par2(0, 30000);
    var out = [], ks = Object.keys(filas);
    for (var k = 0; k < ks.length; k++) {
        var r = interpreta(ks[k].charAt(0), ks[k].substring(1), filas[ks[k]]);
        if (!r) continue;
        r.k = r.m + "-" + r.id + "-" + r.ch;
        var ya = false;
        for (var j = 0; j < out.length; j++) if (out[j].k === r.k) ya = true;
        if (!ya) out.push(r);
    }
    return out;
}

// ---- Registro ----
function nombre(s) {
    return cfg.nombres[s.k] || s.m;
}
function anota(r) {
    var s = null;
    for (var i = 0; i < sens.length; i++) if (sens[i].k === r.k) s = sens[i];
    if (!s) {
        s = { k: r.k, m: r.m, id: r.id, ch: r.ch, n: 0, hist: [], tHist: -999999, tLog: -999999, min: r.t, max: r.t };
        // El primer sitio para los de clima; los mandos, al final.
        if (r.t !== null) {
            var p = 0;
            while (p < sens.length && sens[p].t !== null) p++;
            sens.splice(p, 0, s);
        } else sens.push(s);
        if (sens.length > 30) sens.pop();
        pip(1200, 90);
    }
    s.t = r.t;
    s.h = r.h;
    s.bat = r.bat;
    s.n++;
    s.ult = now();
    if (r.t !== null) {
        if (r.t < s.min) s.min = r.t;
        if (r.t > s.max) s.max = r.t;
        if (now() - s.tHist >= 60000) {
            s.hist.push(r.t);
            if (s.hist.length > 70) s.hist.shift();
            s.tHist = now();
        }
    }
    if (now() - s.tLog >= 20000) {
        s.tLog = now();
        anexa(REG, "fecha,sensor,modelo,id,canal,temperatura_c,humedad,bateria_ok,frecuencia_mhz",
            csv(fecha()) + "," + csv(nombre(s)) + "," + csv(s.m) + "," + s.id + "," + s.ch + "," +
            (s.t === null ? "" : s.t.toFixed(1)) + "," + (s.h === null ? "" : s.h) + "," + s.bat + "," + FREC[cfg.frec]);
    }
}

// ---- Pantalla ----
function ondas(x, y, f, c) {
    for (var i = 0; i < 3; i++) if ((f >> 1) % 4 > i) S.drawCircle(x, y, 4 + i * 5, c);
    S.drawFillCircle(x, y, 2, c);
}
var cuadroN = 0;
function pinta(oyendo) {
    cuadroN++;
    S.fill(FONDO);
    S.drawFillRect(0, 0, W, 24, PANEL);
    txt(FREC[cfg.frec] + " MHz", 34, 6, NARANJA);
    ondas(16, 12, oyendo ? 6 : 0, oyendo ? NARANJA : GRIS);
    txtR(oyendo ? "escuchando" : "en pausa", W - 8, 6, oyendo ? CIAN : GRIS);
    if (!sens.length) {
        txtC("Esperando señales", 160, 46, BLANCO);
        txtC("Los sensores de clima emiten", 160, 74, GRIS);
        txtC("cada 30 a 60 segundos", 160, 90, GRIS);
        txtC(Math.floor((now() - tInicio) / 60000) + " min   " + capturas + " señales sin identificar", 160, 118, TENUE + 0x2104);
        txtC("botón lateral: menú", 160, 152, GRIS);
        return;
    }
    if (sel >= sens.length) sel = sens.length - 1;
    var s = sens[sel];
    txt(corta(nombre(s), 24), 10, 30, BLANCO);
    txtR(sel + 1 + "/" + sens.length, W - 10, 30, GRIS);
    if (s.t === null) {
        txt("Señal de 24 bits", 10, 56, NARANJA);
        txt("Mando, timbre o sensor de puerta", 10, 74, GRIS);
        txt("Vista " + s.n + (s.n === 1 ? " vez" : " veces") + ", hace " + hace(s.ult), 10, 92, GRIS);
    } else {
        var x = txt(s.t.toFixed(1), 10, 46, NARANJA, 3);
        txt("°C", x + 2, 50, NARANJA, 2);
        if (s.h !== null) {
            x = txt(s.h, 206, 46, CIAN, 3);
            txt("%", x + 2, 50, CIAN, 2);
        }
        txt("mín " + s.min.toFixed(1) + "  máx " + s.max.toFixed(1), 10, 86, GRIS);
        txtR((s.bat ? "" : "pila baja  ") + "hace " + hace(s.ult), W - 10, 86, s.bat ? GRIS : ROJO);
        grafica(s, 10, 103, 300, 44);
    }
    txt(explorar ? "rueda: sensor   clic: opciones" : "botón lateral: pausar y ver", 10, 154, GRIS);
}
function grafica(s, x, y, w, h) {
    S.drawFillRoundRect(x, y, w, h, 4, PANEL);
    if (s.hist.length < 2) {
        txtC("la gráfica crece cada minuto", x + w / 2, y + 16, TENUE + 0x2104);
        return;
    }
    var a = 999, b = -999, i;
    for (i = 0; i < s.hist.length; i++) {
        if (s.hist[i] < a) a = s.hist[i];
        if (s.hist[i] > b) b = s.hist[i];
    }
    if (b - a < 2) {
        a -= 1;
        b += 1;
    }
    var px = 0, py = 0;
    for (i = 0; i < s.hist.length; i++) {
        var X = x + 6 + Math.floor((i * (w - 12)) / Math.max(20, s.hist.length - 1));
        var Y = y + h - 5 - Math.floor(((h - 10) * (s.hist[i] - a)) / (b - a));
        S.drawLine(X, Y, X, y + h - 3, rgb(40, 40, 30));
        if (i) {
            S.drawLine(px, py, X, Y, NARANJA);
            S.drawLine(px, py + 1, X, Y + 1, NARANJA);
        }
        px = X;
        py = Y;
    }
    S.drawFillCircle(px, py, 3, BLANCO);
}
function renombra(s) {
    var n = keyboard.keyboard(nombre(s), 16, "Nombre del sensor");
    tSel = now();
    if (n) {
        cfg.nombres[s.k] = n;
        guardaJson("estacion.json", cfg);
    }
}
function opciones() {
    var s = sens[sel], it = ["Seguir escuchando"], q = ["seguir"];
    if (s) {
        it.push("Poner nombre: " + nombre(s));
        q.push("nombre");
    }
    it.push("Frecuencia: " + FREC[cfg.frec] + " MHz", "Sonido: " + (SONIDO ? "sí" : "no"), "Qué sensores lee", "Salir");
    q.push("frec", "sonido", "ayuda", "salir");
    var o = menu("Estación", it), a = o < 0 ? "seguir" : q[o];
    if (a === "nombre") renombra(s);
    if (a === "frec") {
        cfg.frec = (cfg.frec + 1) % FREC.length;
        guardaJson("estacion.json", cfg);
        return opciones();
    }
    if (a === "sonido") {
        cfg.sonido = SONIDO = !SONIDO;
        guardaJson("estacion.json", cfg);
        return opciones();
    }
    if (a === "ayuda") {
        aviso("Qué sensores lee",
            "Temperatura y humedad: Nexus, Prologue, GT-WT02, inFactory, Acurite 606 y 592, LaCrosse TX141 y Bresser 3CH. " +
            "Muchos sensores baratos usan uno de estos formatos aunque lleven otra marca. También cuenta mandos y sensores de " +
            "puerta de 24 bits, sin guardar nada que sirva para copiarlos. El historial queda en AppsAbismo/sensores.csv.");
    }
    explorar = 0;
    return a === "salir";
}
function escucha() {
    pinta(true);
    muestra();
    // Una sola llamada bloquea hasta 1 s; el boton lateral la corta al momento.
    gc();
    subghz.setFrequency(FREC[cfg.frec]);
    var s = "";
    try {
        s = subghz.readRaw(1);
    } catch (e) {}
    lee();
    if (s) {
        var r = decodifica(s);
        s = "";
        for (var i = 0; i < r.length; i++) anota(r[i]);
        if (!r.length) capturas++;
    }
    // Ventana corta para no perder la rueda ni el clic
    espera(120);
    if (atras || clics || giro) {
        explorar = now();
        atras = 0;
        clics = 0;
    }
}

arranca(
    function () {
        while (true) {
            if (!explorar) {
                escucha();
                continue;
            }
            pinta(false);
            muestra();
            var g = rueda();
            if (g && sens.length) sel = (((sel + g) % sens.length) + sens.length) % sens.length;
            if (clic() || (!sens.length && explorar)) {
                if (opciones()) return;
            } else if (esc()) {
                if (opciones()) return;
            } else if (now() - tToque > 12000) explorar = 0;
        }
    },
    function () {
        subghz.setFrequency(433.92);
    }
);
