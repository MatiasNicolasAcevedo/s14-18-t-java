# T-013 · Smoke E2E con Playwright 
- Estado: Lista · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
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
- [ ] `./scripts/e2e.sh` en verde desde un clon limpio (solo Docker y Node).
- [ ] `./scripts/verify.sh` en verde.

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
