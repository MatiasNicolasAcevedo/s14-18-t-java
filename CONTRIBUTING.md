# Cómo contribuir

Flujo para humanos y agentes. Ejecutores: 🧠 modelo de frontera · 👤 dueño (ver [AGENTS.md](AGENTS.md)).

## 1. Ramas (GitHub Flow)
- `main` siempre en verde; **nadie commitea directo a `main`**.
- **Antes del primer commit de una tarea**, creá su rama desde `main` actualizado, con el nombre exacto de la tarea:
  ```bash
  git switch main && git pull && git switch -c <tipo>/T-NNN-slug-corto
  ```
- Tipos: `feat`, `fix`, `test`, `refactor`, `chore`, `docs`, `ci`, `build`, `perf`.
- Vida corta. Si `main` avanzó: `git fetch origin && git merge origin/main`. Nada de force push.

## 2. Commits (Conventional Commits, en inglés)
```
tipo(alcance): descripción en imperativo

Cuerpo opcional: el porqué.

Refs: T-NNN
```
- Alcances usuales: `server`, `client`, `infra`, `docs`, `board`.
- Atómicos: un cambio lógico por commit. `!` y `BREAKING CHANGE:` para cambios incompatibles.
- Prohibido: "wip", "fix", "cambios", "Update X.md".

## 3. Pull requests
- **Uno por tarea.** Si depende de otro PR abierto, se apila: su base es esa rama y el cuerpo dice `Depende de #N`.
- **Título = Conventional Commit** (se mergea con squash).
- El cuerpo sigue el template e incluye el resultado **real** de `./scripts/verify.sh`.

## 4. Revisión
En una sesión distinta de la que implementó, con [docs/agents/reviewer.md](docs/agents/reviewer.md). Es un comentario con veredicto: `APROBADO`, `CAMBIOS REQUERIDOS` o `DECIDE EL DUEÑO`. Máximo 2 rondas.

## 5. Merge
Squash, con revisión aprobada y `verify.sh` en verde **sobre el último commit**. Lo hace quien implementó o el dueño. En una pila se mergea en orden y la rama siguiente incorpora `main` con merge, sin force push.

## 6. Protección de `main`
Pasos exactos en [T-015](docs/tasks/T-015-protect-main-branch.md) (👤): ruleset con PR obligatorio, historia lineal, sin force push, solo squash, borrar ramas al mergear.

## 7. Releases
Al cerrar cada fase del [ROADMAP](docs/ROADMAP.md): tag `v0.x.0` y `gh release create v0.x.0 --generate-notes`.

## 8. CI
GitHub Actions no tiene minutos: los workflows solo se corren a mano (`workflow_dispatch`). El control es local.

## 9. Configuración de ejemplo
Todo archivo con valores por entorno tiene su `.example` commiteado y el real en `.gitignore`. Un cambio que agrega o renombra una variable actualiza en el mismo PR: el `.example` (con comentario), `docker-compose.yml`, `docs/SETUP.md` y el README si cambia el paso a paso.

## 10. Tests
Ver [docs/TESTING.md](docs/TESTING.md): tests en el mismo PR, bugfix con test que falla primero, nunca borrar ni debilitar tests, la cobertura no baja.
