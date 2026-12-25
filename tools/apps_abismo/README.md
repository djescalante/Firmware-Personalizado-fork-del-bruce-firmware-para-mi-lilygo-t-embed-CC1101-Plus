# Apps Abismo

Fuentes de las apps de `sd_files/apps_abismo` (Sonar, Guardián, Estación, Mascota). Se ejecutan con el intérprete JavaScript de Bruce desde la SD y no ocupan espacio en el firmware.

- `node build.js` pega `src/comun.js` y la fuente 8x12 a cada app y comprueba que sea ES5.
- `node probar.js CARPETA [sonar|guardian|estacion|mascota]` las ejecuta en un simulador y guarda capturas. Imita la API de Bruce, no el motor mquickjs ni la velocidad del equipo.
- `prueba_estacion.js` contrasta los sensores con `rtl_433` si está instalado.
