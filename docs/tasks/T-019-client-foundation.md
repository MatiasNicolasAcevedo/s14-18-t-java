# T-019 · Poner al día la base del front
- Estado: En revisión · Esfuerzo: L · Ejecuta: 🧠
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
- [x] `./scripts/verify.sh` en verde.
- [x] Un test falla si el login llama a la ruta vieja.
- [x] Un login fallido muestra el error y no cambia de pantalla (test).
- [x] Login real contra el back en local, probado en el navegador.
- [x] `npm audit --omit=dev` sin avisos.

## Notas y resultado
- TypeScript queda en 6.0.3: typescript-eslint 8 admite hasta 6.0. React Router 8 pide Node 22.22 o posterior.
- Un solo cliente, `services/api.ts`, con RTK Query. Un 401 `UNAUTHENTICATED` cierra la sesión y el ingreso explica por qué; una respuesta tardía de otra sesión no.
- Ingreso, registro y perfil siguen las reglas de la API (contraseña de 8 o más). Antes el registro dejaba pasar formularios con errores si la fecha era válida, y calculaba mal la edad.
- El menú lateral pasa a texto y las fotos de una persona ajena servidas por daisyui.com, a iniciales. Se borraron fuentes, imágenes y componentes sin uso.
- El panel conserva datos de ejemplo («horas en pantalla») y las imágenes siguen en Cloudinary: se resuelven de T-024 a T-026.
- De la revisión: los cortes de pantalla van en rem, porque mezclados con px `sm` y `md` ganaban en escritorio; la última jugada se olvida al salir; volvieron el color de los bordes y el relleno de la portada.
