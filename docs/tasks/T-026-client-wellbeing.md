# T-026 · Panel, límites y estadísticas
- Estado: Hecho · PR [#14](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/14) · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-026-client-wellbeing` · Depende de: T-022, T-024
- Título del PR: `feat(client): add dashboard, limits and real statistics`

## Por qué
El panel muestra números fijos.

## Incluye
- Panel con navegación para celular y escritorio.
- Límites y pausas.
- Estadísticas, historial y calculadora de impacto.
- Perfil y cambio de contraseña.

## No incluye
- Exportar datos.

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Capturas a 375 y 1280 px, sin scroll horizontal desde 320 px.
- [x] Ningún número de la pantalla está fijo en el código.

## Notas y resultado
- Pantallas: `/panel`, `/estadisticas`, `/limites` y `/cuenta`. Salir pasó a la cuenta, para que las cinco secciones entren en el celular.
- El resultado va siempre al lado del esperable, para que una buena racha no parezca habilidad.
- El gráfico es HTML: barras que suben o bajan desde el cero, con colores probados para daltonismo. Se recorre con mouse, dedo o flechas y se puede ver como tabla. Se fueron `recharts` y `react-toastify`.
- La calculadora usa el ritmo real y un valor por crédito que elige la persona. No se guarda.
- Cancelar un cambio pendiente es pedir el valor actual, como dice la [spec](../specs/conscious-play.md).
- La pausa se confirma en una ventana, porque no se puede deshacer.
- Los rangos de los límites están en `LimitsPage.tsx`, porque la API no los informa. Si no coinciden, manda la API y se ve su mensaje.
- Probado en Chromium a 375 px contra el back real: subir, cancelar y bajar un límite, empezar una pausa y cambiar la contraseña.
- El historial y el gráfico usan la hora de Buenos Aires, aunque el navegador esté en otro lado.
- `failureOf` junta los errores de varios pedidos: lo que no cargó se dice y se reintenta, sin mostrar datos de otro período.
- Los botones ignoran la tecla sostenida, y la ventana de la pausa abre con el foco en «Ahora no».
- Los últimos temas del foro llegan al panel con T-027. Los nombres de color de 2024 que quedan en `index.css` son del foro viejo y se van ahí.

| Panel | Estadísticas | Límites |
|---|---|---|
| ![Panel en celular](../images/T-026-panel-375.webp) | ![Estadísticas en celular](../images/T-026-stats-375.webp) | ![Límites en celular](../images/T-026-limites-375.webp) |

![Panel en escritorio](../images/T-026-panel-1280.webp)

![Estadísticas en escritorio](../images/T-026-stats-1280.webp)

![Límites en escritorio](../images/T-026-limites-1280.webp)
