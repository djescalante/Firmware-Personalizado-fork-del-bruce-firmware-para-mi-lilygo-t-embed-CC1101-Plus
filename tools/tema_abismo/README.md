# Tema Abismo

Genera `sd_files/themes/Abismo`: 17 pantallas de 320x140, el arranque animado y los colores para la T-Embed CC1101.

1. Copiar aquí `saira-condensed-latin-{500,600,700}-normal.woff2`, de `npm pack @fontsource/saira-condensed` (licencia OFL).
2. `mkdir -p /tmp/abismo && node render.js /tmp/abismo` (necesita Playwright con Chromium)
3. `python3 pack.py /tmp/abismo ../../sd_files/themes/Abismo` (necesita Pillow y numpy)
4. `python3 sim.py ../.. ../../sd_files/themes/Abismo preview.png` simula la pantalla.

Bruce guarda una copia de cada PNG en `Abismo/tmp`. El firmware la rehace sola si cambia la imagen o el color de fondo. En versiones anteriores a ese arreglo hay que borrar la carpeta al actualizar el tema, o seguirá mostrando las imágenes viejas.
