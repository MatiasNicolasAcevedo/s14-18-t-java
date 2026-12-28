# AGENTS.md · Aware Gaming

Guía estable para cualquier agente. Lo que cambia está en `docs/STATUS.md`; la única cola es `docs/BACKLOG.md`.

## 1. Proyecto
Plataforma de "juego consciente": ruleta con créditos virtuales, límites, foro y soporte; solo mayores de 18.
Monorepo: API Spring Boot + SPA React.

| Carpeta | Qué es |
|---|---|
| `backend/AwareGaming/` | API REST (`/v1/api/*`), reglas en [backend/AGENTS.md](backend/AGENTS.md) |
| `frontend/` | SPA React/Vite, reglas en [frontend/AGENTS.md](frontend/AGENTS.md) |
| `scripts/` | `verify.sh` (gate), `e2e.sh` (punta a punta), `dev.sh` (entorno local) |
| `e2e/` | pruebas de punta a punta (Playwright) |
| `docs/` | estado, tablero, tareas, protocolos, auditorías |
| `docker-compose.yml` | local: `db` siempre; `server` y `client` con el profile `app` |
| `docker-compose.prod.yml` | producción, con `deploy.env`: [docs/DEPLOY.md](docs/DEPLOY.md) |

Ejecutores: 🧠 modelo de frontera en la nube · 👤 dueño (Matias). El agente de IntelliJ es opcional.

## 2. Stack (versiones reales)
- Back: Java 21, Spring Boot 4.2, Spring Security + jjwt 0.13, JPA con Flyway (`ddl-auto=validate`), PostgreSQL 16, springdoc 3.3, Lombok, Maven Wrapper 3.9.5.
- Front: Node 24, React 19, TypeScript 6 (typescript-eslint todavía no admite la 7), Vite 8, React Router 8, Redux Toolkit 2 con RTK Query, Tailwind 4, ESLint 10 + Prettier 3, Vitest 5 + MSW 3.

## 3. Comandos verificados
- Setup y paso a paso: [README](README.md#levantar-el-proyecto-en-local). Variables: [docs/SETUP.md](docs/SETUP.md).
- Solo DB: `docker compose up -d --wait` · Todo en contenedores: `docker compose --profile app up -d --build --wait`
- Desarrollo: `./scripts/dev.sh` (Ctrl+C corta; `--down` apaga la DB)
- **Gate:** `./scripts/verify.sh` (`--server` / `--client`). Detalle en `.verify-logs/`.
- Un test del back (desde `backend/AwareGaming`): `./mvnw test -Dtest=Clase#metodo`
- Un test del front (desde `frontend`): `npx vitest run src/pages/LoginPage.test.tsx`
- **Punta a punta** (1280 y 375 px): `./scripts/e2e.sh` · `--keep` deja la app en http://localhost:8090 para repetir una prueba desde `e2e/`: `npx playwright test tests/games.spec.ts`. Corrélo si tocás un recorrido, la CSP o las imágenes.
- **Demo online** (API simulada en el navegador): `npm run dev:demo` desde `frontend` → http://localhost:5173/demo/ · `./scripts/e2e.sh --demo` la construye y le corre las mismas pruebas, sin Docker.
- **App levantada sin bloquear la terminal** (para verificar con `curl`), desde la raíz:
  `mkdir -p .dev-logs; ./scripts/dev.sh > .dev-logs/dev.out 2>&1 & DEV_PID=$!` → esperar `until grep -qs "Todo arriba\|❌" .dev-logs/dev.out; do sleep 2; done` → probar → `kill -TERM $DEV_PID` (corta back y front; la DB queda: `./scripts/dev.sh --down`).

## 4. Cómo se trabaja
1. Leé `docs/STATUS.md` y `docs/BACKLOG.md`, y mirá los PR abiertos.
2. Primero lo que está en vuelo; después, la primera tarea de la cola que no dependa de algo pendiente. Las 👤 no frenan.
3. Implementá con [`docs/agents/implementer.md`](docs/agents/implementer.md): una rama y un PR por tarea, con tests y docs. En una falla, primero el test que la reproduce.
4. Otro agente revisa en una **sesión nueva** con [`docs/agents/reviewer.md`](docs/agents/reviewer.md).
5. **No hay CI** (GitHub Actions sin minutos): el control es `./scripts/verify.sh` en local y su resultado real va en el PR. Un agente puede mergear con esa revisión aprobada y `verify.sh` en verde sobre el último commit.
6. Si algo depende de una decisión del dueño, preguntá una vez y seguí con otra tarea.

## 5. Contexto
Persistí el avance en la tarea antes de cortar. Salida acotada: logs a archivo y `grep`; no abras lockfiles, `target/`, `node_modules/` ni `dist/`.

## 6. Configuración
- **Regla:** todo archivo con valores por entorno tiene su `.example` commiteado; el real está en `.gitignore`.
- Back: `backend/AwareGaming/env.properties.example` → copiar a `env.properties` en la misma carpeta (fuera de `src/`, no entra en el jar).
- Front: `frontend/.env.local.example` → `frontend/.env.local`.
- Al agregar o renombrar una variable, en el mismo PR: `.example` (con comentario), `docker-compose.yml`, `docs/SETUP.md` y README si cambia el paso a paso. Valores de ejemplo inventados y válidos para local.
- Nunca leas ni commitees los archivos reales (`env.properties`, `.env.local`, `deploy.env`).

## 7. Mapa de documentación
| Archivo | Qué contiene | Cuándo leerlo |
|---|---|---|
| `docs/STATUS.md` | dónde estamos y próximo paso | siempre, primero |
| `docs/BACKLOG.md` | tablero y cola | siempre |
| `docs/tasks/T-NNN-*.md` | contrato de la tarea | al tomarla |
| `docs/agents/*.md` | protocolos de sesión | según el tipo de sesión |
| `CONTRIBUTING.md` | ramas, commits, PR, revisión | antes de commitear o revisar |
| `docs/TESTING.md` | estrategia y convenciones de tests | antes de escribir tests |
| `docs/ARCHITECTURE.md` | diagramas, modelo, endpoints | si la tarea toca varias capas |
| `docs/SETUP.md` | variables, puertos, IDE, agentes | si tocás configuración |
| `docs/DEPLOY.md` | producción: levantar, actualizar, copias | si tocás imágenes o despliegue |
| `docs/ROADMAP.md` | fases y criterios de salida | al planificar (🧠) |
| `CHANGELOG.md`, `docs/releases/` | cambios y notas de cada versión | si el cambio lo nota quien usa la app |
| `docs/audits/` | auditorías | solo la última y si la tarea lo pide |
| `docs/archive/` | histórico | **no leer** salvo que la tarea lo enlace |

## 8. Convenciones actuales (copiá el estilo de estos archivos)
- Back: controller `controller/CommentController.java` · servicio `service/CommentService.java` · DTO `dto/CommentRequestDto.java` · repositorio `repository/ICommentRepository.java`. Inyección por constructor. Paquete base `com.awaregaming.AwareGaming`.
- Tests: referencias en `docs/TESTING.md` §3.
- Front: formulario `components/LoginForm/LoginForm.tsx` · API `services/api.ts` · slice `store/session/slice.ts` · test `pages/LoginPage.test.tsx`. Tabs, comillas simples, alias `@/`.

## 9. Git
Ramas `<tipo>/T-NNN-slug` desde `main` actualizado · Conventional Commits en inglés con `Refs: T-NNN` · un PR chico por tarea, título Conventional Commit, squash · nunca commitear a `main`. Detalle: [CONTRIBUTING.md](CONTRIBUTING.md).

## 10. Límites (no se tocan sin una tarea que lo pida)
Versiones mayores · esquema de datos/migraciones · seguridad y autenticación · deploy, Dockerfile de prod y CI · secretos y configuración de producción · borrar, saltear o debilitar tests o bajar umbrales · commitear a `main` · mergear sin revisión independiente aprobada · trabajo "de paso" (va al Backlog).

## 11. Gotchas
- Sin `backend/AwareGaming/env.properties` el back no arranca: `Could not resolve placeholder 'JWT_SECRET'`.
- Los tests del back necesitan Docker corriendo (Testcontainers), no la base del compose.
- Si cambiás una regla o una respuesta de la API, cambiá también `frontend/src/demo/`: `e2e/tests/contract.spec.ts` compara las dos.
- `VITE_API_URL` termina en `/v1`; `services/api.ts` le suma `/api`.
- No subir jsdom a 31.3.0 con Vitest 5.1.2: rompe `FormData` con archivos.
- Errores del back: `application/problem+json` con `code`; tabla en `docs/ARCHITECTURE.md`.
- `mvnw` en Windows: `mvnw.cmd`. Los `.sh` necesitan Git Bash o WSL.
- Nube: `dockerd` se arranca a mano; Docker Hub y Maven Central pueden dar 429. Ver [SETUP](docs/SETUP.md#nube).
