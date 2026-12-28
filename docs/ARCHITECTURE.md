# Arquitectura

## Componentes (local)

```mermaid
flowchart LR
  B[Navegador] -->|"http://localhost:5173"| C["client<br/>Vite dev o Nginx (contenedor)"]
  B -->|"fetch VITE_API_URL=http://localhost:8080/v1"| S["server<br/>Spring Boot :8080"]
  S -->|JDBC| D[("db<br/>PostgreSQL 16 :5432<br/>volumen db-data")]
  S -.->|SMTP Gmail| M[Mail de soporte]
```

`docker compose up -d --wait` levanta solo `db`; con `--profile app` también `server` y `client`. En contenedores, Nginx le pasa `/v1/api` al back y todo queda en un solo origen, igual que en producción ([DEPLOY](DEPLOY.md)). El sitio de 2024 usaba Render y Firebase Hosting (T-017).

## Demo online

`npm run build:demo` (en `frontend/`) arma un sitio de archivos en `dist-demo/`, sin back ni base:

- `src/demo/api.ts` reemplaza `fetch` y responde los pedidos a la API en el navegador, con las mismas reglas. Lo que se hace queda en `localStorage`.
- La carpeta del sitio sale de `DEMO_BASE` (por defecto `/demo/`), con barra al principio y al final.
- Cada pantalla tiene su HTML, para que abrirla directo dé 200; las demás salen por `404.html`.
- Nada de esto entra en el build normal.

## Flujo de una request

```mermaid
sequenceDiagram
  participant UI as React (services/*.ts)
  participant F as JwtAuthenticationFilter
  participant SC as SecurityFilterChain
  participant C as Controller (v1/api/*)
  participant Sv as Service
  participant R as Repository (JPA)
  UI->>F: fetch + Authorization: Bearer <jwt>
  F->>F: valida firma y expiración, carga usuario por email
  F->>SC: SecurityContext
  SC->>C: público (/v1/api/auth, swagger) o con sesión; el rol se mira en cada método
  C->>Sv: DTO / Authentication
  Sv->>R: findBy..., save
  R-->>Sv: entidad
  Sv-->>C: DTO
  C-->>UI: JSON
```

## Autenticación

```mermaid
sequenceDiagram
  participant U as Usuario
  participant FE as Front
  participant A as AuthController
  participant J as JwtService
  U->>FE: email + password
  FE->>A: POST /v1/api/auth/login
  A->>A: compara con BCrypt
  A->>J: getToken(user) HS256, 2 h
  A-->>FE: {data:{token}, message}
  FE->>FE: guarda token en localStorage (Redux token slice)
  FE->>A: GET /v1/api/user (Bearer) → perfil
```

Stateless, sin refresh token. En cada pedido se vuelve a leer el usuario: una cuenta desactivada pierde el acceso aunque su token siga vigente. Las reglas por rol y por dueño están en `@PreAuthorize` (usuarios, juegos, listados completos) y en `service/OwnerCheck` (publicaciones y comentarios). El secreto y la duración del token salen del entorno.

## Modelo de datos

```mermaid
erDiagram
  USER ||--o{ POST : escribe
  USER ||--o{ COMMENT : escribe
  POST ||--o{ COMMENT : tiene
  USER ||--o{ PLAY : juega
  USER ||--o| PLAY_LIMITS : "se pone"
  USER }o--o{ POST : "le gusta (post_like)"
  USER ||--o{ SUPPORT_CONTACT : envia
  USER { int idUser PK; string email UK; string dni UK; string password; int credits; int age; string role; bool isActive }
  POST { int idPost PK; string title; string description; string category; datetime createdAt; datetime updatedAt }
  COMMENT { int idComment PK; string comment; bool isDeleted; datetime createdAt; datetime updatedAt }
  PLAY { long id PK; string game; string bet; string outcome; int amount; int payout; double expectedPayout; datetime playedAt }
  PLAY_LIMITS { int userId PK; int dailyLoss; int maxBet; int sessionMinutes; datetime breakUntil }
  GAME { int id PK; string name; list features; list rules }
  SUPPORT_CONTACT { int idSupportContact PK; string email; string subject; string description; datetime createdAt; datetime notifiedAt }
```

El esquema cambia solo con migraciones de Flyway (`src/main/resources/db/migration`); Hibernate comprueba que coincida y, si no, la app no arranca. V1 es el esquema de 2024: una base que ya lo tenía se toma como punto de partida, sin perder datos.

Los créditos se cambian con la fila del usuario bloqueada (`findByIdForUpdate`): dos jugadas simultáneas se resuelven una después de la otra.

## Endpoints principales (`/v1/api`)

| Método y ruta | Quién | Notas |
|---|---|---|
| `POST /auth/register`, `POST /auth/login` | público | devuelven el token |
| `GET /user` | sesión | perfil propio |
| `GET, PUT, DELETE /user/{id}` | dueño o ADMIN | no se editan email, edad, rol ni créditos; cambiar la contraseña pide la actual; borrar desactiva |
| `GET /user/all`, `POST /user/credits-by-id` | ADMIN | |
| `GET /game`, `GET /game/{id}` | sesión | |
| `POST /game`, `DELETE /game/{id}` | ADMIN | |
| `POST /game/play-roulette`, `/game/play-dice`, `/game/play-slot` | sesión | `winningAmount` incluye la apuesta |
| `GET /game/odds` | sesión | probabilidad, retorno y premios de cada apuesta |
| `GET /plays?page=0` | sesión | historial propio, de a 20; nadie ve el de otra persona |
| `GET /stats?days=7` | sesión | 7 o 30 días: total, por día y por juego, con el resultado esperado |
| `GET, PUT /limits` | sesión | bajar rige ya; subir, en 24 horas |
| `POST /limits/break` | sesión | pausa de 1, 7 o 30 días |
| `GET /posts?category=&page=0`, `GET /posts/{id}` | sesión | de a 10, las nuevas primero, con cantidad de comentarios y me gusta |
| `POST /posts` | sesión | el autor es quien tiene la sesión |
| `PUT /posts/{id}` | dueño | |
| `DELETE /posts/{id}` | dueño o ADMIN | se va con sus comentarios y me gusta |
| `PUT, DELETE /posts/{id}/like` | sesión | repetirlos no cambia nada |
| `GET, POST /posts/{id}/comments` | sesión | |
| `PUT /comments/{id}` | dueño | |
| `DELETE /comments/{id}` | dueño o ADMIN | se oculta, no se borra |
| `POST /support` | sesión | queda guardado; el mail es un aviso y, si falla, `notifiedAt` queda vacío |

Los pagos viven en `games/` (sin base ni Spring) y las reglas de juego en `PlayLimitsService`; el diseño está en la [spec](specs/conscious-play.md). El azar y la hora se inyectan desde `config/PlayConfig`.

Estado del servicio, sin sesión: `GET /actuator/health`. Los demás endpoints de Actuator no están expuestos.

`security/AccessMatrixTest` prueba esta tabla completa: sin sesión, otro usuario, dueño y ADMIN.

## Errores

Siempre `application/problem+json` (RFC 9457) con `status`, `detail` (texto para la persona) y `code` (estable, para el front). Los de validación agregan `errors` por campo, y los que terminan solos, `availableAt`.

| Código | Cuándo | `code` |
|---|---|---|
| 400 | datos inválidos o JSON ilegible | `INVALID_REQUEST`, `UNDERAGE` |
| 401 | sin sesión, token vencido o credenciales incorrectas | `UNAUTHENTICATED`, `BAD_CREDENTIALS` |
| 403 | sin permiso o cuenta desactivada | `FORBIDDEN`, `ACCOUNT_DISABLED` |
| 404 | no existe | `NOT_FOUND` |
| 409 | choca con el estado actual | `EMAIL_TAKEN`, `DNI_TAKEN`, `INSUFFICIENT_CREDITS`, `BET_ABOVE_LIMIT`, `DAILY_LOSS_LIMIT`, `SESSION_LIMIT`, `ON_BREAK`, `CONFLICT` |
| 500 | falla interna, sin detalles | `INTERNAL_ERROR` |

Para rechazar algo previsto se lanza `ApiException`; el resto lo traduce `GlobalExceptionHandler`.

Contrato: OpenAPI en `/v3/api-docs`, UI en `/swagger-ui/index.html`.

## Arquitectura objetivo

- ADRs en `docs/adr/` (plantilla en `docs/agents/templates/adr.md`): [0001](adr/0001-testcontainers-over-h2.md), Testcontainers en lugar de H2.
