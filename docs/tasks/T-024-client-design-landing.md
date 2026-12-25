# T-024 · Sistema visual, portada y acceso
- Estado: Lista · Esfuerzo: L · Ejecuta: 🧠
- Rama: `feat/T-024-client-design-landing` · Depende de: T-019
- Título del PR: `feat(client): rebuild landing and access with a responsive design system`

## Por qué
La portada, el login y el registro se rompen en el celular y dependen de imágenes alojadas en una cuenta de Cloudinary de 2024.

## Incluye
- Conservar la identidad del equipo de diseño: la W con mando, las fichas, violeta y naranja, Nunito.
- Imágenes y fuentes dentro del repo, optimizadas.
- Colores, botones, campos, diálogos y avisos propios y accesibles.
- Portada, login y registro de 320 px a escritorio.

## No incluye
- Pantallas internas.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` en verde.
- [ ] Capturas a 375 y 1280 px, sin scroll horizontal desde 320 px.
- [ ] Sin pedidos a otros sitios al cargar.
- [ ] Lighthouse: accesibilidad 95 o más en portada, login y registro.

## Notas y resultado
- Pendiente.
