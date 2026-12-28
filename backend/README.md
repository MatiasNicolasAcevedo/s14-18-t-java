# Backend · Aware Gaming (Spring Boot)

API REST en `backend/AwareGaming/` (Java 21, Spring Boot 4.2). Para levantar todo el proyecto, ver el [README raíz](../README.md).

## Configurar y correr (desde `backend/AwareGaming`)

1. Copiar la configuración local (valores válidos tal cual):

```bash
cp env.properties.example env.properties
```

2. Levantar PostgreSQL (desde la raíz del repo):

```bash
docker compose up -d --wait
```

**Resultado esperado:** `Container aware-gaming-db-1 Healthy`.

3. Correr la API:

```bash
./mvnw spring-boot:run
```

**Resultado esperado:** `Started AwareGamingApplication`; `curl -s http://localhost:8080/actuator/health` → `"status":"UP"`. Swagger en <http://localhost:8080/swagger-ui/index.html>.

## Comandos

| Qué | Comando (desde `backend/AwareGaming`) |
|---|---|
| Build + tests + umbral de cobertura (necesita Docker corriendo) | `./mvnw -B clean verify` |
| Solo tests | `./mvnw test` |
| Un test (clase) | `./mvnw test -Dtest=AuthServiceTest` |
| Un test (método) | `./mvnw test -Dtest=AuthServiceTest#register_exactly18_savesAndReturnsToken` |
| Cobertura | queda en `target/site/jacoco/index.html` después de `verify` |
| Gate completo | `../../scripts/verify.sh --server` |

## Estructura (`src/main/java/com/awaregaming/AwareGaming`)

| Carpeta | Contenido |
|---|---|
| `auth/` | login y registro (`AuthController`, `AuthService`) |
| `jwt/` | generación y filtro de JWT |
| `config/` | Security, CORS, `PasswordEncoder` |
| `controller/` | endpoints `/v1/api/*` |
| `service/` | lógica |
| `repository/` | Spring Data JPA |
| `exceptions/` | `ApiException` y formato único de errores |
| `model/`, `dto/` | entidades y DTOs |
| `utils/DataLoader.java` | seed al arrancar si no hay usuarios |

La misma imagen (`Dockerfile`) sirve para el compose local y para producción: [docs/DEPLOY.md](../docs/DEPLOY.md). Reglas para agentes: [AGENTS.md](AGENTS.md).
