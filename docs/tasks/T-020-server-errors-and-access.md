# T-020 · Errores, validación y permisos del back
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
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
- [ ] `./scripts/verify.sh` en verde.
- [ ] Cada probe fallido de la auditoría §4 tiene un test con el código esperado.
- [ ] Una matriz de permisos prueba cada endpoint sin sesión, como otro usuario, como dueño y como ADMIN.

## Notas y resultado
- Pendiente.
