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
