// ---- Comun a todas las apps Abismo (lo pega build.js delante de cada una) ----
// Motor: mquickjs (ES5 estricto). Sin let/const ni flechas; los arrays crecen con push.

var DIR = "/AppsAbismo";

function rgb(r, g, b) {
    return ((r & 0xf8) << 8) | ((g & 0xfc) << 3) | (b >> 3);
}
function mix(a, b, t) {
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return rgb(
        Math.floor(a[0] + (b[0] - a[0]) * t),
        Math.floor(a[1] + (b[1] - a[1]) * t),
        Math.floor(a[2] + (b[2] - a[2]) * t)
    );
}
function ramp(a, b, n) {
    var r = [];
    for (var i = 0; i < n; i++) r.push(mix(a, b, i / (n - 1)));
    return r;
}

// Paleta del tema Abismo
var K_FONDO = [2, 9, 16];
var K_CIAN = [90, 245, 214];
var K_NARANJA = [255, 176, 58];
var K_VIOLETA = [190, 140, 255];
var K_ROJO = [255, 70, 80];
var FONDO = mix(K_FONDO, K_FONDO, 0);
var CIAN = mix(K_CIAN, K_CIAN, 0);
var NARANJA = mix(K_NARANJA, K_NARANJA, 0);
var VIOLETA = mix(K_VIOLETA, K_VIOLETA, 0);
var ROJO = mix(K_ROJO, K_ROJO, 0);
var BLANCO = rgb(232, 244, 248);
var GRIS = rgb(132, 164, 178);
var TENUE = rgb(24, 62, 78);
var PANEL = rgb(6, 26, 40);

// Todo se dibuja en un sprite del tamano de la pantalla y se envia de una vez.
var W = display.width();
var H = display.height();
var S = display.createSprite();

// ---- Texto 8x12 con tildes ----
var GLIFOS = {};
(function () {
    var chars = "@@FONT_CHARS@@";
    var hex = "@@FONT_HEX@@";
    for (var i = 0; i < chars.length; i++) {
        var g = new Uint8Array(12);
        for (var j = 0; j < 12; j++) g[j] = parseInt(hex.substring(i * 24 + j * 2, i * 24 + j * 2 + 2), 16);
        GLIFOS["c" + chars.charCodeAt(i)] = g;
    }
})();
var GRANDES = {};

function glifo(code) {
    return GLIFOS["c" + code] || GLIFOS.c63;
}
function glifoN(code, n) {
    var k = n + "_" + code;
    var g = GRANDES[k];
    if (g) return g;
    var src = glifo(code);
    g = new Uint8Array(n * 12 * n);
    for (var y = 0; y < 12 * n; y++) {
        var fila = src[Math.floor(y / n)];
        for (var x = 0; x < 8 * n; x++) {
            if (fila & (1 << Math.floor(x / n))) g[y * n + (x >> 3)] |= 1 << (x & 7);
        }
    }
    GRANDES[k] = g;
    return g;
}
// n = tamano: 1 (8x12), 2 (16x24), 3 (24x36)
function txt(s, x, y, c, n) {
    s = "" + s;
    n = n || 1;
    for (var i = 0; i < s.length; i++) {
        var k = s.charCodeAt(i);
        if (k !== 32) S.drawXBitmap(x, y, n === 1 ? glifo(k) : glifoN(k, n), 8 * n, 12 * n, c);
        x += 8 * n;
    }
    return x;
}
function txtC(s, cx, y, c, n) {
    txt(s, Math.floor(cx - ("" + s).length * 4 * (n || 1)), y, c, n);
}
function txtR(s, x, y, c, n) {
    txt(s, x - ("" + s).length * 8 * (n || 1), y, c, n);
}
function corta(s, n) {
    s = "" + s;
    return s.length <= n ? s : s.substring(0, n - 1) + ".";
}
// Parte un texto en lineas de n letras, por palabras.
function lineas(s, n) {
    var pal = ("" + s).split(" "), out = [], l = "";
    for (var i = 0; i < pal.length; i++) {
        var p = pal[i];
        while (p.length > n) {
            if (l) out.push(l);
            l = "";
            out.push(p.substring(0, n));
            p = p.substring(n);
        }
        if (!l) l = p;
        else if (l.length + 1 + p.length <= n) l += " " + p;
        else {
            out.push(l);
            l = p;
        }
    }
    if (l) out.push(l);
    return out;
}
function dos(n) {
    return (n < 10 ? "0" : "") + n;
}

// ---- Entradas: rueda, clic y boton lateral ----
// Bruce borra las pulsaciones no leidas a los 75 ms: hay que llamar a lee() a menudo.
var giro = 0, clics = 0, atras = 0, tSel = now() + 300, tEsc = 0, tToque = 0;

function lee() {
    if (keyboard.getNextPress()) {
        giro++;
        tToque = now();
    }
    if (keyboard.getPrevPress()) {
        giro--;
        tToque = now();
    }
    if (keyboard.getSelPress()) {
        if (now() - tSel > 280) {
            clics = 1;
            tToque = now();
        }
        tSel = now();
    }
    if (keyboard.getEscPress()) {
        if (now() - tEsc > 380) {
            atras = 1;
            tToque = now();
        }
        tEsc = now();
    }
}
function rueda() {
    var g = giro;
    giro = 0;
    return g;
}
function clic() {
    var c = clics;
    clics = 0;
    return c;
}
function esc() {
    var c = atras;
    atras = 0;
    return c;
}
function espera(ms) {
    var fin = now() + ms;
    do {
        lee();
        delay(8);
    } while (now() < fin);
}
// Envia el cuadro y lo deja en unos 20 por segundo.
var tCuadro = 0;
function muestra() {
    lee();
    S.pushSprite(0, 0);
    lee();
    var falta = 48 - (now() - tCuadro);
    espera(falta > 4 ? falta : 4);
    tCuadro = now();
}

// ---- Menu y avisos ----
function menu(titulo, items) {
    var sel = 0, top = 0, vis = 6;
    rueda();
    clic();
    esc();
    while (true) {
        var g = rueda();
        if (g) sel = (((sel + g) % items.length) + items.length) % items.length;
        if (sel < top) top = sel;
        if (sel >= top + vis) top = sel - vis + 1;
        S.fill(FONDO);
        S.drawFillRect(0, 0, W, 26, PANEL);
        txt(titulo, 10, 7, CIAN);
        txtR(sel + 1 + "/" + items.length, W - 10, 7, GRIS);
        for (var i = 0; i < vis && top + i < items.length; i++) {
            var y = 31 + i * 23, act = top + i === sel;
            if (act) S.drawFillRoundRect(6, y, W - 12, 21, 5, CIAN);
            txt(corta(items[top + i], 37), 14, y + 5, act ? FONDO : BLANCO);
        }
        muestra();
        if (clic()) return sel;
        if (esc()) return -1;
    }
}
function aviso(titulo, texto, color) {
    var l = lineas(texto, 37), top = 0, vis = 8;
    rueda();
    clic();
    esc();
    while (true) {
        top += rueda();
        if (top > l.length - vis) top = l.length - vis;
        if (top < 0) top = 0;
        S.fill(FONDO);
        S.drawFillRect(0, 0, W, 26, PANEL);
        txt(titulo, 10, 7, color || CIAN);
        for (var i = 0; i < vis && top + i < l.length; i++) txt(l[top + i], 10, 33 + i * 15, BLANCO);
        txtR(l.length > vis ? "rueda: más   clic: volver" : "clic: volver", W - 10, H - 15, GRIS);
        muestra();
        if (clic() || esc()) return;
    }
}

// ---- Archivos ----
var DISCO = "littlefs";
try {
    if (storage.spaceSDCard().total > 0) DISCO = "sd";
} catch (e) {}

function ruta(nombre) {
    return { fs: DISCO, path: DIR + "/" + nombre };
}
function leeJson(nombre, def) {
    try {
        var o = JSON.parse(storage.read(ruta(nombre)));
        return o ? o : def;
    } catch (e) {
        return def;
    }
}
function guardaJson(nombre, o) {
    try {
        return storage.write(ruta(nombre), JSON.stringify(o), "write");
    } catch (e) {
        return false;
    }
}
function anexa(nombre, cabecera, linea) {
    try {
        var hay = false;
        try {
            hay = storage.readdir({ fs: DISCO, path: DIR }).indexOf(nombre) >= 0;
        } catch (e) {}
        return storage.write(ruta(nombre), (hay ? "" : cabecera + "\n") + linea + "\n", "append");
    } catch (e2) {
        return false;
    }
}
function csv(s) {
    s = "" + s;
    // Un nombre de red puede empezar por = + - @ y Excel lo leeria como formula.
    var c = s.charAt(0);
    if (c === "=" || c === "+" || c === "-" || c === "@") s = "'" + s;
    return '"' + s.split('"').join('""') + '"';
}

// ---- Hora ----
// El reloj solo vale si Bruce lo ha puesto en hora; si no, se usa el tiempo encendido.
function enHora() {
    return Date.now() > 1600000000000;
}
function partes(ms) {
    var d = Math.floor(ms / 86400000), s = Math.floor((ms - d * 86400000) / 1000);
    var z = d + 719468, era = Math.floor(z / 146097), doe = z - era * 146097;
    var yoe = Math.floor(
        (doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365
    );
    var doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
    var mp = Math.floor((5 * doy + 2) / 153), m = mp < 10 ? mp + 3 : mp - 9;
    return {
        a: yoe + era * 400 + (m <= 2 ? 1 : 0),
        m: m,
        d: doy - Math.floor((153 * mp + 2) / 5) + 1,
        h: Math.floor(s / 3600),
        n: Math.floor(s / 60) % 60,
        s: s % 60
    };
}
function fecha() {
    if (!enHora()) return "encendido+" + Math.floor(now() / 1000) + "s";
    var p = partes(Date.now());
    return p.a + "-" + dos(p.m) + "-" + dos(p.d) + " " + dos(p.h) + ":" + dos(p.n) + ":" + dos(p.s);
}
function hace(ms) {
    var s = Math.floor((now() - ms) / 1000);
    if (s < 60) return s + " s";
    if (s < 3600) return Math.floor(s / 60) + " min";
    return Math.floor(s / 3600) + " h";
}

// ---- Sonido ----
var SONIDO = true, tSuena = 0;
function pip(f, ms) {
    if (!SONIDO) return;
    tSuena = Math.max(tSuena, now()) + ms + 150;
    audio.tone(f, ms, true);
}

// ---- Radios ----
// Las busquedas de Bruce bloquean el script. Antes de cada una se limpia la memoria del
// motor: si el recolector actuara a mitad de la busqueda podria perder la lista.
// Reglas medidas en el equipo (Bruce 3b342ec):
// - ble.stopAdvertise() tras una busqueda reinicia Bruce: el Bluetooth no se apaga nunca.
// - El WiFi se apaga antes de la primera busqueda (choca con la conexion automatica y da 0 redes)
//   y despues de cada una, porque con las dos radios encendidas casi no queda memoria.
var bleActivo = false, radioLista = false, tRadio = 0;

function sueltaWifi() {
    wifi.disconnect();
    tRadio = now();
}
function preparaRadio() {
    if (!radioLista) sueltaWifi();
    radioLista = true;
    // Un sonido a medias tambien ocupa memoria interna.
    while (now() - tRadio < 800 || now() < tSuena) espera(20);
    gc();
}
// Devuelve la lista, o null si la busqueda fallo (Bruce responde 0 redes cuando falla).
function buscaWifi() {
    var r = null;
    for (var i = 0; i < 2 && !r; i++) {
        preparaRadio();
        try {
            r = wifi.scan();
        } catch (e) {}
        if (r && !(r.length > 0)) r = null;
        sueltaWifi();
    }
    tCuadro = now();
    return r;
}
function buscaBle(seg) {
    preparaRadio();
    var m = device.getFreeHeapSize(), r = null;
    if (m.ram_largest_free_block < 16000 || m.ram_free < 24000) return null;
    try {
        bleActivo = true;
        r = ble.scan(seg);
    } catch (e) {}
    tCuadro = now();
    return r && r.length >= 0 ? r : null;
}
// Direcciones Bluetooth privadas (4x-7x): cambian solas cada pocos minutos.
function esRotativa(mac) {
    var c = mac.charAt(0);
    return c >= "4" && c <= "7";
}
function sinNombre(n) {
    return !n || n === "<unknown>";
}
function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) & 0xffffff;
    return h;
}
function limita(v, a, b) {
    return v < a ? a : v > b ? b : v;
}
function cercania(r) {
    return r >= -50 ? "muy cerca" : r >= -65 ? "cerca" : r >= -80 ? "a media distancia" : "lejos";
}
function barra(x, y, w, h, t, c) {
    S.drawFillRoundRect(x, y, w, h, 3, TENUE);
    var l = Math.floor(w * limita(t, 0, 1));
    if (l > 5) S.drawFillRoundRect(x, y, l, h, 3, c);
}

// ---- Arranque ----
// runtime.main deja el boton lateral para la app; sin el, Bruce cierra el script al pulsarlo.
function arranca(principal, limpieza) {
    runtime.main(function () {
        var fallo = null;
        try {
            principal();
        } catch (e) {
            if (("" + e).indexOf("Script exited") < 0) fallo = "" + e + " " + (e.stack || "");
        }
        try {
            if (limpieza) limpieza();
        } catch (e2) {}
        if (fallo) {
            console.log(fallo);
            aviso("La app se detuvo", fallo, ROJO);
        }
        if (bleActivo)
            aviso("Antes de seguir", "El Bluetooth queda encendido y ocupa memoria. Puedes abrir otra app Abismo, pero reinicia el equipo antes de usar los menús WiFi o Bluetooth de Bruce.", NARANJA);
        S.deleteSprite();
    });
}
