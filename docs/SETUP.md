# Setup detallado

Complementa el [README](../README.md) (no lo repite). Comandos desde la raíz salvo que se indique otra cosa.

## Variables de configuración

### Backend (`backend/AwareGaming/env.properties`, o variables de entorno)

El archivo vive fuera de `src/` y nunca entra en el jar. Se busca en la carpeta desde la que arranca la app y en `backend/AwareGaming/` (para IntelliJ, que arranca desde la raíz). Las variables de entorno tienen prioridad: así las pasan los dos compose. En producción se completan en `deploy.env` ([DEPLOY](DEPLOY.md)).

| Nombre | Para qué | Valor local | Obligatoria | En producción |
|---|---|---|---|---|
| `DB_URL` | `host:puerto` | `localhost:5432` (compose: `db:5432`) | sí | la fija el compose |
| `DB_NAME` | base | `aware_gaming` | sí | la fija el compose |
| `DB_USER` / `DB_PASSWORD` | credenciales | `aware` / `aware_local_bca22f81` (solo local) | sí | secreta, en `deploy.env` |
| `JWT_SECRET` | firma de las sesiones: Base64 de 32 bytes o más (`openssl rand -base64 48`) | uno inventado | sí (si falta o es corto, no arranca) | secreta y distinta de la local, en `deploy.env` |
| `JWT_EXPIRATION_MINUTES` | cuánto dura una sesión | `120` | no (default 120) | opcional |
| `CORS_ALLOWED_ORIGINS` | orígenes que pueden usar la API, separados por comas | `http://localhost:5173` | no (default local) | no hace falta: un solo origen |
| `DEMO_DATA` | crea usuarios de ejemplo con contraseñas públicas | `true` | no (default `false`) | solo en una demo sin datos reales |
| `MAIL_HOST` / `MAIL_PORT` | servidor SMTP que avisa los pedidos de soporte | `localhost` / `1025` (Mailpit) | no (default `smtp.gmail.com` / `587`) | opcional |
| `MAIL_SECURE` | exige usuario, contraseña y STARTTLS | `false` | no (default `true`) | no definirla |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | cuenta que envía y recibe el soporte | ficticios | sí (si faltan, no arranca) | opcional, en `deploy.env`; vacías, no se manda el aviso |

Ojo con `DB_NAME`: si apunta a una base con tablas de otra app, el back no arranca, pero esa base queda marcada como si ya tuviera la migración V1. Para Aware Gaming hace falta una base vacía.

Los tokens firmados con el secreto viejo, que estaba en el código, dejan de valer.

### Frontend (`frontend/.env.local`)

| Nombre | Para qué | Valor local | Obligatoria | En producción |
|---|---|---|---|---|
| `VITE_API_URL` | base de la API; se incrusta al compilar | `http://localhost:8080/v1` | sí | `/v1`, ya puesta en la imagen |

## Puertos

| Servicio | Puerto | Cómo cambiarlo |
|---|---|---|
| PostgreSQL | 5432 | en `docker-compose.yml` `ports: "5433:5432"` y `DB_URL=localhost:5433` en `env.properties` |
| Mail (Mailpit) | 1025; los mails se ven en 8025 | en `docker-compose.yml` y `MAIL_PORT` |
| Back | 8080 | `SERVER_PORT=8081 ./mvnw spring-boot:run` (y `VITE_API_URL`) |
| Front (dev) | 5173 | `npm run dev -- --port 5174` (y sumar ese origen a `CORS_ALLOWED_ORIGINS`) |
| Front (contenedor) | 5173 → 8080 | `ports` del servicio `client` |

## Sin Docker

Instalá PostgreSQL 16, creá usuario y base (`createuser -P aware`, `createdb -O aware aware_gaming`) con la contraseña del `.example` y seguí la opción B del README desde el paso 4.

## IDE

- **IntelliJ IDEA:** abrir la raíz del repo; importar `backend/AwareGaming/pom.xml` como proyecto Maven (SDK 21). Run configuration: `AwareGamingApplication` (encuentra `backend/AwareGaming/env.properties`, no hace falta cargar variables). Habilitar *annotation processing* (Lombok).
- **VS Code:** Extension Pack for Java + ESLint + Prettier. El front usa tabs y comillas simples (`frontend/.prettierrc`).
- **Debug del back:** `./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"` y adjuntar el debugger al 5005.

## Resetear los datos seed

El seed (`utils/DataLoader.java`) corre solo con `DEMO_DATA=true` y sin usuarios en la base. Para empezar de cero: `docker compose down -v`, después `docker compose up -d --wait` y reiniciar el back. Usuarios: `mora@`, `teo@`, `irina@` y `bruno@awaregaming.local`, y el ADMIN `admin@awaregaming.local`. Todos con la contraseña `Demo1234!`.

## Agentes

Claude Code lee `CLAUDE.md` → `AGENTS.md`. Permisos en `.claude/settings.json`. Frase de arranque: «Leé AGENTS.md y seguí docs/agents/implementer.md con la primera tarea disponible». El agente de IntelliJ es opcional y usa la misma frase.

## Nube

Ajustes del entorno, **no** se commitean:

| Síntoma | Qué hacer |
|---|---|
| `docker` no responde | iniciar `dockerd` en segundo plano |
| Docker Hub da 429 | `registry-mirrors: ["https://mirror.gcr.io"]` en la configuración de `dockerd` |
| Maven da 429 | mirror de `central` a `https://maven-central.storage.googleapis.com/maven2` en `~/.m2/settings.xml` y `export MVNW_REPOURL` con la misma dirección |
| `docker build` con `PKIX path building failed` | la imagen no conoce el certificado del proxy: agregarlo en una copia descartable, sin desactivar TLS |
| `docker build` no llega al proxy | un archivo fuera del repo con `build: {network: host}` para `server` y `client`, y `COMPOSE_FILE=docker-compose.prod.yml:/ruta/al/archivo ./scripts/e2e.sh` |
