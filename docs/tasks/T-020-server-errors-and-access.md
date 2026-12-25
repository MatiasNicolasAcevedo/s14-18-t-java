# T-020 · Errores, validación y permisos del back
- Estado: Hecho (PR #6) · Esfuerzo: L · Ejecuta: 🧠
- Rama: `fix/T-020-server-errors-and-access` · Depende de: T-005
- Título del PR: `fix(server): enforce ownership, validate input and return proper errors`

## Por qué
Cualquier usuario lee DNI ajenos, edita o borra a otros y se suma créditos; una apuesta negativa regala créditos; los errores salen 403 o 200. Absorbe T-006, T-008 y T-009.

## Incluye
- Permisos por rol y por dueño en todos los endpoints.
- Bean Validation en todos los cuerpos.
- `application/problem+json` con 400, 401, 403, 404, 409 y 500 sin detalles internos.
- Login fallido 401; una cuenta desactivada no entra, aunque tenga un token vigente.
- Borrar `DemoController`, `UserData` y las rutas públicas sin uso.

## No incluye
- Límite de intentos en el login (Ideas).

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Cada probe fallido de la auditoría §4 tiene un test con el código esperado.
- [x] Una matriz de permisos prueba cada endpoint sin sesión, como otro usuario, como dueño y como ADMIN.

## Notas y resultado
- Los tests se escribieron primero: 55 de 56 fallaban contra el código anterior (commit `af587ef`).
- Se quitó `POST /user/credits`: nadie puede sumarse créditos.
- El registro con email o DNI repetidos pasa de 400 a 409; dos expectativas de T-005 cambian por eso.
- El soporte recibe JSON y toma nombre y email de la sesión.
- Se borraron las interfaces `IXService`, que tenían una sola implementación, porque cambiaban todas sus firmas.
- El front todavía espera 403 cuando vence la sesión, y su login sigue roto: se resuelve en T-019.
- Queda para T-021 el bloqueo de créditos en jugadas simultáneas, y para T-022 el pago de los dados.
