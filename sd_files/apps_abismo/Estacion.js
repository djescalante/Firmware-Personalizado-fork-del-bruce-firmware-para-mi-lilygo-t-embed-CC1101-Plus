// Generado por tools/apps_abismo/build.js: no editar a mano.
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
    var chars = "!\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~áéíóúüñÁÉÍÓÚÜÑ¿¡°ºç";
    var hex = "000808080808080800080000002424240000000000000000000024247e247e242400000000083c0a0a1c28281e08000000444a2410100824542200000000000c12120c52225c00000008080800000000000000000020101008080810102000000004080810101008080400000024187e182400000000000000000008083e08080000000000000000000000001c0c020000000000003e0000000000000000000000000000081c080000404020100804020101000000182442424242422418000000080c0a08080808083e0000003c424240201804027e0000007e402010384040423c0000002030282422227e20200000007e02023a464040423c000000380402023a4642423c0000007e40201010080804040000003c4242423c4242423c0000003c4242625c4040201c0000000000081c080000081c0800000000081c0800001c0c0200004020100804081020400000000000007e00007e00000000000204081020100804020000003c42424020101000100000003c4242724a6a52023c00000018244242427e4242420000001e2242221e2242221e0000003c420202020202423c0000001e224242424242221e0000007e0202021e0202027e0000007e0202021e020202020000003c420202027242625c000000424242427e424242420000003e080808080808083e000000f8202020202020221c0000004222120a060a12224200000002020202020202027e0000004141635549494141410000004242464a52624242420000003c424242424242423c0000003e4242423e020202020000003c42424242424a523c4000003e4242423e0a1222420000003c4202023c4040423c0000007f080808080808080800000042424242424242423c0000004141222222141414080000004141414149494955220000004141221408142241410000004141221408080808080000007e402010080402027e0000003c040404040404043c0000000101020408102040400000001e101010101010101e0000000814220000000000000000000000000000000000007f00081000000000000000000000000000003c407c42625c0000000202023a464242463a0000000000003c420202423c0000004040405c624242625c0000000000003c427e02423c000000384404043e040404040000000000005c22221c023c423c000202023a46424242420000000008000c080808083e000000002000302020202022221c0002020222120e1222420000000c080808080808083e0000000000003749494949410000000000003a46424242420000000000003c424242423c0000000000003a4642463a020202000000005c6242625c404040000000003a44040404040000000000003c420c30423c0000000004043e040404443800000000000022222222225c000000000000222222141408000000000000414149495522000000000000422418182442000000000000424242625c40423c000000007e201008047e000000700808100c100808700000000808080808080808080000000e101008300810100e000000242a120000000000000000002010003c407c42625c0000001008003c427e02423c0000000804000c080808083e0000001008003c424242423c00000010080022222222225c00000014140022222222225c0000004c32003a46424242420000100800182442427e424200001008007e02021e02027e00001008003e08080808083e00001008003e41414141413e00001008004242424242423c00002424004242424242423c00002619004143454951614100000008000808040242423c0000000800080808080808080000001824241800000000000000000c12120c001e0000000000000000003c420202423c1008";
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
