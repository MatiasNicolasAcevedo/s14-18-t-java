# T-013 · Smoke E2E con Playwright 
- Estado: Hecho (PR [#17](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/17)) · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `test/T-013-e2e-smoke` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-025, T-026, T-027 · Spec/ADR: —
- Título del PR: `test(e2e): add playwright smoke tests`

## Por qué
Ningún test recorre la app de punta a punta; el login de la UI estuvo roto meses sin que nada fallara (auditoría §4 y §7).

## Objetivo
`./scripts/e2e.sh` levanta el stack (`docker compose --profile app up -d --build --wait`), corre Playwright en 1280 y 375 px y lo baja.

## Alcance
- Incluye: proyecto Playwright (en `e2e/` o `frontend/e2e/`, decidir y documentar), 3 smoke tests (landing carga sin scroll horizontal a 1280; login con seed → perfil; ruleta con apuesta `COLOR` 10 → cambia el saldo), capturas y trazas en fallo, `scripts/e2e.sh`, `docs/TESTING.md`, README.
- **No incluye:** correr en GitHub (sin minutos).

## Criterios de aceptación
- [x] `./scripts/e2e.sh` en verde desde un clon limpio (solo Docker y Node).
- [x] `./scripts/verify.sh` en verde.

## Notas y resultado
- 14 pruebas, cada una en 1280 y 375 px: cuenta, los tres juegos con su saldo y su historial, límites y pausas, foro, soporte, y accesibilidad y ancho de las pantallas.
- Más alcance que el smoke original, porque la app ya tiene más que la ruleta.
- Corren contra las imágenes de producción (T-029), así que también prueban Nginx, la CSP y el arranque sin datos de ejemplo.
- De la revisión: la prueba de borrar un tema le pregunta a la API si quedó borrado, y el recorrido de pantallas incluye el detalle, la edición y la dirección inexistente.
- El foco después de borrar un comentario, que en jsdom no se veía (revisión de T-027), queda cubierto acá.
