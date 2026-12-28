<h1 align="center">🎲 Aware Gaming</h1>

<p align="center">Ruleta, dados y tragamonedas con créditos virtuales, para ver cuánto cuesta jugar antes de hacerlo:<br>una API con Spring Boot y una app con React. Sin dinero real y solo para mayores de 18.</p>

<p align="center">
  <img alt="Java" src="https://img.shields.io/badge/Java-21-blue">
  <img alt="Spring Boot" src="https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-336791">
</p>

<p align="center">
  <img src="docs/images/tour.gif" alt="Recorrido: portada, panel de Mora, una apuesta al 17 en la ruleta con su probabilidad a la vista, el resultado, las estadísticas y los límites" width="640">
</p>

<p align="center">
  <a href="#levantar-el-proyecto-en-local">Levantarlo en local</a> ·
  <a href="docs/ARCHITECTURE.md">Arquitectura</a> ·
  <a href="#capturas">Capturas</a> ·
  <a href="docs/DEPLOY.md">Desplegarlo</a> ·
  <a href="https://www.figma.com/design/ynNFMZSNhqUll7grrDczVd/casino-game?node-id=1-20&t=J49y7Z30PuRI2qvU-1">Diseño original en Figma</a>
</p>

## Qué se puede hacer

- **Jugar sabiendo la cuenta:** antes de cada apuesta se ven la probabilidad de ganar, lo que se cobra y lo que se pierde en promedio.
- **Ponerse límites** de pérdida por día, de apuesta y de tiempo. Bajarlos vale en el momento; subirlos tarda 24 horas.
- **Tomarse una pausa** de 1, 7 o 30 días, que no se puede cancelar.
- **Ver los propios números:** el resultado real al lado del que predice la matemática, y cuánto sería por mes en dinero.
- **Conversar en el foro** y escribir a soporte, con las líneas públicas de ayuda a mano.

Las reglas completas están en la [especificación](docs/specs/conscious-play.md).

## Qué demuestra

| Decisión | Dónde se ve |
|---|---|
| **Los límites los hace cumplir la API**, no la pantalla. Cada apuesta bloquea la fila de la persona: ni varias a la vez gastan dos veces los mismos créditos ni pasan el límite del día. | [`PlayLimitsService`](backend/AwareGaming/src/main/java/com/awaregaming/AwareGaming/service/PlayLimitsService.java) · [test](backend/AwareGaming/src/test/java/com/awaregaming/AwareGaming/service/CreditsConcurrencyTest.java) |
| **Las probabilidades que se muestran son las que se juegan.** Los tests recorren todos los resultados posibles de cada juego y comprueban los pagos. | [`games/`](backend/AwareGaming/src/main/java/com/awaregaming/AwareGaming/games) · [test](backend/AwareGaming/src/test/java/com/awaregaming/AwareGaming/games/GamesTest.java) |
| **Los permisos se prueban endpoint por endpoint**, según quién pregunta. | [`SecurityConfig`](backend/AwareGaming/src/main/java/com/awaregaming/AwareGaming/config/SecurityConfig.java) · [test](backend/AwareGaming/src/test/java/com/awaregaming/AwareGaming/security/AccessMatrixTest.java) |
| **Los tests del back usan PostgreSQL**, la misma base que la app, en un contenedor que se crea y se borra solo. | [ADR 0001](docs/adr/0001-testcontainers-over-h2.md) |
| **Las pruebas de punta a punta corren contra las imágenes de producción**, a 1280 y 375 px, y revisan la accesibilidad (WCAG 2.1 AA) de cada pantalla. | [recorridos](e2e/tests) · [`e2e.sh`](scripts/e2e.sh) |
| **La demo no se separa de la app:** un mismo contrato corre contra la API real y contra la simulada. | [contrato](e2e/tests/contract.spec.ts) · [`src/demo/`](frontend/src/demo) |

## Qué está simulado

- **El dinero.** Los créditos no se compran ni se retiran: son 1.000 al registrarse y 100 más por día.
- **Los datos de ejemplo.** Mora y las demás personas del foro son inventadas, igual que su mes de jugadas.
- **La demo online**, cuando se publique: es solo la app React y la API la responde el navegador. Se puede ver en local con `npm ci` y `npm run dev:demo` desde `frontend/`, sin back ni base.

## Quién hizo qué

**2024 · El equipo.** Once personas hicieron la primera versión en la simulación laboral de [No Country](https://www.nocountry.tech/) (equipo s14-18-t-java): la idea, el diseño, la ruleta, el login y el modelo de datos.

| Persona | Rol | Perfil |
|---|---|---|
| Victoria Natalini | Team leader | [LinkedIn](https://www.linkedin.com/in/victoria-natalini/) · [GitHub](https://github.com/VickyNata) |
| Yosmarli Parica | QA | [LinkedIn](https://www.linkedin.com/in/yosmarli-parica-1156461a2/) · [GitHub](https://github.com/Yosmarli) |
| Diego Gonzalez | Diseño UX/UI | [LinkedIn](https://www.linkedin.com/in/diego-gonzalez-7937aa16/) · [Behance](https://www.behance.net/ushiwushi) |
| Lucia Harillo | Diseño UX/UI | [LinkedIn](https://www.linkedin.com/in/luciamarcelaharillo/) · [Behance](https://www.behance.net/luciamarcelaharillo) |
| Alejandro Fernández | Frontend | [LinkedIn](https://www.linkedin.com/in/alefernandez88/) · [GitHub](https://github.com/alefernandez88) |
| Aracely Cruz Del Angel | Frontend | [LinkedIn](https://www.linkedin.com/in/aracruzdelangel/) · [GitHub](https://github.com/aracely33) |
| Rolando Castañon Fernández | Frontend | [LinkedIn](https://www.linkedin.com/in/rolando-rafael-casta%C3%B1on-fern%C3%A1ndez-973917252/) · [GitHub](https://github.com/rolando22) |
| Hans Urpay | Backend | [LinkedIn](https://www.linkedin.com/in/hans-urpay/) · [GitHub](https://github.com/HansUrpay) |
| Matias Acevedo | Backend | [LinkedIn](https://www.linkedin.com/in/matias-nicolas-acevedo/) · [GitHub](https://github.com/MatiasNicolasAcevedo) |
| Rubén Ledesma | Backend | [LinkedIn](https://www.linkedin.com/in/rubén-ledesma/) · [GitHub](https://github.com/rubenledesma10) |
| Santiago Figliuolo | Backend | [LinkedIn](https://www.linkedin.com/in/santiago-figliuolo) · [GitHub](https://github.com/SantiagoFigli) |

De esa etapa quedan el [video promocional](https://youtu.be/xdvnvosPAFk) y la [demostración](https://youtu.be/3QSkQjY1r84).

**2026 · La retoma.** Matias Acevedo retomó el proyecto con agentes de IA (Claude). Matias fijó el objetivo y el alcance; los agentes escribieron casi todo el código, los tests y la documentación de esta etapa, y tomaron las decisiones de detalle. Otro agente revisó cada [PR](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pulls?q=is%3Apr+is%3Aclosed) en una sesión nueva. La retoma corrigió las fallas que encontró la [auditoría](docs/audits/2026-10-10-initial.md) y completó lo que la portada ya prometía: límites, probabilidades, estadísticas, foro, soporte y los otros dos juegos. Conserva la identidad visual del equipo de diseño.

## Capturas

La app con los datos de ejemplo.

**Portada**

<img src="docs/images/home.webp" alt="Portada con el título «Jugá sabiendo cuánto cuesta» y la W de Aware entre fichas" width="720">

**Panel**

<img src="docs/images/panel.webp" alt="Panel de Mora con lo perdido hoy, el tiempo jugado y los tres juegos" width="720">

**Ruleta**

<img src="docs/images/ruleta.webp" alt="Ruleta con el resultado de una apuesta al 17 y la mesa con los grupos y los números" width="720">

**Estadísticas**

<img src="docs/images/estadisticas.webp" alt="Resultado de 30 días, menos 150 créditos contra menos 113 esperables, con un gráfico por día" width="720">

**Límites**

<img src="docs/images/limites.webp" alt="Los tres límites, cada uno con su control, y la opción de tomarse una pausa" width="720">

**Foro**

<img src="docs/images/foro.webp" alt="Temas del foro con su categoría, autor, me gusta y comentarios" width="720">

**En el celular**

<p>
  <img src="docs/images/panel-mobile.webp" alt="Panel en un celular" width="175">
  <img src="docs/images/ruleta-mobile.webp" alt="Ruleta en un celular" width="175">
  <img src="docs/images/estadisticas-mobile.webp" alt="Estadísticas en un celular" width="175">
  <img src="docs/images/limites-mobile.webp" alt="Límites en un celular" width="175">
</p>

## Stack

| Parte | Tecnologías |
|---|---|
| Back (`backend/AwareGaming/`) | Java 21, Spring Boot 4.2, Spring Security + JWT (jjwt 0.13), JPA/Hibernate, PostgreSQL con migraciones de Flyway, springdoc (Swagger), Maven Wrapper |
| Front (`frontend/`) | React 19, TypeScript 6, Vite 8, React Router 8, Redux Toolkit con RTK Query, Tailwind CSS 4, Vitest + Testing Library + MSW |
| Infra | Docker Compose, imágenes de producción con Nginx y HTTPS automático ([guía](docs/DEPLOY.md)), Playwright |

Arquitectura, modelo de datos y endpoints: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Levantar el proyecto en local

### Prerrequisitos

| Herramienta | Versión | Cómo comprobarla | Cómo instalarla |
|---|---|---|---|
| Git | cualquiera reciente | `git --version` | [git-scm.com](https://git-scm.com/downloads) |
| Docker + Compose v2 | Docker 24+ | `docker compose version` | [Docker Desktop](https://docs.docker.com/get-docker/) o Docker Engine |
| JDK *(solo opción B)* | 21 | `java -version` | [SDKMAN](https://sdkman.io): `sdk env install` (lee `.sdkmanrc`) |
| Node.js *(solo opción B)* | 24 LTS (también funciona 22) | `node -v` | [nvm](https://github.com/nvm-sh/nvm): `nvm install` (lee `.nvmrc`) |

Para la **opción A** alcanza con Git + Docker.

### Configurar variables de entorno

Cada parte tiene un archivo de ejemplo commiteado con valores **que sirven tal cual para local** (coinciden con `docker-compose.yml`). El archivo real está en `.gitignore`.

| Archivo de ejemplo | Copiar a | Quién lo lee | Qué contiene |
|---|---|---|---|
| `backend/AwareGaming/env.properties.example` | `backend/AwareGaming/env.properties` | Spring (`spring.config.import`) | conexión a PostgreSQL, secreto de sesión, CORS, SMTP ficticio |
| `frontend/.env.local.example` | `frontend/.env.local` | Vite | `VITE_API_URL` del back local |

Desde la raíz del repo:

```bash
cp backend/AwareGaming/env.properties.example backend/AwareGaming/env.properties
```

```bash
cp frontend/.env.local.example frontend/.env.local
```

Para producción, los secretos van en `deploy.env` (ejemplo: `deploy.env.example`): ver [docs/DEPLOY.md](docs/DEPLOY.md). Detalle de cada variable en [docs/SETUP.md](docs/SETUP.md).

### Opción A · Todo en contenedores (la más simple)

1. Clonar y entrar al repo:

```bash
git clone https://github.com/MatiasNicolasAcevedo/s14-18-t-java.git
```

```bash
cd s14-18-t-java
```

2. Levantar base, back y front (la primera vez tarda unos minutos en compilar):

```bash
docker compose --profile app up -d --build --wait
```

**Resultado esperado:** `Container aware-gaming-db-1 Healthy`, `aware-gaming-server-1 Healthy` y `aware-gaming-client-1 Healthy` (~1 min con imágenes en caché).

3. Abrir:
   - Front: <http://localhost:5173>
   - Swagger: <http://localhost:8080/swagger-ui/index.html>
   - Mails que manda la app (Mailpit): <http://localhost:8025>
   - Usuario de prueba (seed): `mora@awaregaming.local` / `Demo1234!`

   El login por API también se puede probar solo:

```bash
curl -s -X POST http://localhost:8080/v1/api/auth/login -H 'Content-Type: application/json' -d '{"email":"mora@awaregaming.local","password":"Demo1234!"}'
```

**Resultado esperado:** `{"data":{"token":"eyJ..."},"message":"Welcome to AwareGaming"}`

4. Apagar y borrar los datos:

```bash
docker compose --profile app down -v
```

En este modo no hace falta copiar los `.example`: el compose ya trae las variables.

### Opción B · Desarrollo (DB en contenedor, back y front locales con hot reload)

**Inicio rápido**, desde la raíz (copia los `.example` si faltan, levanta todo y espera los health checks; `Ctrl+C` corta back y front):

```bash
./scripts/dev.sh
```

**Resultado esperado:** `✅ Todo arriba` con las URLs y el usuario demo. Para apagar la base: `./scripts/dev.sh --down`.

**Paso a paso** (lo mismo que hace `dev.sh`):

1. **Fijar versiones de Java y Node** (desde la raíz). Si `sdk env install` dice que la versión no existe, usá la última `21.x-tem` de `sdk list java`.

```bash
sdk env install
```

```bash
nvm install
```

**Resultado esperado:** `java -version` muestra 21 y `node -v` muestra v24.

2. **Copiar los `.example`** (los dos comandos de la sección anterior).

3. **Levantar la base:**

```bash
docker compose up -d --wait
```

**Resultado esperado:** `Container aware-gaming-db-1 Healthy`.

4. **Levantar el back** (en una terminal nueva, desde `backend/AwareGaming`; la primera vez descarga dependencias):

```bash
./mvnw spring-boot:run
```

**Resultado esperado:** `Started AwareGamingApplication in … seconds`. Comprobalo desde otra terminal:

```bash
curl -s http://localhost:8080/actuator/health
```

→ `"status":"UP"`. Los datos de ejemplo (cinco personas inventadas, el foro y un mes de jugadas de Mora) se cargan al arrancar si la base está vacía. Todas entran con `Demo1234!`; la ADMIN es `admin@awaregaming.local`.

5. **Levantar el front** (en otra terminal, desde `frontend`):

```bash
npm ci
```

```bash
npm run dev
```

**Resultado esperado:** `Local: http://localhost:5173/`. Abrila: la landing carga y las llamadas van a `http://localhost:8080/v1` (lo define `frontend/.env.local`).

6. **Iniciar sesión** con `mora@awaregaming.local` / `Demo1234!`.

7. **Verificar todo** (desde la raíz):

```bash
./scripts/verify.sh
```

**Resultado esperado:** un resumen tipo `server: ✅ build ✅ tests (166) ✅ cobertura [JDK 21] · client: ✅ lint ✅ build ✅ tests (109) ✅ cobertura`.

8. **Apagar y limpiar:** `Ctrl+C` en las terminales del back y del front, y desde la raíz:

```bash
docker compose down -v
```

### Windows

- Usá **Git Bash** o **WSL** para los `.sh`; en PowerShell/CMD, `mvnw.cmd spring-boot:run` en lugar de `./mvnw`.
- `copy` en lugar de `cp` (ej.: `copy frontend\.env.local.example frontend\.env.local`).
- Antes de clonar: `git config --global core.autocrlf input` (los `.sh` tienen que quedar con fin de línea LF).
- SDKMAN y nvm no corren en Windows nativo: instalá JDK 21 ([Adoptium](https://adoptium.net)) y Node 24 ([nodejs.org](https://nodejs.org) o nvm-windows).

### Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `./mvnw: Permission denied` | wrapper sin bit de ejecución (clones viejos) | `chmod +x backend/AwareGaming/mvnw` o `sh ./mvnw …` |
| `Connection refused` | la base no está levantada | `docker compose up -d --wait` |
| `Could not resolve placeholder 'JWT_SECRET'` (o `'MAIL_USERNAME'`) | falta `env.properties`, está en la ruta anterior (`src/main/resources/`) o es de antes de T-007 | copiar otra vez el `.example`: va en `backend/AwareGaming/env.properties` |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | hay otro PostgreSQL local | apagarlo o cambiar el puerto publicado (ver [SETUP](docs/SETUP.md#puertos)) |
| El front llama a Render/otra URL | `VITE_API_URL` viejo o falta `.env.local` | copiar el `.example` y reiniciar `npm run dev` |
| Login con usuario demo falla justo al arrancar | el seed todavía no terminó | esperar a `Started AwareGamingApplication` |
| `release version 21 not supported` | JDK menor a 21 | usar JDK 21 (`sdk env install`) |

Verificado el 2026-12-28 desde un clon limpio, en Ubuntu con Java 21.0.13.1, Node 22.24, Docker 29.10.2 (Compose 5.8.1).

## Tests y calidad

`./scripts/verify.sh` (o `--server` / `--client`) compila con `clean`, corre lint y tests y deja el detalle en `.verify-logs/`. Los tests del back usan una PostgreSQL descartable y solo necesitan Docker corriendo; los del front simulan la API. `./scripts/e2e.sh` levanta la app en contenedores, igual que en producción, y la recorre con Playwright en escritorio y en celular (hacen falta Docker y Node; reporte en `e2e/playwright-report/`); con `--demo` prueba la demo online, sin Docker. La estrategia y el plan están en [docs/TESTING.md](docs/TESTING.md).

## Cómo se trabaja

Flujo de ramas, commits y PR en [CONTRIBUTING.md](CONTRIBUTING.md). El repo está preparado para trabajar con agentes ([AGENTS.md](AGENTS.md)): una cola única de tareas, un control de calidad de un comando y una revisión independiente por PR.

[Estado](docs/STATUS.md) · [Hoja de ruta](docs/ROADMAP.md) · [Tablero](docs/BACKLOG.md) · [Cambios](CHANGELOG.md)

## Licencia

Todavía no tiene: falta el acuerdo del equipo de 2024. Se propone MIT.
