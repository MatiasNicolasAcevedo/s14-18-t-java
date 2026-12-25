# T-021 · Spring Boot 4, Java 21 y Flyway
- Estado: En revisión · Esfuerzo: L · Ejecuta: 🧠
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
- [x] `./scripts/verify.sh` en verde.
- [x] La matriz de permisos de T-020 pasa sin cambios en lo que espera.
- [x] Una base creada con la versión anterior arranca con la nueva.
- [x] Dos apuestas simultáneas no dejan créditos negativos ni pierden una.

## Notas y resultado
- Pruebas primero: jugadas simultáneas, texto de espacios Unicode, carácter nulo y contraseña de más de 72 bytes fallaban con el código anterior.
- Comparación jar contra jar, 356 pedidos (sin sesión, token inválido, usuario y ADMIN) sobre copias de una base creada por la versión anterior: mismo estado, encabezados y datos. Cambia el orden de los campos del JSON, y los errores ya no llevan `type` ni `instance`, que son opcionales en el RFC 9457.
- Swagger trae una librería de YAML con la que la API pasaba a aceptar y responder YAML: `JsonOnlyConfig` lo evita, con un test.
- Una base vacía y una de 2024 quedan con las mismas tablas, columnas y restricciones; cambian los nombres de las claves foráneas y que las nuevas usan `IDENTITY` en lugar de `serial`. Una migración que toque una clave foránea tiene que contemplar los dos nombres.
- La recarga diaria de créditos es una sola actualización en la base.
- El mail caído no cambia el estado de salud: solo lo usa el soporte.
- De la revisión: Spring Security 7 rechaza `encode` de más de 72 bytes, y un login con un email desconocido daba 500 en lugar de 401. Ahora compara contra un hash fijo.
- También cambian: un JSON con texto sobrante al final da 400 (antes se aceptaba) y `TRACE`, 405 (antes 400).
