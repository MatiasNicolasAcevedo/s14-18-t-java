# T-019 · Poner al día la base del front
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
- Rama: `build/T-019-client-foundation` · Depende de: T-018
- Título del PR: `build(client): modernize toolchain and fix auth endpoints`

## Por qué
El login está roto, no hay lockfile ni tests. Conviene resolverlo junto con las versiones, porque las pantallas se rehacen después. Absorbe T-002, T-003 y T-011.

## Incluye
- Lockfile y `npm ci`.
- React, Vite, React Router, TypeScript y ESLint vigentes; Tailwind 4 sin DaisyUI ni three.
- Vitest, Testing Library y MSW, con umbral de cobertura.
- Un solo cliente HTTP con errores tipados, rutas `/v1/api/auth` y aviso de sesión vencida.

## No incluye
- Rediseño (T-024 en adelante).

## Criterios de aceptación
- [ ] `./scripts/verify.sh` en verde.
- [ ] Un test falla si el login llama a la ruta vieja.
- [ ] Un login fallido muestra el error y no cambia de pantalla (test).
- [ ] Login real contra el back en local, probado en el navegador.
- [ ] `npm audit --omit=dev` sin avisos.

## Notas y resultado
- Pendiente.
