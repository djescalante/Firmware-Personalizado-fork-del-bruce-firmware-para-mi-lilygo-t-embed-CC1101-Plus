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

// ---- GUARDIAN: vigila el entorno y avisa de lo que cambia ----
// Solo escucha. Aprende primero lo que hay normalmente y despues compara.

var NIV = [
    { n: "Todo en calma", c: K_CIAN },
    { n: "Novedad", c: K_CIAN },
    { n: "Atención", c: K_NARANJA },
    { n: "ALERTA", c: K_ROJO }
];
var ARCHIVO = "guardian.json", REGISTRO = "guardian_registro.csv";
var RONDAS_APRENDER = 5, CADA = [12000, 25000, 60000];
var NOMBRE_CADA = ["cada 12 s", "cada 25 s", "cada minuto"];

// conocido: redes {bssid: [nombre, seguridad, potencia media, veces]}, bt {direccion: nombre}
var base = null;
var cfg = leeJson("guardian_ajustes.json", {});
SONIDO = cfg.sonido !== false;
if (cfg.luz === undefined) cfg.luz = true;
if (cfg.ritmo === undefined) cfg.ritmo = 1;

var eventos = [], sel = -1, nivel = 0, tRonda = -99999, rondas = 0, nWifi = 0, nBt = 0;
var visto = {}, ausente = {}, avisado = {}, extra = 0, inicio = now(), tNivel = 0, fase = 0;

// ---- Luz: el color se guarda en la configuracion de Bruce, asi que se devuelve al salir ----
function luzOriginal() {
    try {
        var c = parseInt(JSON.parse(storage.read({ fs: "littlefs", path: "/bruce.conf" })).ledColor, 16);
        return c >= 0 ? c : null;
    } catch (e) {
        return null;
    }
}
function pintaLuz(c) {
    led.setColor((c >> 16) & 255, (c >> 8) & 255, c & 255);
}
var luzEncendida = false;
if (cfg.luzPendiente !== undefined) {
    // La vez anterior se corto con la luz de alarma puesta.
    pintaLuz(cfg.luzPendiente);
    delete cfg.luzPendiente;
    guardaJson("guardian_ajustes.json", cfg);
}
function luz(rgb24) {
    if (!cfg.luz) return;
    if (!luzEncendida) {
        var o = luzOriginal();
        if (o === null) return;
        cfg.luzPendiente = o;
        guardaJson("guardian_ajustes.json", cfg);
        luzEncendida = true;
    }
    pintaLuz(rgb24);
}
function luzNormal() {
    if (!luzEncendida) return;
    pintaLuz(cfg.luzPendiente);
    delete cfg.luzPendiente;
    guardaJson("guardian_ajustes.json", cfg);
    luzEncendida = false;
}

// ---- Avisos ----
function alarma(niv, clave, titulo, texto) {
    if (avisado[clave]) return;
    avisado[clave] = 1;
    eventos.unshift({ niv: niv, clave: clave, t: titulo, x: texto, ms: now(), f: fecha() });
    if (eventos.length > 40) eventos.pop();
    // El aviso nuevo entra el primero: la seleccion sigue en el que estaba.
    if (sel >= 0) sel = sel + 1 < eventos.length ? sel + 1 : -1;
    anexa(REGISTRO, "fecha,nivel,aviso,detalle", csv(fecha()) + "," + csv(NIV[niv].n) + "," + csv(titulo) + "," + csv(texto));
    if (niv > nivel) {
        nivel = niv;
        if (niv === 2) luz(0xff9000);
        if (niv === 3) luz(0xff0010);
    }
    tNivel = now();
    if (niv === 1) pip(900, 90);
}
function calma() {
    nivel = 0;
    luzNormal();
}

function esAbierta(s) {
    return s === "OPEN" || s === "WEP";
}
// Fabricante: los tres primeros bytes, sin el bit de direccion local (los routers lo usan para sus redes extra).
function marca(mac) {
    var p = parseInt(mac.substring(0, 2), 16) & 0xfd;
    return p + mac.substring(2, 8).toUpperCase();
}

// ---- Aprendizaje ----
function onda(texto, color) {
    for (var i = 0; i < 6; i++) {
        fase += 2;
        pantalla(texto, color);
        muestra();
    }
}
function aprende() {
    base = { redes: {}, bt: {}, anon: 0, desde: fecha() };
    for (var r = 1; r <= RONDAS_APRENDER; r++) {
        for (var paso = 0; paso < 2; paso++) {
            for (var f = 0; f < 5; f++) {
                S.fill(FONDO);
                fase++;
                ojo(80, 84, K_CIAN);
                txt("Aprendiendo", 160, 24, CIAN, 1);
                txt("tu entorno", 160, 40, CIAN, 1);
                barra(160, 66, 146, 10, ((r - 1) * 2 + paso) / (RONDAS_APRENDER * 2), CIAN);
                txt(Object.keys(base.redes).length + " redes WiFi", 160, 86, BLANCO);
                txt(Object.keys(base.bt).length + " equipos BT", 160, 101, BLANCO);
                txt("Lo que haya ahora", 160, 128, GRIS);
                txt("se dará por bueno", 160, 142, GRIS);
                muestra();
                if (esc()) return false;
            }
            var l, i;
            if (paso === 0) {
                l = buscaWifi() || [];
                for (i = 0; i < l.length; i++) {
                    var w = base.redes[l[i].MAC];
                    if (!w) base.redes[l[i].MAC] = [l[i].SSID, l[i].encryptionType, l[i].RSSI, 1];
                    else {
                        w[2] = Math.round((w[2] * w[3] + l[i].RSSI) / (w[3] + 1));
                        w[3]++;
                    }
                }
            } else {
                l = buscaBle(4) || [];
                var anon = 0;
                for (i = 0; i < l.length; i++) {
                    if (esRotativa(l[i].address)) {
                        if (l[i].rssi >= -65) anon++;
                    } else base.bt[l[i].address] = sinNombre(l[i].name) ? "" : l[i].name;
                }
                if (anon > base.anon) base.anon = anon;
            }
        }
        if (r < RONDAS_APRENDER) espera(1200);
    }
    if (!Object.keys(base.redes).length && !Object.keys(base.bt).length) {
        aviso("Guardián", "No encontré ninguna red ni equipo Bluetooth. Revisa que las radios funcionen y vuelve a intentarlo.", NARANJA);
        return false;
    }
    guardaJson(ARCHIVO, base);
    visto = {};
    ausente = {};
    avisado = {};
    eventos = [];
    extra = 0;
    sel = -1;
    calma();
    pip(1300, 150);
    return true;
}

// ---- Vigilancia ----
function cuenta(k) {
    var v = visto[k];
    if (!v) v = visto[k] = { n: 0, ini: now(), ult: 0 };
    v.n++;
    v.ult = rondas;
    return v;
}
function revisaWifi(l) {
    var hay = {}, i, k;
    nWifi = l.length;
    for (i = 0; i < l.length; i++) {
        var a = l[i], b = base.redes[a.MAC];
        hay[a.MAC] = 1;
        if (b) {
            if (esAbierta(a.encryptionType) && !esAbierta(b[1])) {
                alarma(3, "seg" + a.MAC, "Tu red perdió la clave", (a.SSID || "(oculta)") + " aparecía con " + b[1] + " y ahora emite abierta desde la misma dirección " + a.MAC + ". Puede ser una copia: no te conectes.");
            }
            continue;
        }
        var misma = null, mismaMarca = false;
        if (a.SSID) {
            for (k in base.redes) {
                if (base.redes[k][0] === a.SSID) {
                    if (!misma || esAbierta(misma[1])) misma = base.redes[k];
                    if (marca(k) === marca(a.MAC)) mismaMarca = true;
                }
            }
        }
        if (misma) {
            if (esAbierta(a.encryptionType) && !esAbierta(misma[1])) {
                alarma(3, "clon" + a.MAC, "Posible red clonada", '"' + a.SSID + '" tiene clave, pero ha aparecido otra igual sin clave. Dirección ' + a.MAC + ", canal " + a.channel + ", " + a.RSSI + " dBm. No te conectes a ella.");
            } else if (!mismaMarca) {
                if (cuenta("w" + a.MAC).n >= 2)
                    alarma(2, "otro" + a.MAC, "Nombre repetido", '"' + a.SSID + '" emite también desde ' + a.MAC + ", de otro fabricante. Normal si añadiste un repetidor; si no, puede ser una copia.");
            } else base.redes[a.MAC] = [a.SSID, a.encryptionType, a.RSSI, 1];
        } else if (a.RSSI >= -62 && cuenta("w" + a.MAC).n >= 2) {
            alarma(1, "nueva" + a.MAC, "Red nueva cerca", (a.SSID || "(red oculta)") + ", canal " + a.channel + ", " + a.RSSI + " dBm, " + a.encryptionType + ". Dirección " + a.MAC + ".");
        }
    }
    // Redes fuertes y constantes que dejan de verse: corte de luz, averia o interferencia.
    for (k in base.redes) {
        var w = base.redes[k];
        if (w[2] < -68 || w[3] < RONDAS_APRENDER - 1) continue;
        if (hay[k]) {
            ausente[k] = 0;
            delete avisado["falta" + k];
        } else {
            ausente[k] = (ausente[k] || 0) + 1;
            if (ausente[k] === 4) alarma(2, "falta" + k, "Red desaparecida", '"' + (w[0] || k) + '" se veía siempre y lleva 4 búsquedas sin aparecer. Puede ser un corte, un fallo del router o una interferencia.');
        }
    }
}
function revisaBt(l) {
    var anon = 0, i;
    nBt = l.length;
    for (i = 0; i < l.length; i++) {
        var a = l[i];
        if (esRotativa(a.address)) {
            // Moviles y relojes cambian de direccion solos: solo se cuentan.
            if (a.rssi >= -65) anon++;
            continue;
        }
        if (base.bt[a.address] !== undefined) continue;
        var v = cuenta("b" + a.address), n = a.name;
        if (!sinNombre(n)) {
            if (v.n >= 2 && a.rssi >= -72) alarma(1, "bt" + a.address, "Bluetooth desconocido", n + ", " + a.rssi + " dBm (" + cercania(a.rssi) + "). Dirección " + a.address + ".");
        } else if (v.n >= 6 && now() - v.ini > 600000) {
            alarma(2, "bt" + a.address, "Equipo sin nombre", "Un equipo Bluetooth sin nombre lleva " + Math.floor((now() - v.ini) / 60000) + " min contigo: " + a.address + ", " + a.rssi + " dBm. Puede ser un rastreador: compruébalo en Bluetooth > Tracker Detect.");
        }
    }
    extra = anon > base.anon + 2 ? extra + 1 : 0;
    if (extra === 4) alarma(2, "anon" + Math.floor(rondas / 40), "Más gente de lo normal", "Hay " + anon + " equipos Bluetooth anónimos muy cerca; lo habitual aquí es " + base.anon + " como máximo.");
}
function ronda() {
    onda("Escuchando WiFi", K_CIAN);
    var l = buscaWifi();
    rondas++;
    if (l) revisaWifi(l);
    lee();
    onda("Escuchando BT", K_VIOLETA);
    l = buscaBle(3);
    if (l) revisaBt(l);
    // Olvida lo que no se ve hace rato
    var ks = Object.keys(visto);
    for (var i = 0; i < ks.length; i++) if (rondas - visto[ks[i]].ult > 20) delete visto[ks[i]];
    tRonda = now();
    if (nivel === 1 && now() - tNivel > 30000) nivel = 0;
}

// ---- Pantalla ----
// Un ojo de pez abisal que late; el color dice el estado.
function ojo(x, y, k) {
    var p = (Math.sin(fase * 0.14) + 1) / 2;
    for (var i = 0; i < 3; i++) {
        var r = 44 + i * 7 + Math.floor(p * 5);
        S.drawCircle(x, y, r, mix(k, K_FONDO, 0.35 + i * 0.22));
    }
    S.drawFillCircle(x, y, 40, mix(K_FONDO, k, 0.22));
    S.drawFillCircle(x, y, 29, mix(K_FONDO, k, 0.5));
    S.drawFillCircle(x, y, 20, mix(K_FONDO, k, 0.95));
    var dx = Math.floor(9 * Math.sin(fase * 0.045)), dy = Math.floor(4 * Math.sin(fase * 0.031));
    S.drawFillCircle(x + dx, y + dy, 11, FONDO);
    S.drawFillCircle(x + dx - 4, y + dy - 4, 3, BLANCO);
}
function duracion(ms) {
    var m = Math.floor(ms / 60000);
    return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min";
}
function pantalla(texto, color) {
    var k = NIV[nivel].c;
    S.fill(nivel === 3 && Math.floor(fase / 6) % 2 ? mix(K_FONDO, K_ROJO, 0.28) : FONDO);
    ojo(76, 72, k);
    txtC(nivel === 3 ? "ALERTA" : NIV[nivel].n, 76, 138, mix(k, k, 0));
    txtC(texto || "vigilando", 76, 154, texto ? mix(color, color, 0) : GRIS);
    var x = 156;
    txt("WiFi " + nWifi, x, 7, CIAN);
    txt("BT " + nBt, x + 68, 7, VIOLETA);
    txtR(duracion(now() - inicio), W - 6, 7, GRIS);
    S.drawFillRect(x, 23, W - x - 6, 1, TENUE);
    if (!eventos.length) {
        txt("Sin avisos", x, 40, BLANCO);
        txt("Te avisaré si algo", x, 64, GRIS);
        txt("cambia por aquí.", x, 79, GRIS);
    }
    var top = sel > 3 ? sel - 3 : 0;
    for (var i = 0; i < 4 && top + i < eventos.length; i++) {
        var e = eventos[top + i], y = 28 + i * 30, act = top + i === sel, c = NIV[e.niv].c;
        if (act) S.drawFillRoundRect(x - 4, y - 1, W - x, 29, 4, PANEL);
        S.drawFillRect(x - 1, y + 2, 3, 23, mix(c, c, 0));
        txt(corta(e.t, 19), x + 6, y + 1, act ? BLANCO : GRIS);
        txt("hace " + hace(e.ms), x + 6, y + 14, mix(K_FONDO, c, 0.7));
    }
    txt(sel >= 0 ? "clic: ver y decidir" : "clic: menú", x, 154, GRIS);
}
function confia(e) {
    // Lo que se marca como de confianza pasa a formar parte de lo normal.
    var k = e.clave, i = k.indexOf(":") - 2;
    if (i > 0) {
        var mac = k.substring(i);
        if (k.substring(0, 2) === "bt") base.bt[mac] = "";
        else if (k.substring(0, 5) === "falta") delete base.redes[mac];
        else {
            var l = buscaWifi() || [];
            for (var j = 0; j < l.length; j++) if (l[j].MAC === mac) base.redes[mac] = [l[j].SSID, l[j].encryptionType, l[j].RSSI, 1];
        }
        guardaJson(ARCHIVO, base);
    }
}
function verEvento() {
    var e = eventos[sel];
    aviso(e.t, e.x + " [" + e.f + "]", mix(NIV[e.niv].c, NIV[e.niv].c, 0));
    var o = menu(corta(e.t, 26), ["Entendido", "Es de confianza", "Volver"]);
    if (o === 1) confia(e);
    if (o === 0 || o === 1) {
        eventos.splice(sel, 1);
        sel = -1;
        var m = 0;
        for (var i = 0; i < eventos.length; i++) if (eventos[i].niv > m) m = eventos[i].niv;
        if (m < nivel) calma();
        nivel = m > 1 ? m : 0;
        if (nivel === 2) luz(0xff9000);
        if (nivel === 3) luz(0xff0010);
    }
}
function opciones() {
    var o = menu("Guardián", [
        "Revisar ahora",
        "Silenciar y borrar avisos",
        "Aprender de nuevo el entorno",
        "Buscar " + NOMBRE_CADA[cfg.ritmo],
        "Sonido: " + (SONIDO ? "sí" : "no"),
        "Luz: " + (cfg.luz ? "sí" : "no"),
        "Qué vigila",
        "Salir"
    ]);
    if (o === 0) {
        tRonda = -99999;
        tToque = -99999;
    }
    if (o === 1) {
        eventos = [];
        sel = -1;
        calma();
    }
    if (o === 2 && !aprende()) base = leeJson(ARCHIVO, null);
    if (o === 3) cfg.ritmo = (cfg.ritmo + 1) % 3;
    if (o === 4) cfg.sonido = SONIDO = !SONIDO;
    if (o === 5) {
        luzNormal();
        cfg.luz = !cfg.luz;
    }
    if (o >= 3 && o <= 5) {
        guardaJson("guardian_ajustes.json", cfg);
        return opciones();
    }
    if (o === 6) {
        aviso(
            "Qué vigila",
            "Rojo: una red conocida aparece sin clave, señal de una copia. Naranja: el mismo nombre desde otro fabricante, una red " +
                "tuya que desaparece, un Bluetooth sin nombre que lleva 10 min contigo o muchos equipos anónimos. Celeste: redes " +
                "y equipos nuevos. Mira solo WiFi de 2,4 GHz y mientras busca no ve lo que pasa entre dos búsquedas."
        );
    }
    return o === 7;
}

arranca(
    function () {
        base = leeJson(ARCHIVO, null);
        if (!base || !base.redes || !base.bt) {
            if (!aprende()) return;
        }
        while (true) {
            fase++;
            pantalla();
            muestra();
            // La alarma suena hasta que se atiende: rapida el primer minuto en rojo, despues mas espaciada.
            if (nivel === 3 && fase % (now() - tNivel < 60000 ? 16 : 208) === 0) pip(fase % 32 ? 1500 : 1100, 180);
            if (nivel === 2 && fase % 400 === 20) pip(1000, 160);
            var g = rueda();
            if (g && eventos.length) {
                sel += g;
                if (sel < -1) sel = eventos.length - 1;
                if (sel >= eventos.length) sel = -1;
            }
            if (clic()) {
                if (sel >= 0 && eventos[sel]) verEvento();
                else if (opciones()) return;
                if (!base) return;
            }
            if (esc()) {
                if (sel >= 0) sel = -1;
                else if (menu("¿Dejar de vigilar?", ["Seguir vigilando", "Salir"]) === 1) return;
            }
            if (now() - tRonda > CADA[cfg.ritmo] && now() - tToque > 5000) ronda();
        }
    },
    function () {
        luzNormal();
    }
);
