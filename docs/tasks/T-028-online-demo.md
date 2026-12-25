# T-028 · Demo online con API simulada
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-028-online-demo` · Depende de: T-025, T-026, T-027
- Título del PR: `feat(client): add a self-contained online demo`

## Por qué
Una demo que se abre sin servidor, como la de Clonair, no se cae ni cuesta dinero.

## Incluye
- API simulada en el navegador con las mismas reglas y datos de ejemplo.
- Entrar como usuario de demo con un clic y volver a empezar.
- Recorrido guiado corto.
- Archivos para publicarla en un repositorio aparte: el fork de Clonair no pudo activar Pages y este puede tener la misma traba.

## No incluye
- Publicarla: necesita un paso de Matias.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` en verde.
- [ ] Los mismos tests de contrato pasan contra la API real y la simulada.
- [ ] El sitio construido funciona en una subcarpeta y sin red.

## Notas y resultado
- Pendiente.
