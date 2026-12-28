# Frontend · Aware Gaming (React + Vite)

SPA en React 19, TypeScript, Vite 8 y Tailwind 4. Para levantar todo el proyecto, ver el [README raíz](../README.md).

## Configurar y correr (desde `frontend`)

1. Copiar la configuración local:

```bash
cp .env.local.example .env.local
```

2. Instalar dependencias (Node 24 de `.nvmrc`):

```bash
npm ci
```

3. Correr en modo desarrollo (necesita el back en `localhost:8080`):

```bash
npm run dev
```

**Resultado esperado:** `Local: http://localhost:5173/`.

## Scripts

| Qué                                | Comando                                             |
| ---------------------------------- | --------------------------------------------------- |
| Desarrollo                         | `npm run dev`                                       |
| Build de producción (`tsc` + Vite) | `npm run build`                                     |
| Lint                               | `npm run lint`                                      |
| Previsualizar el build             | `npm run preview`                                   |
| Tests                              | `npm test` · con cobertura: `npm run test:coverage` |
| Gate completo                      | `../scripts/verify.sh --client`                     |

## Estructura (`src/`)

| Carpeta                | Contenido                                                              |
| ---------------------- | ---------------------------------------------------------------------- |
| `pages/`               | páginas por ruta (`LandingPage`, `LoginPage`, `games/RoulettePage`, …) |
| `components/`          | componentes en carpetas (`NavBar/NavBar.tsx`, …)                       |
| `routes/AppRoutes.tsx` | rutas y protección por sesión                                          |
| `services/`            | `api.ts`, el único cliente de la API (RTK Query), y sus errores        |
| `games/`               | lo común a los tres juegos y sus dibujos (rueda, dados y rodillos)     |
| `store/`               | Redux Toolkit (sesión)                                                 |
| `utils/`               | validación de formularios                                              |
| `test/`                | `renderApp`, servidor simulado (MSW) y preparación de los tests        |

Producción: imagen con Nginx (`Dockerfile` y `nginx/`), que sirve la SPA y le pasa `/v1/api` al back: [docs/DEPLOY.md](../docs/DEPLOY.md). `firebase.json` es del sitio viejo (T-017). Reglas para agentes: [AGENTS.md](AGENTS.md).
