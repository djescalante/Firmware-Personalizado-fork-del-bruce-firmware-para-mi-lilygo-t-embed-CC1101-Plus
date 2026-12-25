// Los 17 menús de Bruce, en el orden del carrusel: clave del tema, nombre y descripción.
exports.menus = [
 ['wifi','WiFi','redes · captura · defensa'],['ble','Bluetooth','escáner · rastreadores'],['rf','Sub-GHz','copiar · espectro · CC1101'],
 ['nrf','NRF24','espectro de 2,4 GHz'],['ir','Infrarrojo','mandos · leer · enviar'],['rfid','RFID / NFC','leer · guardar · emular'],
 ['gps','GPS','recorrido · mapa de redes'],['ethernet','Ethernet','equipos de la red'],['fm','Radio FM','emitir · espectro'],
 ['lora','LoRa','chat de largo alcance'],['files','Archivos','SD · interna · WebUI'],['interpreter','Scripts','programas en JavaScript'],
 ['clock','Reloj','hora · temporizador'],['connect','Conectar','enviar · recibir'],['wire','Cables','UART · I2C · SPI · JTAG'],
 ['others','Otros','QR · micrófono · USB'],['config','Ajustes','pantalla · sonido · sistema']];
exports.rng = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0; let t = s ^ s >>> 13; t = Math.imul(t, 3266489917); return ((t ^ t >>> 16) >>> 0) / 4294967296 };
exports.hex = h => [1,3,5].map(i => parseInt(h.substr(i,2),16));
exports.mix = (a,b,t) => '#' + exports.hex(a).map((v,i) => Math.round(v+(exports.hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
