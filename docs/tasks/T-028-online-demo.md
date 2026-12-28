# T-028 · Demo online con API simulada
- Estado: Hecho (PR [#18](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/18)) · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-028-online-demo` · Depende de: T-025, T-026, T-027
- Título del PR: `feat(client): add a self-contained online demo`

## Por qué
Una demo que se abre sin servidor, como la de Clonair, no se cae ni cuesta dinero.

## Incluye
- API simulada en el navegador con las mismas reglas y datos de ejemplo.
- Entrar como usuario de demo con un clic y volver a empezar.
- Recorrido guiado corto.
- Que se pueda publicar en un repositorio aparte: el fork de Clonair no pudo activar Pages y este puede tener la misma traba.

## No incluye
- Publicarla: necesita un paso de Matias.

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Los mismos tests de contrato pasan contra la API real y la simulada.
- [x] El sitio construido funciona en una subcarpeta y sin red.

## Notas y resultado
- `e2e/tests/contract.spec.ts` compara reglas, respuestas y errores. Corre contra la API real (`e2e.sh`) y la simulada (`e2e.sh --demo`), igual que el resto de las pruebas.
- Lo que depende del reloj (subir un límite, pausas, descansos, créditos diarios) se prueba en `frontend/src/demo/api.test.ts`.
- Aviso arriba de todas las pantallas: entrar como Mora, ver el recorrido de cinco paradas, reiniciar y el código.
- Las tres demos de portfolio van a compartir un repositorio, una carpeta por proyecto; el workflow se prepara ahí. Comparten `localStorage`: las claves llevan el nombre del proyecto.
- GitHub Pages solo usa el `404.html` de la raíz del sitio: el repositorio común tiene que mostrar el de la carpeta que corresponda.
- De paso, por la revisión de otro proyecto: recuperar una copia hecha antes de una migración fallaba; la guía de deploy ahora vacía la base primero. Probado con una tabla agregada que apunta a `user`, la vuelta a la versión anterior la probó la revisión con una columna renombrada.
