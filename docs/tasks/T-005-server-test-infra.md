# T-005 · Infraestructura de tests del back (JaCoCo, Testcontainers, referencias)
- Estado: Hecho (PR #4) · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `test/T-005-server-test-infra` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-018 · Spec/ADR: crea `docs/adr/0001-testcontainers-over-h2.md`
- Título del PR: `test(server): add test infrastructure with testcontainers and jacoco`

## Por qué
Un solo test (`AwareGamingApplicationTests`) que necesita PostgreSQL en `localhost` y corre el seed; ningún flujo crítico cubierto (auditoría §6 "Testing" y §7). Sin referencias, el 🤖 no puede escribir tests.

## Objetivo
`./mvnw verify` corre sin configuración manual (Testcontainers), con JaCoCo y umbral, y deja un test de referencia por tipo.

## Alcance
- Incluye: dependencias de test (Testcontainers `postgresql` + `junit-jupiter`, vía BOM), `@ServiceConnection` o `@DynamicPropertySource`, perfil/propiedades de test (mail y `FRONTEND_URL` ficticios), JaCoCo 0.8.15 con `check` (umbral = base medida, redondeada hacia abajo), `lombok.config` con `lombok.addLombokGeneratedAnnotation = true`, 3 tests de referencia, ADR 0001, `docs/TESTING.md` (referencias y umbral), `scripts/verify.sh` sin levantar la DB si ya no hace falta.
- Incluye también lo de T-012: registro (edad mínima, email y DNI repetidos) y comentarios (vacío, publicación inexistente, solo el dueño edita o borra).
- **No incluye:** cambiar lógica de la app ni hacer inyectable el azar de `GameService` (T-022).

## Leer antes
- `docs/TESTING.md` · `AwareGamingApplicationTests.java` · `application.properties` · `auth/AuthService.java:35-89` · `service/CommentService.java:110-165`

## Archivos previstos
- modificar: `pom.xml`, `AwareGamingApplicationTests.java`, `scripts/verify.sh`, `docs/TESTING.md`, `AGENTS.md` §8 · crear: `lombok.config`, `src/test/resources/application-test.properties` (o equivalente), `AuthServiceTest.java` (unitario, Mockito), `AuthControllerTest.java` (`@WebMvcTest`), `AuthIT.java` (integración: registro + login real), `docs/adr/0001-testcontainers-over-h2.md`

## Tests
- Unitario: `AuthService.register` con menor de 18 → `RegistrationException`.
- Slice: `POST /v1/api/auth/login` con servicio mockeado → 200 y `data.token`.
- Integración: registrar y loguear contra PostgreSQL en contenedor.

## Criterios de aceptación
- [x] Con la DB del compose **apagada**: `cd backend/AwareGaming && ./mvnw -B clean verify` en verde.
- [x] `target/site/jacoco/index.html` generado y `jacoco:check` falla si se baja el umbral (probado y revertido).
- [x] `docs/TESTING.md` lista los 3 archivos de referencia, el umbral y el comando para un test.
- [x] Registro y comentarios por dueño tienen tests, y cambiar `>= 18` por `> 18` en `AuthService` hace fallar uno.
- [x] `./scripts/verify.sh` en verde.

## Notas y resultado
- Incluye lo que pedía T-012 (registro y dueño de los comentarios).
- En lugar de un `@WebMvcTest` por tipo, los tests de API usan la app completa con un solo contexto: prueban también la seguridad real.
- El azar de la ruleta no se puede fijar hasta T-022; mientras tanto se comprueba que cada jugada cierre.
- `DataLoader` no cuenta para la cobertura.
- Comprobado: con `> 18` en lugar de `>= 18` falla `register_exactly18`; con el umbral más alto falla `jacoco:check`.
- JaCoCo 0.8.14, la misma versión que Clonair, en lugar de la 0.8.15 prevista: ninguna diferencia hace falta acá.
