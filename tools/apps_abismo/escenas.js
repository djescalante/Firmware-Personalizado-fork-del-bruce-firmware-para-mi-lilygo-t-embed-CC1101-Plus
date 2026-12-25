// Entorno de radio inventado para las pruebas.
"use strict";
let semilla = 7;
const azar = () => (semilla = (semilla * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const r = (b) => b + Math.round((azar() - 0.5) * 6);
const red = (SSID, MAC, RSSI, channel, encryptionType) => ({ SSID, MAC, RSSI: r(RSSI), channel, encryptionType });
const disp = (name, address, rssi) => ({ name, address, rssi: r(rssi) });
const wifi = () => [
    red("Casa Abismo", "A4:2B:B0:11:22:33", -44, 6, "WPA2_PSK"), red("Casa Abismo 5", "A4:2B:B0:11:22:34", -52, 1, "WPA2_WPA3_PSK"),
    red("FibraVecino_8F2A", "10:5A:F7:0A:0B:0C", -71, 11, "WPA_WPA2_PSK"), red("Cafetería El Ancla", "C0:25:E9:77:12:01", -83, 3, "OPEN"),
    red("DIRECT-HP LaserJet", "3A:52:1A:90:80:70", -66, 6, "WPA2_PSK"), red("", "B8:27:EB:00:11:09", -78, 9, "WPA3_PSK"),
    red("TP-Link_44D0", "50:C7:BF:44:D0:11", -88, 13, "WPA2_PSK"),
];
const ble = () => [
    disp("Galaxy Watch6", "d4:3a:2c:10:20:30", -58), disp("<unknown>", "5b:11:0a:9c:4e:21", -67), disp("LG webOS TV", "64:e4:a5:01:02:03", -74),
    disp("<unknown>", "7e:90:33:aa:10:55", -81), disp("Mi Band 8", "f1:02:93:84:75:66", -49), disp("<unknown>", "c8:77:21:0d:3e:9f", -86),
];
module.exports = { wifi, ble, red, disp, azar };
