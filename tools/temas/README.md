# Temas Vigilia, Blueprint, Cyberpunk Neon y Solar Dawn

Genera las 17 pantallas de 320x140, el arranque animado y los colores de cada tema para la T-Embed CC1101.

- `menus.js`: nombres y subtítulos de los 17 menús. `iconos.js`: los iconos comunes y el tiburón.
- `vigilia.js`, `blueprint.js`, `neon.js`, `solar.js`: el dibujo y los colores de cada tema.

Para regenerar uno (necesita Node, Chrome, Python con Pillow y numpy):

1. `node render.js vigilia.js salida/vigilia`
2. `python pack.py salida/vigilia ../../sd_files/themes/Vigilia`

Los textos usan fuentes instaladas en Windows (Constantia, Candara, Bahnschrift, Teko y Quicksand). Si falta alguna, Chrome la cambia por otra y el resultado será distinto.

En un firmware sin la caché que comprueba el fondo y la imagen hay que borrar la carpeta `tmp` del tema al actualizarlo, o seguirá mostrando las imágenes viejas.
