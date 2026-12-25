// ---- SONAR: radar de lo que emite cerca por WiFi, Bluetooth y Sub-GHz ----
// La distancia al centro es la potencia recibida. El angulo sale de la direccion del
// equipo: sirve para que cada punto quede fijo, no indica hacia donde esta.

var CX = 85, CY = 85, R = 80;
var TIPOS = [
    { n: "WiFi", c: CIAN, r: ramp([12, 48, 50], K_CIAN, 8) },
    { n: "Bluetooth", c: VIOLETA, r: ramp([36, 30, 62], K_VIOLETA, 8) },
    { n: "Sub-GHz", c: NARANJA, r: ramp([58, 40, 20], K_NARANJA, 8) }
];
var BARRIDO = ramp([4, 18, 26], [30, 130, 118], 12);
var ECO = ramp(K_FONDO, K_CIAN, 10);
var FILTROS = ["todo", "solo WiFi", "solo Bluetooth", "solo Sub-GHz"];

var puntos = [], elegido = "", filtro = 0, angulo = 0, tPing = -99999, turno = 0, nota = "";
var ultimoCuadro = 0;
var cfg = leeJson("sonar.json", {});
SONIDO = cfg.sonido !== false;

function busca(id) {
    for (var i = 0; i < puntos.length; i++) if (puntos[i].id === id) return puntos[i];
    return null;
}
function apunta(tipo, id, nombre, rssi, extra) {
    var p = busca(id);
    if (!p) {
        var h = hash(id);
        p = { t: tipo, id: id, a: (((h * 137) % 360) * Math.PI) / 180, luz: 1, rssi: rssi, hist: [] };
        puntos.push(p);
    }
    p.n = nombre;
    p.x = extra;
    p.fallos = 0;
    p.visto = now();
    p.hist.push(rssi);
    if (p.hist.length > 40) p.hist.shift();
    p.rssi = p.hist.length > 1 ? Math.round((p.rssi + rssi) / 2) : rssi;
    return p;
}
// Los que faltan en tres busquedas seguidas de su tipo se borran.
function envejece(tipo, desde) {
    var q = [];
    for (var i = 0; i < puntos.length; i++) {
        var p = puntos[i];
        if (p.t === tipo && p.visto < desde) p.fallos++;
        if (p.fallos < 3 || p.id === elegido) q.push(p);
    }
    q.sort(function (a, b) {
        return b.rssi - a.rssi;
    });
    for (var k = q.length - 1; k >= 0 && q.length > 60; k--) if (q[k].id !== elegido) q.splice(k, 1);
    puntos = q;
}
function pingWifi() {
    var t = now(), r = buscaWifi();
    if (!r) {
        nota = "sin redes WiFi";
        return;
    }
    for (var i = 0; i < r.length; i++) {
        apunta(0, r[i].MAC, r[i].SSID || "(red oculta)", r[i].RSSI, {
            canal: r[i].channel,
            seg: r[i].encryptionType === "OPEN" ? "abierta" : r[i].encryptionType.split("_PSK").join("").split("_").join("/")
        });
    }
    envejece(0, t);
}
function pingBle(seg) {
    var t = now(), r = buscaBle(seg);
    if (!r) {
        nota = "sin memoria para BT";
        return;
    }
    for (var i = 0; i < r.length; i++) {
        var a = r[i].address;
        apunta(1, a, sinNombre(r[i].name) ? "BT " + a.substring(9) : r[i].name, r[i].rssi, { rota: esRotativa(a) });
    }
    envejece(1, t);
}
function campo(s, k) {
    var i = s.indexOf(k);
    if (i < 0) return "";
    var j = s.indexOf("\n", i);
    return s.substring(i + k.length, j < 0 ? s.length : j).trim();
}
function pingRf() {
    var t = now();
    subghz.setFrequency(433.92);
    var s = "";
    try {
        s = subghz.read(2);
    } catch (e) {
        nota = "Sub-GHz no responde";
    }
    tCuadro = now();
    var pr = s ? campo(s, "Protocol:") : "";
    if (pr) {
        // Bruce no da la potencia de estas senales: el punto va siempre a media distancia.
        apunta(2, pr + campo(s, "Key:"), pr, -65, { bits: campo(s, "Bit:") });
    }
    // Un mando solo emite al pulsarlo: se deja un par de minutos.
    var q = [];
    for (var i = 0; i < puntos.length; i++) if (puntos[i].t !== 2 || t - puntos[i].visto < 120000) q.push(puntos[i]);
    puntos = q;
}

function visibles() {
    if (!filtro) return puntos;
    return puntos.filter(function (p) {
        return p.t === filtro - 1;
    });
}
function radio(p) {
    return Math.floor(R * limita((-p.rssi - 32) / 63, 0.1, 0.96));
}
function dibujaRadar(vis) {
    S.fill(FONDO);
    S.drawFillCircle(CX, CY, R, rgb(3, 16, 26));
    // Estela del barrido
    for (var i = 0; i < 12; i++) {
        var a = angulo - (11 - i) * 0.045;
        S.drawLine(CX, CY, Math.floor(CX + R * Math.cos(a)), Math.floor(CY + R * Math.sin(a)), BARRIDO[i]);
    }
    S.drawCircle(CX, CY, R, CIAN);
    S.drawCircle(CX, CY, 54, TENUE);
    S.drawCircle(CX, CY, 27, TENUE);
    S.drawLine(CX - R, CY, CX + R, CY, TENUE);
    S.drawLine(CX, CY - R, CX, CY + R, TENUE);
    for (var j = vis.length - 1; j >= 0; j--) {
        var p = vis[j], r = radio(p);
        var x = Math.floor(CX + r * Math.cos(p.a)), y = Math.floor(CY + r * Math.sin(p.a));
        var n = Math.floor(limita(0.35 + p.luz * 0.65 - p.fallos * 0.15, 0, 1) * 7);
        var tam = p.rssi > -55 ? 4 : p.rssi > -72 ? 3 : 2;
        S.drawFillCircle(x, y, tam, TIPOS[p.t].r[n]);
        if (p.id === elegido) {
            S.drawCircle(x, y, 8, BLANCO);
            S.drawLine(x - 12, y, x - 8, y, BLANCO);
            S.drawLine(x + 8, y, x + 12, y, BLANCO);
            S.drawLine(x, y - 12, x, y - 8, BLANCO);
            S.drawLine(x, y + 8, x, y + 12, BLANCO);
        }
    }
}
// Avanza el barrido segun el tiempo real y enciende los puntos por los que pasa.
function avanza(vis) {
    var t = now(), paso = limita(t - ultimoCuadro, 0, 120) * 0.0021;
    ultimoCuadro = t;
    var ini = angulo;
    angulo += paso;
    for (var i = 0; i < vis.length; i++) {
        var p = vis[i];
        p.luz *= 0.965;
        var a = p.a;
        while (a < ini) a += Math.PI * 2;
        if (a <= angulo) {
            p.luz = 1;
            if (p.id === elegido) pip(620 + (p.rssi + 100) * 14, 40);
        }
    }
    if (angulo > Math.PI * 2) angulo -= Math.PI * 2;
}
// Compara lo ultimo con lo anterior: >0 se acerca, <0 se aleja.
function tendencia(h) {
    var n = h.length;
    if (n < 4) return 0;
    var a = (h[n - 1] + h[n - 2]) / 2, b = 0, k = 0;
    for (var i = Math.max(0, n - 6); i < n - 2; i++) {
        b += h[i];
        k++;
    }
    var d = a - b / k;
    return d >= 4 ? 1 : d <= -4 ? -1 : 0;
}
function textoTendencia(d) {
    return d > 0 ? "se acerca" : d < 0 ? "se aleja" : "estable";
}
function colorTendencia(d) {
    return d > 0 ? NARANJA : d < 0 ? VIOLETA : GRIS;
}
function detalle(p) {
    if (p.t === 0) return "canal " + p.x.canal + " " + p.x.seg;
    if (p.t === 1) return p.x.rota ? "dirección rota" : "dirección fija";
    return p.x.bits ? p.x.bits + " bits" : "";
}
function panel(vis) {
    var x = 176, p = busca(elegido);
    if (!p) {
        txt("SONAR", x, 6, CIAN, 2);
        for (var i = 0; i < 3; i++) {
            var n = 0;
            for (var j = 0; j < puntos.length; j++) if (puntos[j].t === i) n++;
            var gris = filtro && filtro !== i + 1;
            S.drawFillCircle(x + 5, 48 + i * 21, 4, gris ? TENUE : TIPOS[i].c);
            txt(TIPOS[i].n, x + 16, 42 + i * 21, gris ? TENUE : BLANCO);
            txtR(n, W - 8, 42 + i * 21, gris ? TENUE : TIPOS[i].c);
        }
        txt(corta(nota, 17), x, 112, GRIS);
        txt("rueda: elegir", x, 136, GRIS);
        txt("clic: menú", x, 151, GRIS);
        return;
    }
    var l = lineas(p.n, 17);
    txt(l[0], x, 8, BLANCO);
    if (l[1]) txt(corta(l[1], 17), x, 22, BLANCO);
    txt(TIPOS[p.t].n, x, 40, TIPOS[p.t].c);
    txt(corta(detalle(p), 17), x, 54, GRIS);
    if (p.t === 2) {
        txt("visto hace " + hace(p.visto), x, 78, GRIS);
    } else {
        txt(p.rssi, x, 72, TIPOS[p.t].c, 2);
        txt("dBm", x + 54, 82, GRIS);
        barra(x, 100, 136, 8, (p.rssi + 95) / 60, TIPOS[p.t].c);
        txt(cercania(p.rssi), x, 113, BLANCO);
        if (p.fallos) txt("señal perdida", x, 128, ROJO);
        else {
            var d = tendencia(p.hist);
            txt(textoTendencia(d), x, 128, colorTendencia(d));
        }
        txt("clic: rastrear", x, 151, GRIS);
    }
}
function cuadro() {
    var vis = visibles();
    avanza(vis);
    dibujaRadar(vis);
    panel(vis);
}
// Onda que sale del centro justo antes de escuchar: durante la busqueda la imagen se congela.
function onda(texto, color) {
    for (var i = 1; i <= 7; i++) {
        cuadro();
        for (var k = 0; k < 3; k++) {
            var r = i * 11 - k * 9;
            if (r > 0) S.drawCircle(CX, CY, r, ECO[9 - k * 3]);
        }
        S.drawFillRoundRect(CX - 64, 146, 128, 19, 6, color);
        txtC(texto, CX, 150, FONDO);
        muestra();
    }
    pip(1250, 70);
}
function ping() {
    nota = "";
    // turno cuenta tambien con filtro: de el depende la pausa entre busquedas.
    var que = [0, 1, 0, 1, 2][turno++ % 5];
    if (filtro) que = filtro - 1;
    onda(que === 2 ? "433 MHz..." : TIPOS[que].n + "...", TIPOS[que].c);
    if (que === 0) pingWifi();
    else if (que === 1) pingBle(3);
    else pingRf();
    tPing = now();
    ultimoCuadro = now();
}
function mueve(g) {
    var vis = visibles(), i = -1;
    for (var k = 0; k < vis.length; k++) if (vis[k].id === elegido) i = k;
    var n = vis.length + 1;
    i = (((i + 1 + g) % n) + n) % n - 1;
    elegido = i < 0 ? "" : vis[i].id;
}

// Sigue un solo equipo y pita mas agudo cuanto mas fuerte llega.
function rastrea(p) {
    var falla = 0, c = TIPOS[p.t].c;
    p.hist = [p.rssi];
    esc();
    while (true) {
        for (var f = 0; f < 6; f++) {
            var d = tendencia(p.hist);
            S.fill(FONDO);
            S.drawFillRect(0, 0, W, 26, PANEL);
            txt(corta(p.n, 24), 10, 7, BLANCO);
            txtR(TIPOS[p.t].n, W - 10, 7, c);
            txt(falla ? "--" : p.hist[p.hist.length - 1], 10, 36, falla ? GRIS : c, 3);
            txt("dBm", 88, 58, GRIS);
            txt(falla ? "sin señal (" + falla + ")" : cercania(p.rssi), 130, 38, falla ? ROJO : BLANCO);
            if (!falla) txt(textoTendencia(d), 130, 56, colorTendencia(d));
            // Historial
            S.drawRect(10, 80, 300, 66, TENUE);
            S.drawLine(11, 113, 308, 113, TENUE);
            var px = 0, py = 0;
            for (var i = 0; i < p.hist.length; i++) {
                var x = 14 + i * 7, y = Math.floor(143 - 60 * limita((p.hist[i] + 95) / 65, 0, 1));
                if (i) {
                    S.drawLine(px, py, x, y, c);
                    S.drawLine(px, py + 1, x, y + 1, c);
                }
                px = x;
                py = y;
            }
            S.drawFillCircle(px, py, 2 + (f % 3), BLANCO);
            txt("botón lateral: volver", 10, 153, GRIS);
            muestra();
            if (esc()) return;
        }
        rueda();
        clic();
        var antes = p.visto;
        if (p.t === 0) pingWifi();
        else pingBle(1);
        lee();
        if (esc()) return;
        if (p.visto !== antes) {
            falla = 0;
            pip(420 + (p.rssi + 100) * 26, 70);
        } else falla++;
    }
}
function opciones() {
    var o = menu("Sonar", [
        "Buscar ahora",
        "Mostrar: " + FILTROS[filtro],
        "Sonido: " + (SONIDO ? "sí" : "no"),
        "Cómo se lee",
        "Salir"
    ]);
    if (o === 0) {
        tPing = -99999;
        tToque = -99999;
    }
    if (o === 1) {
        filtro = (filtro + 1) % 4;
        elegido = "";
        tPing = -99999;
        return opciones();
    }
    if (o === 2) {
        SONIDO = !SONIDO;
        cfg.sonido = SONIDO;
        guardaJson("sonar.json", cfg);
        return opciones();
    }
    if (o === 3) {
        aviso(
            "Cómo se lee",
            "Cuanto más cerca del centro, más fuerte llega la señal. La posición alrededor del círculo no es la dirección " +
                "real: una sola antena no puede saberla. Para encontrar algo, elígelo con la rueda, haz clic y camina: " +
                "el pitido sube cuando te acercas. Las señales Sub-GHz no traen potencia, por eso van a media distancia."
        );
    }
    return o === 4;
}

arranca(function () {
    ultimoCuadro = now();
    while (true) {
        // Mientras se usa la rueda no se lanza una busqueda, que congelaria la imagen.
        if (now() - tPing > (turno > 1 ? 9000 : 0) && now() - tToque > 3500) ping();
        cuadro();
        muestra();
        var g = rueda();
        if (g) mueve(g);
        if (esc()) {
            if (elegido) elegido = "";
            else return;
        }
        if (clic()) {
            var p = busca(elegido);
            if (p && p.t !== 2) {
                rastrea(p);
                tPing = now();
            } else if (!p && opciones()) return;
            ultimoCuadro = now();
        }
    }
});
