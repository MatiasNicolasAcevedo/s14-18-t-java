# T-032 · Alinear las tarjetas de «Tus límites»
- Estado: En revisión · Esfuerzo: S · Ejecuta: 🧠
- Rama: `fix/T-032-limit-cards-alignment` · Depende de: T-031
- Título del PR: `fix(client): keep limit cards aligned`

## Por qué
Al programar la suba de un límite, su tarjeta crece y los controles de las otras dos bajaban: quedaba un hueco y las tres dejaban de estar alineadas. Lo encontró la revisión del PR 20.

## Criterios de aceptación
- [x] Con una suba programada, los tres controles están a la misma altura en escritorio.
- [x] En el celular, las tarjetas siguen una debajo de la otra.

## Notas y resultado
- Las tarjetas comparten filas con `subgrid`: títulos arriba, controles abajo.
- La prueba de punta a punta falla sin el arreglo (alturas 485, 617 y 617).
- El recorrido y el tráiler se volvieron a grabar con la app corregida; `docs/tour.md` tiene los tiempos nuevos.
