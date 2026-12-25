# T-018 · Plan de cierre y forma de trabajo
- Estado: Hecho (PR #3) · Esfuerzo: S · Ejecuta: 🧠
- Rama: `docs/T-018-portfolio-plan` · Depende de: nada
- Título del PR: `docs: plan portfolio closeout and streamline agent workflow`

## Por qué
Matias pidió cerrar el proyecto con el método de Clonair: autónomo, en la nube y con verificación local, porque GitHub Actions no tiene minutos.

## Incluye
- Cola única hasta v1.0.0 y spec de juego consciente.
- AGENTS, CONTRIBUTING y protocolos al flujo real: revisión en otra sesión y merge con aprobación y verificación local.
- El control del título deja de correr solo en GitHub.
- `verify.sh` corre back y front a la vez.

## No incluye
- Código de la app.

## Criterios de aceptación
- [x] Las tareas viejas que quedan absorbidas dicen cuál las reemplaza.
- [x] `verify.sh` da el mismo resultado que antes, en menos tiempo, y sale con error si una parte falla o se corta.

## Notas y resultado
- `verify.sh` con cachés calientes: 11 s, con el mismo resultado que en `main` (back en verde, front con los errores de lint que arregla T-001) y salida 1. Con T-001 incorporada queda en verde.
