# T-025 · Los tres juegos en la interfaz
- Estado: Hecho · PR [#13](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/13) · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-025-client-games` · Depende de: T-022, T-024
- Título del PR: `feat(client): rebuild roulette and add dice and slots`

## Por qué
La ruleta no tiene rueda, no entra en un celular, y los otros dos juegos dicen «próximamente».

## Incluye
- Ruleta con rueda animada y mesa usable con el dedo y con teclado.
- Dice Aware y Slot Care.
- Probabilidad, pago y pérdida esperada antes de apostar.
- Avisos de límite, descanso y pausa.
- Sin animación con `prefers-reduced-motion`.

## No incluye
- Sonido.

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Capturas a 375 y 1280 px, sin scroll horizontal desde 320 px.
- [x] Las 13 apuestas se pueden hacer solo con teclado.
- [x] Cada rechazo de la API tiene su mensaje.

## Notas y resultado
- Rutas nuevas, con el marco de la app: `/panel`, `/juegos`, `/juegos/ruleta`, `/juegos/dados`, `/juegos/slot` y `/foro`. En el celular la navegación va abajo.
- Lo común a los juegos está en `src/games/`: `useGame` (la jugada), `useTable` (cuentas y límites), `GameLayout` y `BetPanel`. Un juego nuevo es su dibujo y su mesa.
- El saldo se actualiza cuando termina la animación; si no, adelanta el resultado.
- El resultado se cuenta neto («Ganaste 350»), y aparte lo cobrado.
- Slot Care no arma casi aciertos: los símbolos que pasan no dependen del que sale.
- Las opciones son `radio` comunes: Tab entra al grupo y las flechas eligen. Un test juega las 13 apuestas solo con teclado.
- El botón conserva el foco mientras se juega: cada Enter es una jugada, y dejarlo apretado no encadena otras.
- Mientras se mueve, el nombre de la rueda, los dados y los rodillos no cuenta el resultado.
- Si fallan las cuentas o los límites, se dice y se puede reintentar. Si se corta la red al jugar, avisa que la jugada pudo haberse hecho.
- La ruleta, los dados y los símbolos se dibujan con SVG y CSS, sin librerías ni imágenes nuevas.
- Las pantallas con sesión se bajan al entrar: la portada ya no carga el código de los juegos.
- El panel y el foro siguen con el diseño viejo y se desbordan en el celular: los rehacen T-026 y T-027.
- No hizo falta un diálogo: pasa a T-026, para confirmar una pausa.

| Ruleta | Dados | Slot |
|---|---|---|
| ![Ruleta girando en celular](../images/T-025-ruleta-375.webp) | ![Dados en el aire en celular](../images/T-025-dados-375.webp) | ![Rodillos girando en celular](../images/T-025-slot-375.webp) |

![Ruleta en escritorio](../images/T-025-ruleta-1280.webp)

![Slot en escritorio](../images/T-025-slot-1280.webp)
