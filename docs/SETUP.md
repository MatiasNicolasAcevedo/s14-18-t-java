# Setup detallado

Complementa el [README](../README.md) (no lo repite). Comandos desde la raíz salvo que se indique otra cosa.

## Variables de configuración

### Backend (`backend/AwareGaming/src/main/resources/env.properties`, o variables de entorno)

`application.properties` hace `spring.config.import=optional:env.properties`, que se resuelve **relativo al archivo que lo importa: el classpath** (`src/main/resources/`), no la raíz del módulo. Las variables de entorno tienen prioridad sobre el archivo (así las pasa el compose).

| Nombre | Para qué | Valor local | Obligatoria | En prod (Render) |
|---|---|---|---|---|
| `DB_DBMS` | motor en la URL JDBC | `postgresql` | sí (default `mysql`) | variable de entorno |
| `DB_URL` | `host:puerto` | `localhost:5432` (compose: `db:5432`) | sí | variable |
| `DB_NAME` | base | `aware_gaming` | sí | variable |
| `DB_USER` / `DB_PASSWORD` | credenciales | `aware` / `aware_local_bca22f81` (solo local) | sí | variable secreta |
| `DB_DRIVER_CLASS_NAME` | driver JDBC | `org.postgresql.Driver` | sí (default MySQL) | variable |
| `DB_DIALECT` | dialecto Hibernate | `PostgreSQLDialect` | sí | variable |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | SMTP (Gmail fijo) del formulario de soporte | ficticios | sí (si faltan, no arranca) | variable secreta |
| `FRONTEND_URL` | reservado (hoy sin uso) | `http://localhost:5173` | sí (si falta, no arranca) | variable |

`.env_example` (en la misma carpeta) es el ejemplo viejo con valores que no funcionan: se elimina en [T-016](tasks/T-016-externalize-mail-config.md). El secreto JWT está en el código: [T-007](tasks/T-007-server-security-config.md).

### Frontend (`frontend/.env.local`)

| Nombre | Para qué | Valor local | Obligatoria | En prod (Firebase) |
|---|---|---|---|---|
| `VITE_API_URL` | base de la API; se incrusta al compilar | `http://localhost:8080/v1` | sí | `.env.production.local` o variable al correr `npm run build` antes de `firebase deploy` ([T-017](tasks/T-017-update-prod-config.md)) |

## Puertos

| Servicio | Puerto | Cómo cambiarlo |
|---|---|---|
| PostgreSQL | 5432 | en `docker-compose.yml` `ports: "5433:5432"` y `DB_URL=localhost:5433` en `env.properties` |
| Back | 8080 | `SERVER_PORT=8081 ./mvnw spring-boot:run` (y `VITE_API_URL`) |
| Front (dev) | 5173 | `npm run dev -- --port 5174` (CORS hoy acepta cualquier origen) |
| Front (contenedor) | 5173 → 80 | `ports` del servicio `client` |

## Sin Docker

Instalá PostgreSQL 16, creá usuario y base (`createuser -P aware`, `createdb -O aware aware_gaming`) con la contraseña del `.example` y seguí la opción B del README desde el paso 4.

## IDE

- **IntelliJ IDEA:** abrir la raíz del repo; importar `backend/AwareGaming/pom.xml` como proyecto Maven (SDK 21). Run configuration: `AwareGamingApplication` (lee `env.properties` del classpath, no hace falta cargar variables). Habilitar *annotation processing* (Lombok).
- **VS Code:** Extension Pack for Java + ESLint + Prettier. El front usa tabs y comillas simples (`frontend/.prettierrc`).
- **Debug del back:** `./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"` y adjuntar el debugger al 5005.

## Resetear los datos seed

El seed (`utils/DataLoader.java`) corre solo si no hay usuarios. Para empezar de cero: `docker compose down -v`, después `docker compose up -d --wait` y reiniciar el back. Usuarios: `monicavelarde@gmail.com` … contraseñas `user1` … `user10` (ver `DataLoader.java:46-171`).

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
