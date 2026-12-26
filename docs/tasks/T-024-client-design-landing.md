# T-024 · Sistema visual, portada y acceso
- Estado: Hecho · PR [#12](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/12) · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-024-client-design-landing` · Depende de: T-019
- Título del PR: `feat(client): rebuild landing and access with a responsive design system`

## Por qué
La portada, el login y el registro se rompen en el celular y dependen de imágenes alojadas en una cuenta de Cloudinary de 2024.

## Incluye
- Conservar la identidad del equipo de diseño: la W con mando, las fichas, violeta y naranja, Nunito.
- Imágenes y fuentes dentro del repo, optimizadas.
- Colores, botones, campos, y avisos propios y accesibles.
- Portada, login y registro de 320 px a escritorio.

## No incluye
- Pantallas internas.

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Capturas a 375 y 1280 px, sin scroll horizontal desde 320 px.
- [x] Sin pedidos a otros sitios al cargar.
- [x] Lighthouse: accesibilidad 95 o más en portada, login y registro.

## Notas y resultado
- La portada muestra lo que hace la app: una calculadora de lo que cuesta jugar, los límites con sus valores, los tres juegos y la comunidad.
- Se sacó lo que no funcionaba: el formulario de contacto que no enviaba nada, las redes sin enlace y los tres juegos con el mismo nombre. El soporte llega en T-027.
- Página nueva de condiciones de uso: el registro pedía aceptarlas y no se podían leer.
- Los diálogos quedan para cuando se use el primero (T-026).
- 27 archivos de Cloudinary (más de 12 MB) pasaron a WebP en el repo: 1,8 MB.
- Lighthouse en celular: accesibilidad 100 en portada, ingreso, registro y condiciones; rendimiento 83 a 93. Lo que falta es partir el JavaScript, que se hace al rehacer las pantallas internas.

| 1280 px | 375 px |
|---|---|
| ![Portada en escritorio](../images/T-024-home-1280.webp) | ![Portada en celular](../images/T-024-home-375.webp) |
| ![Ingreso en escritorio](../images/T-024-login-1280.webp) | ![Registro en celular](../images/T-024-register-375.webp) |
