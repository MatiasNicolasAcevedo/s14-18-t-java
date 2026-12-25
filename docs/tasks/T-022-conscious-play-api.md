# T-022 · API de juego consciente
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-022-conscious-play-api` · Depende de: T-021
- Título del PR: `feat(server): add play limits, breaks, odds and real statistics`

## Por qué
La portada promete límites, avisos y probabilidades que no existen. Ver la [spec](../specs/conscious-play.md).

## Incluye
- Límites, pausas y sesiones.
- Dados corregidos, Slot Care nuevo y un único historial para los tres juegos.
- Probabilidades y estadísticas reales.
- Azar y reloj inyectables.

## No incluye
- Pantallas (T-025, T-026).

## Criterios de aceptación
- [ ] `./scripts/verify.sh` en verde.
- [ ] Los 13 pagos de la ruleta, los de dados y todas las combinaciones del slot tienen test.
- [ ] Cada rechazo de la spec tiene test con reloj fijo.
- [ ] El retorno teórico publicado coincide con la enumeración completa.

## Notas y resultado
- Pendiente.
