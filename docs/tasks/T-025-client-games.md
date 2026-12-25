# T-025 · Los tres juegos en la interfaz
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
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
- [ ] `./scripts/verify.sh` en verde.
- [ ] Capturas a 375 y 1280 px, sin scroll horizontal desde 320 px.
- [ ] Las 13 apuestas se pueden hacer solo con teclado.
- [ ] Cada rechazo de la API tiene su mensaje.

## Notas y resultado
- Pendiente.
