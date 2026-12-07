# Rescate Espacial — entrega integrada

Incluye el proyecto Scratch corregido que se recibió, una página web, API Express, base SQLite y la extensión puente para TurboWarp.

## 1. Instalar y arrancar

Requiere Node.js 22 LTS o superior compatible.

En PowerShell, entra a la carpeta `server` y ejecuta:

```powershell
npm.cmd install
npm.cmd start
```

Abre `http://localhost:3000` y verifica `http://localhost:3000/api/health`.
La base de datos se crea automáticamente en `server/data/rescate-espacial.db`.

## 2. Preparar el juego (paso que requiere TurboWarp)

1. Haz una copia del archivo `Rescate Espacial - ORIGINAL CORREGIDO.sb3`.
2. Abre la copia en https://turbowarp.org/editor.
3. Carga `turbo-rescate-extension.js` como extensión personalizada desde archivo. Usa únicamente esta extensión local del proyecto.
4. En el escenario, en el evento que inicia la partida/nivel 1, agrega `iniciar cronómetro de partida`.
5. En el objeto que recibe el mensaje `VICTORIA`, agrega `enviar resultado puntos [PUNTOS TOTALES] nivel [nivel actual] resultado [Victoria]`.
6. En el objeto que recibe `DERROTA`, agrega el mismo bloque con resultado `Derrota`.
7. El campo puntos debe usar el total real acumulado del juego. En este archivo hay variables `Puntos`, `PUNTOS NIVEL 4` y `puntos2`; confirma en el juego cuáles se acumulan y construye la suma correcta, sin contar dos veces.
8. Exporta desde TurboWarp Packager como HTML y guarda el resultado con el nombre `index.html` dentro de la carpeta `game` de este proyecto.

## 3. Prueba

Con el servidor activo, abre `http://localhost:3000`, escribe el alias antes de jugar y termina una partida. El HTML del juego envía un mensaje a la página; la página lo valida y lo registra mediante `POST /api/partidas`.

Endpoints: `GET /api/health`, `POST /api/partidas`, `GET /api/leaderboard`, `GET /api/history`, `GET /api/stats`.

## Nota importante

La API y el panel están preparados, pero el juego no se puede ejecutar embebido hasta colocar el HTML exportado de TurboWarp en `game/index.html` y agregar los bloques de la extensión al proyecto. No se ha afirmado una prueba de partida real hasta completar esos pasos.
