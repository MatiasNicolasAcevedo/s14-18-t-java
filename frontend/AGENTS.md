# AGENTS.md · frontend

Solo lo específico del front. Lo general está en el [AGENTS.md raíz](../AGENTS.md).

- Todo comando se corre desde `frontend/`. Gate de esta parte: `../scripts/verify.sh --client` (lint, build, tests y cobertura).
- Estilo: Prettier con tabs, comillas simples, `singleAttributePerLine` (`.prettierrc`). Alias `@/` → `src/`.
- La API se llama solo desde `src/services/api.ts` (RTK Query): agregá ahí el endpoint y usá su hook. El token, los errores (`ApiError`) y la sesión vencida ya están resueltos en `baseQuery`.
- Un error de la API se muestra con `message` y, si trae `fields`, al lado de cada campo (`components/Field`).
- La base URL sale de `VITE_API_URL`. Nunca hardcodees URLs del back.
- Redux guarda solo la sesión; los datos del servidor viven en la caché de RTK Query.
- Rutas en `src/routes/AppRoutes.tsx`; `RequireSession` y `GuestOnly` deciden quién entra.
- Tests: `renderApp(ruta, { token })` y MSW (`src/test/`). Un pedido sin respuesta preparada hace fallar el test.
- Avisos: `Notice` y, para una pantalla que no cargó, `QueryError`. Lo que confirma un cambio va con `role="status"` junto al botón.
- Un botón que se bloquea mientras se usa lleva `busy` o `unavailable`, no `disabled`: así no pierde el foco.
- Una pregunta antes de algo que no se deshace: `Dialog`.
- Estilos con Tailwind 4: colores, sombras y `gutter` (ancho y margen de las secciones) en `src/index.css`. Botones: `Button`, o `buttonStyles()` en un enlace. Imágenes en `src/assets/images`, en WebP. Nada se carga de otros sitios. No agregues librerías de UI nuevas sin tarea.
- Juegos: lo común vive en `src/games/` (`useGame`, `useTable`, `GameLayout`, `BetPanel`); cada pantalla en `src/pages/games/` pone su dibujo y su mesa. Las animaciones respetan `prefers-reduced-motion`; en los tests no hay.
- Opciones excluyentes con `Choice`, límites con `Meter`, avisos con `Notice`.
- Demo online: `src/demo/` (API simulada, datos de ejemplo, aviso y recorrido) entra solo con `--mode demo`; el sitio normal no lleva nada de eso.
- Cambios de UI: capturas a 375 y 1280 px en el PR.
