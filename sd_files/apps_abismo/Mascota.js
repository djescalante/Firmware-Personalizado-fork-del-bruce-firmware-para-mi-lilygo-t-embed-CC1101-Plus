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

// ---- MASCOTA ABISAL: un pez que crece con las redes nuevas que encuentras ----
// Solo recuerda una huella de cada red, nunca su nombre ni su contrasena. No se conecta a nada.

var ETAPAS = [
    { n: "Huevo", min: 0 },
    { n: "Alevín", min: 5 },
    { n: "Pez linterna", min: 40 },
    { n: "Rape abisal", min: 150 },
    { n: "Dragón abisal", min: 400 },
    { n: "Leviatán", min: 1000 }
];
// Cada tipo de red es un alimento; el que mas come le da el color.
var COMIDA = [
    { n: "WiFi protegida", k: K_CIAN },
    { n: "Bluetooth", k: K_VIOLETA },
    { n: "WiFi abierta", k: K_NARANJA },
    { n: "WiFi con WPA3", k: [255, 226, 110] }
];
var CADA = 45000, MAXV = 3000;

function valida(o) {
    return o && o.vistos && o.vistos.length >= 0 && o.com && o.com.length === 4 ? o : null;
}
var m = valida(leeJson("mascota.json", null)) || valida(leeJson("mascota_copia.json", null));
var nuevo = !m;
if (!m) m = { nombre: "Abi", vistos: [], com: [0, 0, 0, 0], total: 0, sac: 60, ani: 70, nacio: 0, visto: 0, sonido: true };
SONIDO = m.sonido !== false;

function guarda() {
    if (enHora()) {
        m.visto = Date.now();
        if (!m.nacio) m.nacio = m.visto;
    }
    // Dos copias: si se va la luz a mitad de una escritura queda la otra.
    guardaJson("mascota_copia.json", m);
    return guardaJson("mascota.json", m);
}
// El tiempo apagado cansa poco y nunca la deja peor que dormida.
if (m.visto && enHora() && Date.now() > m.visto) {
    var fuera = (Date.now() - m.visto) / 60000;
    if (m.sac > 15) m.sac = Math.max(15, m.sac - fuera / 20);
    if (m.ani > 25) m.ani = Math.max(25, m.ani - fuera / 30);
}
function etapaDe(n) {
    var e = 0;
    for (var i = 0; i < ETAPAS.length; i++) if (n >= ETAPAS[i].min) e = i;
    return e;
}
function favorita() {
    var b = 0;
    for (var i = 1; i < 4; i++) if (m.com[i] > m.com[b]) b = i;
    return b;
}
var etapa = etapaDe(m.total);

// ---- Colores del pez ----
var piel = {};
function vistePez() {
    var k = COMIDA[favorita()].k;
    piel = {
        luz: mix(k, k, 0),
        lomo: mix(K_FONDO, k, 0.32),
        medio: mix(K_FONDO, k, 0.5),
        panza: mix(K_FONDO, k, 0.72),
        aleta: mix(K_FONDO, k, 0.42),
        halo: [mix(K_FONDO, k, 0.1), mix(K_FONDO, k, 0.2), mix(K_FONDO, k, 0.36)]
    };
}
vistePez();
var NEGRO = rgb(8, 12, 20);

// ---- Dibujo ----
var R = Math.floor, PI = Math.PI;
function tri(x0, y0, x1, y1, x2, y2, c) {
    var n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (var i = 0; i <= n; i++) S.drawLine(R(x0), R(y0), R(x1 + ((x2 - x1) * i) / n), R(y1 + ((y2 - y1) * i) / n), c);
}
function luz(x, y, r, vivo) {
    S.drawFillCircle(R(x), R(y), r + 7, piel.halo[0]);
    S.drawFillCircle(R(x), R(y), r + 4, piel.halo[vivo ? 1 : 0]);
    S.drawFillCircle(R(x), R(y), r + 2, piel.halo[vivo ? 2 : 1]);
    S.drawFillCircle(R(x), R(y), r, vivo ? BLANCO : piel.luz);
}
// Cuerpo por franjas: cx es el centro, d hacia donde mira (1 derecha), L largo, A medio alto.
function cuerpo(cx, cy, d, L, A, p, onda) {
    for (var i = 0; i < L; i += 2) {
        var u = i / L;
        var h = R(A * Math.pow(Math.sin(PI * Math.pow(0.03 + u * 0.95, p)), 0.8));
        if (h < 1) h = 1;
        var x = R(cx + d * (i - L / 2)), y = R(cy + onda * Math.sin(u * 4) * (1 - u));
        S.drawFillRect(x, y - h, 2, h, piel.lomo);
        S.drawFillRect(x, y, 2, h, piel.medio);
        if (h > 5) S.drawFillRect(x, y + h - R(h / 3), 2, R(h / 3), piel.panza);
    }
}
function ojo(x, y, r, duerme, d) {
    x = R(x);
    y = R(y);
    if (duerme) {
        S.drawLine(x - r, y, x + r, y, BLANCO);
        S.drawLine(x - r, y + 1, x + r, y + 1, BLANCO);
        return;
    }
    S.drawFillCircle(x, y, r, BLANCO);
    S.drawFillCircle(x + d * (r > 3 ? 2 : 1), y, Math.max(1, r - 2), NEGRO);
}
function cola(x, y, d, l, a, t) {
    var v = Math.sin(t / 130) * a * 0.35;
    tri(x, y, x - d * l, y - a + v, x - d * l * 0.55, y + v, piel.aleta);
    tri(x, y, x - d * l, y + a + v, x - d * l * 0.55, y + v, piel.aleta);
}
// boca: 0 cerrada, 1 abierta
function pez(e, cx, cy, d, t, boca, duerme) {
    var i, a, w = Math.sin(t / 260);
    if (e === 0) {
        a = R(w * 2);
        S.drawFillCircle(cx, cy, 26, piel.halo[0]);
        S.drawFillCircle(cx + a, cy, 20, piel.halo[1]);
        S.drawCircle(cx + a, cy, 20, piel.medio);
        S.drawFillCircle(cx + a, cy + 2, 11, piel.halo[2]);
        S.drawFillCircle(cx + a + 3, cy + R(Math.sin(t / 500) * 2), 7, piel.medio);
        ojo(cx + a + 6, cy, 3, (t >> 9) % 7 === 0, 1);
        S.drawLine(cx + a - 9, cy - 13, cx + a - 13, cy - 8, BLANCO);
        return;
    }
    if (e === 1) {
        cola(cx - d * 11, cy, d, 12, 8, t);
        cuerpo(cx, cy, d, 30, 9, 0.6, 1);
        ojo(cx + d * 7, cy - 2, 4, duerme, d);
        if (boca) S.drawFillCircle(cx + d * 14, cy + 3, 2, NEGRO);
        return;
    }
    if (e === 2) {
        cola(cx - d * 24, cy, d, 17, 13, t);
        tri(cx - d * 4, cy - 10, cx - d * 14, cy - 20, cx - d * 20, cy - 8, piel.aleta);
        cuerpo(cx, cy, d, 58, 14, 0.62, 2);
        tri(cx + d * 2, cy + 2, cx - d * 9, cy + 7 + R(w * 3), cx - d * 6, cy + 1, piel.aleta);
        for (i = 0; i < 6; i++)
            S.drawFillCircle(cx + d * (16 - i * 7), cy + 9 - (i > 3 ? (i - 3) * 2 : 0), (t >> 7) % 6 === i ? 2 : 1, (t >> 7) % 6 === i ? BLANCO : piel.luz);
        ojo(cx + d * 16, cy - 4, 5, duerme, d);
        if (boca) S.drawFillCircle(cx + d * 27, cy + 4, 4, NEGRO);
        else S.drawLine(cx + d * 27, cy + 4, cx + d * 20, cy + 5, NEGRO);
        return;
    }
    if (e === 3) {
        cola(cx - d * 26, cy, d, 18, 15, t);
        // Antena con el cebo de luz
        var lx = cx + d * (38 + R(w * 2)), ly = cy - 24 + R(Math.sin(t / 340) * 4);
        S.drawLine(cx + d * 8, cy - 20, cx + d * 18, cy - 38, piel.panza);
        S.drawLine(cx + d * 18, cy - 38, lx, ly, piel.panza);
        luz(lx, ly, 3, (t >> 9) % 3 > 0);
        tri(cx - d * 6, cy - 19, cx - d * 16, cy - 30, cx - d * 24, cy - 12, piel.aleta);
        cuerpo(cx, cy, d, 66, 25, 0.62, 1);
        a = boca ? 11 : 5;
        tri(cx + d * 4, cy + 9, cx + d * 32, cy + 6 - a, cx + d * 30, cy + 6 + a, NEGRO);
        for (i = 0; i < 5; i++) {
            var tx = cx + d * (13 + i * 4), q = (a * (9 + i * 4)) / 28;
            S.drawLine(tx, R(cy + 8 - q), tx, R(cy + 8 - q * 0.3), BLANCO);
            S.drawLine(tx + d * 2, R(cy + 8 + q), tx + d * 2, R(cy + 8 + q * 0.3), BLANCO);
        }
        ojo(cx + d * 13, cy - 9, 5, duerme, d);
        tri(cx - d * 6, cy + 5, cx - d * 18, cy + 13 + R(w * 4), cx - d * 16, cy + 2, piel.aleta);
        return;
    }
    // Dragon y leviatan: cuerpo de serpiente que ondula
    var gr = e === 5, n = gr ? 26 : 18, paso = gr ? 5 : 5, r0 = gr ? 15 : 9;
    for (i = n; i >= 0; i--) {
        var u = i / n, sx = R(cx - d * i * paso + d * (gr ? 48 : 34)), sy = R(cy + Math.sin(t / 300 - i * 0.42) * (3 + u * (gr ? 13 : 10)));
        var r = Math.max(2, R(r0 * (1 - u * 0.85)));
        if (i % 3 === 0 && i > 1) tri(sx, sy - r + 1, sx - d * 8, sy - r - (gr ? 9 : 5), sx - d * 5, sy - r + 1, piel.aleta);
        S.drawFillCircle(sx, sy, r, i % 2 ? piel.lomo : piel.medio);
        if (r > 4) S.drawFillCircle(sx, sy + R(r / 2), R(r / 2), piel.panza);
        if (i > 1 && i % 2 === 0) S.drawFillCircle(sx, sy, (t >> 6) % n === i || (t >> 6) % n === i + 1 ? 2 : 1, (t >> 6) % n >= i && (t >> 6) % n < i + 2 ? BLANCO : piel.luz);
    }
    var hx = cx + d * (gr ? 52 : 37), hy = cy + R(Math.sin(t / 300) * 3);
    a = boca ? (gr ? 13 : 9) : gr ? 5 : 3;
    var lj = gr ? 30 : 22;
    tri(hx - d * 4, hy - r0 + 2, hx + d * lj, hy - a, hx - d * 2, hy + 3, piel.lomo);
    tri(hx - d * 4, hy + r0 - 2, hx + d * (lj - 3), hy + a + 2, hx - d * 2, hy - 1, piel.medio);
    for (i = 1; i < 5; i++) {
        var z = hx + d * R((lj * (i + 0.6)) / 6);
        S.drawLine(z, hy - R((a * i) / 6), z, hy - R((a * i) / 6) + 4, BLANCO);
        S.drawLine(z - d * 2, hy + R((a * i) / 6) + 2, z - d * 2, hy + R((a * i) / 6) - 2, BLANCO);
    }
    ojo(hx + d * 3, hy - R(r0 / 2), gr ? 5 : 4, duerme, d);
    if (gr) {
        for (i = 0; i < 3; i++) tri(hx - d * (2 + i * 6), hy - r0 + 3, hx - d * (12 + i * 7), hy - r0 - 15 + i * 3, hx - d * (8 + i * 6), hy - r0 + 4, piel.panza);
        luz(hx + d * (lj - 2), hy - 20 + R(w * 3), 3, true);
        S.drawLine(hx + d * 6, hy - r0 + 5, hx + d * (lj - 2), hy - 20 + R(w * 3), piel.panza);
    } else {
        S.drawLine(hx + d * 8, hy + 7, hx + d * 12, hy + 21 + R(w * 3), piel.panza);
        luz(hx + d * 12, hy + 23 + R(w * 3), 2, (t >> 9) % 2 > 0);
    }
}

// ---- Mar ----
var agua = ramp([6, 38, 58], K_FONDO, 9), burbujas = [], nieve = [], algas = [];
(function () {
    var i;
    for (i = 0; i < 16; i++) nieve.push([random(0, 320), random(28, 150), 1 + (i % 3)]);
    for (i = 0; i < 7; i++) algas.push([i < 4 ? 8 + i * 13 : 262 + (i - 4) * 19, random(16, 38)]);
})();
var F_ARENA = rgb(10, 34, 42), F_ALGA = rgb(14, 74, 70), F_NIEVE = rgb(48, 86, 98), F_BURB = rgb(90, 150, 170);
function burbuja(x, y, r) {
    burbujas.push([x, y, r]);
    if (burbujas.length > 24) burbujas.shift();
}
function mar(t) {
    var i, j;
    for (i = 0; i < 9; i++) S.drawFillRect(0, 24 + i * 14, W, 14, agua[i]);
    for (i = 0; i < nieve.length; i++) {
        var f = nieve[i];
        f[1] += f[2] * 0.25;
        if (f[1] > 148) {
            f[1] = 26;
            f[0] = random(0, 320);
        }
        S.drawPixel(R(f[0] + Math.sin(t / 900 + i) * 5), R(f[1]), F_NIEVE);
    }
    S.drawFillRect(0, 148, W, H - 148, F_ARENA);
    for (i = 0; i < algas.length; i++) {
        var x = algas[i][0], y = 149, n = R(algas[i][1] / 7);
        for (j = 1; j <= n; j++) {
            var x2 = algas[i][0] + R(Math.sin(t / 700 + i + j * 0.7) * j * 1.2);
            S.drawLine(x, y, x2, y - 7, F_ALGA);
            S.drawLine(x + 1, y, x2 + 1, y - 7, F_ALGA);
            x = x2;
            y -= 7;
        }
    }
    for (i = burbujas.length - 1; i >= 0; i--) {
        var b = burbujas[i];
        b[1] -= 1 + b[2] * 0.3;
        if (b[1] < 28) burbujas.splice(i, 1);
        else S.drawCircle(R(b[0] + Math.sin(b[1] / 9) * 2), R(b[1]), b[2], F_BURB);
    }
}

// ---- Vida ----
var px = 160, py = 92, vx = 1, mx = 200, my = 90, tMeta = 0;
var platos = [], tBoca = 0, tFrase = 0, frase = "", tCaza = now() + 4000, turno = 0, tVida = now(), tGuarda = now(), mimo = 0, corazones = [];

function di(s, ms) {
    frase = s;
    tFrase = now() + (ms || 3500);
}
function dormida() {
    return etapa > 0 && m.sac < 10;
}
function come(p) {
    m.sac = limita(m.sac + (p.nueva ? 5 : 1.5), 0, 100);
    m.ani = limita(m.ani + (p.nueva ? 3 : 0.5), 0, 100);
    tBoca = now() + 220;
    pip(p.nueva ? 700 + p.tipo * 130 : 420, 45);
    for (var i = 0; i < 3; i++) burbuja(p.x + random(-5, 6), p.y, random(1, 4));
}
function prueba(id, tipo, texto) {
    var h = hash(id), nueva = m.vistos.indexOf(h) < 0;
    if (nueva) {
        m.vistos.push(h);
        if (m.vistos.length > MAXV) m.vistos.shift();
        m.com[tipo]++;
        m.total++;
    }
    return { nueva: nueva, tipo: tipo, texto: texto };
}
function caza() {
    var hallado = [], r, i, bt = turno % 2 === 1;
    turno++;
    di(bt ? "Olfatea Bluetooth..." : "Olfatea redes WiFi...", 60000);
    escena();
    muestra();
    if (bt) {
        r = buscaBle(3);
        for (i = 0; r && i < r.length; i++) {
            var d = r[i];
            if (sinNombre(d.name) && esRotativa(d.address)) continue;
            hallado.push(prueba("b" + d.address.toUpperCase(), 1, sinNombre(d.name) ? "un Bluetooth" : d.name));
        }
    } else {
        r = buscaWifi();
        for (i = 0; r && i < r.length; i++) {
            var c = "" + r[i].encryptionType;
            hallado.push(prueba("w" + r[i].MAC.toUpperCase(), c.indexOf("OPEN") >= 0 ? 2 : c.indexOf("WPA3") >= 0 ? 3 : 0, r[i].SSID || "red oculta"));
        }
    }
    var vacio = r ? "No encontró nada" : bt ? "El Bluetooth no responde" : "El WiFi no oye ninguna red";
    r = null;
    tCaza = now() + CADA;
    tVida = now();
    lee();
    var nuevas = 0;
    // Las nuevas primero; se animan como mucho 14.
    for (var v = 1; v >= 0; v--)
        for (i = 0; i < hallado.length; i++) {
            if ((hallado[i].nueva ? 1 : 0) !== v) continue;
            nuevas += v;
            if (platos.length >= 14) {
                m.sac = limita(m.sac + (v ? 5 : 1.5), 0, 100);
                continue;
            }
            var p = hallado[i];
            p.x = random(30, 290);
            p.y = 28 - platos.length * 5;
            p.fondo = random(50, 132);
            platos.push(p);
        }
    if (nuevas) {
        di(nuevas === 1 ? "¡Una red nueva!" : "¡" + nuevas + " redes nuevas!", 4000);
        guarda();
    } else di(hallado.length ? "Solo hay sabores conocidos" : vacio, 3000);
}
function crece() {
    var e = etapaDe(m.total);
    if (e <= etapa) return;
    var t0 = now(), vieja = etapa;
    for (var k = 0; k < 6; k++) pip(330 + k * 120, 70);
    while (now() - t0 < 2600) {
        var q = now() - t0;
        S.fill(FONDO);
        for (var i = 5; i > 0; i--) S.drawCircle(160, 85, R(((q / 9 + i * 34) % 170) + 4), piel.halo[i % 3]);
        pez((q >> 7) % 2 && q < 1900 ? vieja : q < 1300 ? vieja : e, 160, 85, 1, q, 0, false);
        muestra();
    }
    etapa = e;
    vistePez();
    pip(990, 160);
    m.ani = 100;
    guarda();
    di("¡Ahora es " + ETAPAS[e].n.toLowerCase() + "!", 6000);
}
function vive() {
    var t = now(), min = (t - tVida) / 60000;
    tVida = t;
    m.sac = limita(m.sac - min / 4, 0, 100);
    m.ani = limita(m.ani - min / 6, 0, 100);
    if (t - tGuarda > 300000) {
        guarda();
        tGuarda = t;
    }
    var i, meta = null;
    for (i = 0; i < platos.length; i++) {
        var p = platos[i];
        if (p.y < p.fondo) p.y += 1.2;
        if (p.y > 30 && (!meta || p.nueva > meta.nueva)) meta = p;
    }
    if (etapa === 0) {
        // El huevo absorbe la luz: la comida va hacia el.
        px = 160;
        py = 100;
        if (meta) {
            meta.x += (px - meta.x) * 0.12;
            meta.y += (py - meta.y) * 0.12;
        }
    } else if (dormida() && !meta) {
        my = 146;
        mx = px;
    } else if (meta) {
        mx = meta.x - vx * [0, 13, 26, 28, 52, 74][etapa];
        my = meta.y - [0, 0, 3, 6, 2, 2][etapa];
    } else if (t > tMeta) {
        mx = random(70, 250);
        my = random(58, 126);
        tMeta = t + random(2500, 6500);
    }
    if (etapa > 0) {
        var dx = (meta ? meta.x : mx) - px;
        if (Math.abs(dx) > 14) vx = dx > 0 ? 1 : -1;
        var ve = meta ? 0.16 : 0.03;
        px += limita((mx - px) * ve, -7, 7);
        py += limita((my - py) * ve, -5, 5);
        px = limita(px, 30, 290);
        py = limita(py, [48, 42, 48, 64, 46, 58][etapa], [136, 134, 128, 117, 118, 118][etapa]);
    }
    if (meta && Math.abs(meta.x - px) < [24, 20, 36, 40, 66, 88][etapa] && Math.abs(meta.y - py) < 16) {
        come(meta);
        if (meta.nueva) di("+1  " + corta(meta.texto, 26), 2200);
        platos.splice(platos.indexOf(meta), 1);
        if (!platos.length) crece();
    }
    if (random(0, 40) === 0 && etapa) burbuja(px + vx * 20, py, random(1, 3));
}
function acaricia(n) {
    mimo += n;
    m.ani = limita(m.ani + 1.2 * n, 0, 100);
    if (dormida()) m.sac = 10;
    corazones.push([px + random(-18, 19), py - 14, 0]);
    if (corazones.length > 8) corazones.shift();
    pip(520 + (mimo % 6) * 70, 35);
    for (var i = 0; i < 2; i++) burbuja(px + random(-20, 21), py + random(-8, 9), random(1, 4));
    if (now() > tFrase) di(["Le gusta", "Se enrosca de gusto", "Brilla un poco más", "Te reconoce"][R(mimo / 5) % 4], 1800);
}
function corazon(x, y) {
    S.drawFillCircle(x - 2, y, 2, ROJO);
    S.drawFillCircle(x + 2, y, 2, ROJO);
    tri(x, y + 6, x - 4, y + 1, x + 4, y + 1, ROJO);
}
function animoTexto() {
    if (etapa === 0) return "esperando nacer";
    if (dormida()) return "dormida de hambre";
    if (m.sac < 30) return "con hambre";
    if (m.ani < 30) return "aburrida";
    return m.ani > 75 && m.sac > 60 ? "radiante" : "tranquila";
}
function escena() {
    var t = now(), i;
    mar(t);
    for (i = 0; i < platos.length; i++) {
        var p = platos[i], k = COMIDA[p.tipo].k;
        if (p.y < 28) continue;
        if (p.nueva) S.drawFillCircle(R(p.x), R(p.y), 5, mix(K_FONDO, k, 0.35));
        S.drawFillCircle(R(p.x), R(p.y), p.nueva ? 3 : 1, mix(K_FONDO, k, p.nueva ? 1 : 0.6));
    }
    pez(etapa, R(px), R(py), vx, t, t < tBoca ? 1 : 0, dormida() || (t >> 7) % 32 === 0);
    if (dormida()) txt("z z", R(px) + 20, R(py) - 34 - ((t >> 9) % 3), GRIS);
    for (i = corazones.length - 1; i >= 0; i--) {
        var c = corazones[i];
        c[1] -= 1.5;
        if (++c[2] > 22) corazones.splice(i, 1);
        else corazon(R(c[0]), R(c[1]));
    }
    S.drawFillRect(0, 0, W, 24, PANEL);
    txt(corta(m.nombre, 10), 8, 6, BLANCO);
    txt(ETAPAS[etapa].n, 96, 6, piel.luz);
    txtR(m.total, 312, 6, piel.luz);
    // Barriga y animo
    barra(212, 5, 50, 6, m.sac / 100, m.sac < 30 ? ROJO : NARANJA);
    barra(212, 14, 50, 6, m.ani / 100, CIAN);
    if (t < tFrase) txtC(frase, 160, 153, BLANCO);
    else txtC(animoTexto(), 160, 153, GRIS);
}
function estado() {
    rueda();
    clic();
    esc();
    while (true) {
        var i, sig = ETAPAS[etapa + 1], b = ETAPAS[etapa].min, max = Math.max(1, m.com[favorita()]);
        S.fill(FONDO);
        S.drawFillRect(0, 0, W, 26, PANEL);
        txt(m.nombre + ", " + ETAPAS[etapa].n.toLowerCase(), 10, 7, piel.luz);
        for (i = 0; i < 4; i++) {
            var y = 33 + i * 18, c = mix(COMIDA[i].k, COMIDA[i].k, 0);
            txt(COMIDA[i].n, 10, y, BLANCO);
            barra(132, y + 2, 128, 8, m.com[i] / max, c);
            txtR(m.com[i], W - 10, y, c);
        }
        txt("Barriga " + R(m.sac) + "%   Ánimo " + R(m.ani) + "%", 10, 108, BLANCO);
        if (sig) {
            txt("Siguiente etapa: faltan " + (sig.min - m.total), 10, 126, GRIS);
            barra(10, 142, W - 20, 6, (m.total - b) / (sig.min - b), piel.luz);
        } else txt("Etapa final. El abismo es suyo.", 10, 126, GRIS);
        if (m.nacio && enHora()) txt("Edad: " + R((Date.now() - m.nacio) / 86400000) + " días", 10, 154, GRIS);
        txtR("clic: volver", W - 10, 154, GRIS);
        muestra();
        if (clic() || esc()) return;
    }
}
function opciones() {
    var o = menu(m.nombre, ["Volver", "Cazar ahora", "Estado", "Cambiar nombre", "Sonido: " + (SONIDO ? "sí" : "no"), "Cómo funciona", "Guardar y salir"]);
    if (o === 1) tCaza = 0;
    if (o === 2) estado();
    if (o === 3) {
        var n = keyboard.keyboard(m.nombre, 10, "Nombre");
        tSel = now();
        if (n) m.nombre = n;
        guarda();
    }
    if (o === 4) {
        SONIDO = m.sonido = !SONIDO;
        guarda();
        return opciones();
    }
    if (o === 5) ayuda();
    tVida = now();
    return o === 6;
}
function ayuda() {
    aviso("Cómo funciona",
        "Come señales. Cada red WiFi o Bluetooth que nunca había visto la hace crecer; las conocidas solo le quitan el hambre. " +
        "Llévala contigo a sitios nuevos. Busca sola cada 45 segundos y se queda quieta un momento mientras olfatea. " +
        "Gira la rueda para acariciarla y pulsa para el menú. Si pasa hambre se duerme, pero nunca muere. " +
        "Su color depende de lo que más come. No se conecta a ninguna red ni guarda sus nombres.");
}

arranca(
    function () {
        if (nuevo) {
            ayuda();
            guarda();
        }
        di("Hola, soy " + m.nombre, 3000);
        tVida = now();
        tCaza = now() + 2500;
        while (true) {
            vive();
            escena();
            muestra();
            var g = rueda();
            if (g) acaricia(Math.min(3, Math.abs(g)));
            if (clic() && opciones()) return;
            if (esc()) return;
            if (now() > tCaza && !platos.length && now() - tToque > 1500) caza();
        }
    },
    guarda
);
