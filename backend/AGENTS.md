# AGENTS.md · backend

Solo lo específico del back. Lo general está en el [AGENTS.md raíz](../AGENTS.md).

- Todo comando se corre desde `backend/AwareGaming/`. Gate de esta parte: `../../scripts/verify.sh --server`.
- Un test: `./mvnw test -Dtest=Clase#metodo`. Los tests de integración necesitan Docker corriendo (Testcontainers), no la base del compose.
- Rutas bajo `v1/api/<recurso>`. Todo pide sesión salvo lo público de `config/SecurityConfig.java`; los permisos van con `@PreAuthorize` o `service/OwnerCheck`. Endpoint nuevo = fila nueva en `security/AccessMatrixTest`.
- El usuario de la sesión se recibe con `@AuthenticationPrincipal User user`.
- Cuerpos: `record` con Bean Validation y `@Valid`. Rechazos previstos: `ApiException`. No armes `ResponseEntity` de error a mano. Inyección por constructor (`@RequiredArgsConstructor`).
- Seed: `utils/DataLoader.java` . Personas inventadas, sin testimonios. No cambies los usuarios demo sin tarea (los usan el README y `dev.sh`).
- Lombok: `@Data`/`@Builder` en entidades y DTOs. No agregues dependencias nuevas sin tarea.
- No toques `Dockerfile` (prod/Render), `application.properties` de prod ni `JwtService` sin tarea 🧠.
- Pagos: `games/` (clases puras, probadas sobre todos los resultados). Reglas para jugar: `PlayLimitsService`.
- Hora y azar: inyectá `Clock` y `RandomGenerator`; en los tests se eligen con `clock` y `luck` de `IntegrationTest`.
- Un cambio de esquema es una migración nueva en `db/migration`; las ya mergeadas no se editan.
