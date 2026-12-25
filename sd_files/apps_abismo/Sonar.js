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
