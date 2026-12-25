# T-022 · API de juego consciente
- Estado: En revisión · Esfuerzo: L · Ejecuta: 🧠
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
- [x] `./scripts/verify.sh` en verde.
- [x] Los 13 pagos de la ruleta, los de dados y todas las combinaciones del slot tienen test.
- [x] Cada rechazo de la spec tiene test con reloj fijo.
- [x] El retorno teórico publicado coincide con la enumeración completa.

## Notas y resultado
- Un solo historial, `play`. Las jugadas de 2024 pasan con lo que cobraron, pero sin fecha, porque nunca se guardó: no cuentan para los límites ni las estadísticas.
- Se retiró `GET /record-game/all`: ningún ADMIN necesita ver a qué juega cada persona.
- Cada límite tiene su propio cambio en espera: bajar uno no cancela la suba de otro.
- Los minutos por juego se cuentan por separado; si alguien alterna juegos en una sesión, la suma puede pasar el total.
- Un número con decimales donde va uno entero da 400 (estaba en Ideas).
- El mínimo de cobertura del back sube de 87 a 95 %.
