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
