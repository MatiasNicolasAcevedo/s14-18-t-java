# T-021 · Spring Boot 4, Java 21 y Flyway
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
- Rama: `build/T-021-server-upgrade` · Depende de: T-020, T-007
- Título del PR: `build(server): upgrade to spring boot 4.2, java 21 and flyway`

## Por qué
Boot 3.2 no tiene soporte y el esquema se modifica solo al arrancar.

## Incluye
- Boot 4.2, Java 21, jjwt 0.13 y springdoc 3; sin MySQL ni dependencias sobrantes.
- Flyway con el esquema actual como V1 y `ddl-auto=validate`.
- Actuator health para compose y despliegue.
- Bloqueo de fila al cambiar créditos.
- De la revisión de T-020: un texto de solo espacios Unicode da 400 y no 500; un carácter nulo da 400 y no 409; la contraseña se limita a 72 bytes, no a 72 caracteres; `POST /support` entra en la matriz de permisos.

## No incluye
- Funciones nuevas.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` en verde.
- [ ] La matriz de permisos de T-020 pasa sin cambios en lo que espera.
- [ ] Una base creada con la versión anterior arranca con la nueva.
- [ ] Dos apuestas simultáneas no dejan créditos negativos ni pierden una.

## Notas y resultado
- Pendiente.
